import type { Player } from './server-client';

const STORAGE_KEY = 'tictactoe.player';

const listeners = new Set<() => void>();
let cached: { raw: string | null; player: Player | null } | undefined;

function isPlayer(value: unknown): value is Player {
  if (typeof value !== 'object' || value === null) return false;
  const fields = value as Record<string, unknown>;
  return (
    typeof fields.id === 'string' &&
    typeof fields.name === 'string' &&
    typeof fields.token === 'string'
  );
}

function parsePlayer(raw: string | null): Player | null {
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return isPlayer(value) ? value : null;
  } catch {
    return null;
  }
}

// The same object comes back until the stored string changes, as
// useSyncExternalStore requires.
export function readStoredPlayer(): Player | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (cached === undefined || cached.raw !== raw) {
    cached = { raw, player: parsePlayer(raw) };
  }
  return cached.player;
}

export function storePlayer(player: Player): void {
  const { id, name, token } = player;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ id, name, token }));
  listeners.forEach((listener) => {
    listener();
  });
}

export function subscribeToPlayer(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}
