import type {
  GameState,
  LatestGame,
  Player,
  PlayerStats,
  ServerClient,
  ServerError,
  ServerResult,
} from '../src/client/server-client';
import { createFakeGameSocket, type FakeGameSocket } from './fake-game-socket';

export interface FakeServerClient extends ServerClient, FakeGameSocket {
  addPlayer(name: string): Player;
  addGame(creator: Player, opponent?: Player): GameState;
  game(id: string): GameState | undefined;
  games(): GameState[];
  setStats(players: PlayerStats[], latestGames: LatestGame[]): void;
  failStats(error: ServerError): void;
}

// An in-memory server that follows docs/protocol.md of demo-tictactoe-server.
export function createFakeServerClient(): FakeServerClient {
  const players = new Map<string, Player>();
  const games = new Map<string, GameState>();
  let playerStats: PlayerStats[] = [];
  let latestGames: LatestGame[] = [];
  let statsError: ServerError | null = null;
  let counter = 0;
  const nextId = (prefix: string) => `${prefix}-${String(++counter)}`;

  const ok = <T>(value: T): ServerResult<T> => ({ ok: true, value });
  const fail = (
    error: 'not-found' | 'conflict' | 'rejected',
  ): ServerResult<never> => ({ ok: false, error });

  function addPlayer(name: string): Player {
    const id = nextId('player');
    const player = { id, name, token: `token-${id}` };
    players.set(player.token, player);
    return player;
  }

  function addGame(creator: Player, opponent?: Player): GameState {
    const game: GameState = {
      id: nextId('game'),
      x: { id: creator.id, name: creator.name },
      o: opponent ? { id: opponent.id, name: opponent.name } : null,
      board: Array<null>(9).fill(null),
      nextTurn: 'X',
      status: opponent ? 'active' : 'waiting',
      result: null,
      winner: null,
    };
    games.set(game.id, game);
    return game;
  }

  function withGame(
    gameId: string,
    token: string,
    answer: (game: GameState, player: Player) => ServerResult<GameState>,
  ): Promise<ServerResult<GameState>> {
    const player = players.get(token);
    const game = games.get(gameId);
    if (!player) return Promise.resolve(fail('rejected'));
    if (!game) return Promise.resolve(fail('not-found'));
    return Promise.resolve(answer(game, player));
  }

  function stats<T>(rows: T[]): Promise<ServerResult<T[]>> {
    return Promise.resolve(
      statsError === null ? ok(rows) : { ok: false, error: statsError },
    );
  }

  return {
    ...createFakeGameSocket(),
    addPlayer,
    addGame,
    game: (id) => games.get(id),
    games: () => [...games.values()],
    setStats: (players, latest) => {
      playerStats = players;
      latestGames = latest;
    },
    failStats: (error) => {
      statsError = error;
    },
    getPlayerStats: () => stats(playerStats),
    getLatestGames: () => stats(latestGames),
    createPlayer: (name) => Promise.resolve(ok(addPlayer(name))),
    createGame: (token) => {
      const player = players.get(token);
      return Promise.resolve(player ? ok(addGame(player)) : fail('rejected'));
    },
    getGame: (gameId, token) => withGame(gameId, token, (game) => ok(game)),
    joinGame: (gameId, token) =>
      withGame(gameId, token, (game, player) => {
        if (game.x.id === player.id || game.o?.id === player.id) {
          return ok(game);
        }
        if (game.status !== 'waiting') return fail('conflict');
        const joined: GameState = {
          ...game,
          o: { id: player.id, name: player.name },
          status: 'active',
        };
        games.set(joined.id, joined);
        return ok(joined);
      }),
  };
}
