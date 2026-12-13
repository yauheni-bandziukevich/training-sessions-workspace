import type { TrainingSession } from './trainingSessionsApi';

export type StatusFilter = 'all' | 'scheduled';

const startTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function matchesFilter(filter: StatusFilter, session: TrainingSession) {
  return filter === 'all' || filter === session.status;
}

export function formatSessionStart(startsAt: string) {
  return startTimeFormat.format(new Date(startsAt));
}

export function parseLocalStart(value: number): Date | undefined {
  // datetime-local provides a timestamp with the entered wall time encoded as UTC.
  const wallTime = new Date(value);
  const start = new Date(0);
  start.setFullYear(wallTime.getUTCFullYear(), wallTime.getUTCMonth(), wallTime.getUTCDate());
  start.setHours(
    wallTime.getUTCHours(),
    wallTime.getUTCMinutes(),
    wallTime.getUTCSeconds(),
    wallTime.getUTCMilliseconds(),
  );

  // A local time skipped by a clock change normalizes to a different wall time.
  if (start.getTime() - start.getTimezoneOffset() * 60_000 !== value) {
    return undefined;
  }
  return start;
}
