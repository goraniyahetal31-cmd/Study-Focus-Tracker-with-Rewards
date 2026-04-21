/**
 * Unit tests for the points calculation rule — mirroring the backend logic
 * (1 point per complete minute studied) in the frontend context.
 *
 * This calculation is replicated client-side to give an optimistic preview
 * before the API response arrives.
 */

/** Pure helper — mirrors StudySession::calculatePoints() in PHP. */
function calculatePoints(durationSeconds: number): number {
  return Math.floor(durationSeconds / 60);
}

describe('calculatePoints (client-side mirror of backend rule)', () => {
  it('returns 0 for 0 seconds', () => {
    expect(calculatePoints(0)).toBe(0);
  });

  it('returns 0 for 59 seconds (less than one minute)', () => {
    expect(calculatePoints(59)).toBe(0);
  });

  it('returns 1 for exactly 60 seconds', () => {
    expect(calculatePoints(60)).toBe(1);
  });

  it('still returns 1 for 119 seconds (incomplete second minute)', () => {
    expect(calculatePoints(119)).toBe(1);
  });

  it('returns 2 for exactly 120 seconds', () => {
    expect(calculatePoints(120)).toBe(2);
  });

  it('returns 30 for 30 minutes (1800 seconds)', () => {
    expect(calculatePoints(1800)).toBe(30);
  });

  it('returns 60 for one hour (3600 seconds)', () => {
    expect(calculatePoints(3600)).toBe(60);
  });

  it('floors fractional minutes — 3601 seconds gives 60 points not 61', () => {
    expect(calculatePoints(3601)).toBe(60);
  });

  it('returns 120 for two hours (7200 seconds)', () => {
    expect(calculatePoints(7200)).toBe(120);
  });
});
