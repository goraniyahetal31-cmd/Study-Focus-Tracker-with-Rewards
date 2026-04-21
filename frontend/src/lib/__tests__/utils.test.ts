import { formatDuration, formatMinutes, getErrorMessage, cn } from '../utils';

// ─── cn (classname merger) ───────────────────────────────────────────────────

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('deduplicates Tailwind conflicts', () => {
    // tailwind-merge should keep only the last conflicting class
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('ignores falsy values', () => {
    expect(cn('foo', false && 'bar', undefined, null, '')).toBe('foo');
  });
});

// ─── formatDuration ──────────────────────────────────────────────────────────

describe('formatDuration', () => {
  it('formats 0 seconds as 00:00', () => {
    expect(formatDuration(0)).toBe('00:00');
  });

  it('formats 59 seconds as 00:59', () => {
    expect(formatDuration(59)).toBe('00:59');
  });

  it('formats 60 seconds as 01:00', () => {
    expect(formatDuration(60)).toBe('01:00');
  });

  it('formats 90 seconds as 01:30', () => {
    expect(formatDuration(90)).toBe('01:30');
  });

  it('formats 3600 seconds as 01:00:00', () => {
    expect(formatDuration(3600)).toBe('01:00:00');
  });

  it('formats 3661 seconds as 01:01:01', () => {
    expect(formatDuration(3661)).toBe('01:01:01');
  });

  it('formats 7384 seconds as 02:03:04', () => {
    expect(formatDuration(7384)).toBe('02:03:04');
  });
});

// ─── formatMinutes ───────────────────────────────────────────────────────────

describe('formatMinutes', () => {
  it('formats 0 minutes as 0m', () => {
    expect(formatMinutes(0)).toBe('0m');
  });

  it('formats 45 minutes as 45m', () => {
    expect(formatMinutes(45)).toBe('45m');
  });

  it('formats 60 minutes as 1h', () => {
    expect(formatMinutes(60)).toBe('1h');
  });

  it('formats 90 minutes as 1h 30m', () => {
    expect(formatMinutes(90)).toBe('1h 30m');
  });

  it('formats 120 minutes as 2h', () => {
    expect(formatMinutes(120)).toBe('2h');
  });

  it('formats 125 minutes as 2h 5m', () => {
    expect(formatMinutes(125)).toBe('2h 5m');
  });
});

// ─── getErrorMessage ─────────────────────────────────────────────────────────

describe('getErrorMessage', () => {
  it('returns fallback for unknown error shape', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('An unexpected error occurred.');
  });

  it('extracts message from axios-like error response', () => {
    const axiosError = {
      response: { data: { message: 'Not found' } },
    };
    expect(getErrorMessage(axiosError)).toBe('Not found');
  });

  it('extracts error field when message is absent', () => {
    const axiosError = {
      response: { data: { error: 'Insufficient points' } },
    };
    expect(getErrorMessage(axiosError)).toBe('Insufficient points');
  });

  it('returns fallback when response data is empty', () => {
    const axiosError = { response: { data: {} } };
    expect(getErrorMessage(axiosError)).toBe('An unexpected error occurred.');
  });

  it('returns fallback for null', () => {
    expect(getErrorMessage(null)).toBe('An unexpected error occurred.');
  });
});
