/** The one-tap pulse: three fixed answers, one per reader per edition. */
export const ANSWERS = ['useful', 'toomuch', 'missing'] as const;
export type Answer = (typeof ANSWERS)[number];

export const MAX_COMMENT = 1000;

export const isAnswer = (value: unknown): value is Answer =>
  (ANSWERS as readonly unknown[]).includes(value);

/** Kit ids are integers. Anything else, an unfilled `{{ subscriber.id }}` included, is not one. */
export const isSubscriberId = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9]\d{0,14}$/.test(value);

const DAY = 86_400_000;

/** A real date, no more than 14 days old; a day ahead allows for time zones. */
export const isPulseDate = (value: unknown, now = Date.now()): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) return false;
  return time <= now + DAY && time >= now - 15 * DAY;
};
