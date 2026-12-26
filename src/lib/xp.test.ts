import { describe, it, expect, vi, beforeEach } from 'vitest';

const rpc = vi.fn();
vi.mock('../supabaseClient', () => ({ supabase: { rpc } }));
const { awardXp } = await import('./xp');

beforeEach(() => { rpc.mockReset(); vi.restoreAllMocks(); });

describe('awardXp', () => {
  it('calls award_xp and returns the first row', async () => {
    rpc.mockResolvedValue({ data: [{ xp: 50, level: 1, streak: 1, awarded: 50 }], error: null });
    await expect(awardXp('mission', 'sess-1')).resolves.toEqual({ xp: 50, level: 1, streak: 1, awarded: 50 });
    expect(rpc).toHaveBeenCalledWith('award_xp', { p_source: 'mission', p_ref_id: 'sess-1' });
  });

  it('returns null on rpc error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    rpc.mockResolvedValue({ data: null, error: { message: 'nope' } });
    await expect(awardXp('explorer', 'JPN')).resolves.toBeNull();
  });

  it('returns null when rpc throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    rpc.mockImplementation(async () => { throw new TypeError('Failed to fetch'); });
    await expect(awardXp('writing', 'x')).resolves.toBeNull();
  });
});
