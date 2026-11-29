import { beforeEach, describe, expect, it } from 'vitest';
import {
  readStoredPlayer,
  storePlayer,
  subscribeToPlayer,
} from './player-storage';

const player = { id: 'p1', name: 'Alice', token: 't1' };

describe('player storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('reads back the stored player', () => {
    storePlayer(player);

    expect(readStoredPlayer()).toEqual(player);
  });

  it('returns the same object until the stored value changes', () => {
    storePlayer(player);
    const first = readStoredPlayer();

    expect(readStoredPlayer()).toBe(first);

    storePlayer({ ...player, name: 'Bob' });

    expect(readStoredPlayer()).not.toBe(first);
    expect(readStoredPlayer()?.name).toBe('Bob');
  });

  it('reads null when nothing, junk or a wrong shape is stored', () => {
    expect(readStoredPlayer()).toBeNull();

    window.localStorage.setItem('tictactoe.player', '{not json');
    expect(readStoredPlayer()).toBeNull();

    window.localStorage.setItem('tictactoe.player', '{"id":"p1"}');
    expect(readStoredPlayer()).toBeNull();
  });

  it('tells subscribers about a stored player until they unsubscribe', () => {
    let notified = 0;
    const unsubscribe = subscribeToPlayer(() => {
      notified += 1;
    });

    storePlayer(player);
    unsubscribe();
    storePlayer(player);

    expect(notified).toBe(1);
  });
});
