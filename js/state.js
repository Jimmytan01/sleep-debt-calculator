export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DEFAULT_GOAL = 8;

export function createState() {
  return { goal: DEFAULT_GOAL, hours: Array(7).fill(0) };
}

export function updateDay(state, index, value) {
  const hours = [...state.hours];
  hours[index] = value;
  return { ...state, hours };
}

export function resetState() {
  return createState();
}
