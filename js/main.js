import { render } from './render.js';
import { createState, resetState, updateDay } from './state.js';
import { sanitizeHours } from './calculations.js';

const app = document.querySelector('#app');
let state = createState();

setTimeout(() => {
  app.classList.remove('loading');
  render(state, app);
}, 320);

app.addEventListener('input', (event) => {
  if (event.target.matches('[data-day]')) {
    state = updateDay(state, Number(event.target.dataset.day), sanitizeHours(event.target.value));
  } else if (event.target.matches('[data-goal]')) {
    state = { ...state, goal: sanitizeHours(event.target.value) };
  } else return;
  render(state, app);
  const selector = event.target.matches('[data-day]') ? `[data-day="${event.target.dataset.day}"]` : '[data-goal]';
  app.querySelector(selector)?.focus();
});

app.addEventListener('click', (event) => {
  if (!event.target.closest('[data-reset]')) return;
  state = resetState();
  render(state, app);
});
