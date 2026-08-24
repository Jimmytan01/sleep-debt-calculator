export function sanitizeHours(value) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(24, Math.max(0, number));
}

export function calculateWeek(hours, goal) {
  const safeGoal = sanitizeHours(goal);
  const actualHours = hours.map(sanitizeHours);
  const deltas = actualHours.map((hoursSlept) => round(hoursSlept - safeGoal));
  const actual = round(actualHours.reduce((sum, value) => sum + value, 0));
  const target = round(safeGoal * 7);
  const total = round(actual - target);
  const progress = target === 0 ? (actual === 0 ? 0 : 100) : Math.min(100, Math.max(0, (actual / target) * 100));
  return { actualHours, deltas, actual, target, total, progress };
}

function round(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
