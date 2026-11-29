// The interface to demo-tictactoe-server. Shapes follow docs/protocol.md of the server.

export interface Player {
  id: string;
  name: string;
  token: string;
}

interface Seat {
  id: string;
  name: string;
}

type Mark = 'X' | 'O';

export interface GameState {
  id: string;
  x: Seat;
  o: Seat | null;
  board: (Mark | null)[];
  nextTurn: Mark;
  status: 'waiting' | 'active' | 'finished' | 'abandoned';
  result: 'win' | 'draw' | null;
  winner: Mark | null;
}

export interface PlayerStats {
  id: string;
  name: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface LatestGame {
  id: string;
  xName: string;
  oName: string | null;
  status: 'finished' | 'abandoned';
  result: 'win' | 'draw' | null;
  winnerName: string | null;
  finishedAt: string;
}

// not-found is 404, conflict is 409, rejected is any other 4xx,
// unreachable is a network failure or a 5xx.
export type ServerError = 'not-found' | 'conflict' | 'rejected' | 'unreachable';

export type ServerResult<T> =
  { ok: true; value: T } | { ok: false; error: ServerError };

export interface ServerClient {
  createPlayer(name: string): Promise<ServerResult<Player>>;
  createGame(token: string): Promise<ServerResult<GameState>>;
  joinGame(gameId: string, token: string): Promise<ServerResult<GameState>>;
  getGame(gameId: string, token: string): Promise<ServerResult<GameState>>;
  getPlayerStats(): Promise<ServerResult<PlayerStats[]>>;
  getLatestGames(): Promise<ServerResult<LatestGame[]>>;
}
