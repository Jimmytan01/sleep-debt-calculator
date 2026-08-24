import { calculateWeek } from './calculations.js';
import { DAYS } from './state.js';

const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function render(state, root, syncInputs = false) {
  if (!root.dataset.mounted) {
    root.innerHTML = staticShell(state);
    root.dataset.mounted = 'true';
  }
  if (syncInputs) syncInputValues(state, root);
  updateDerived(state, root);
}

function staticShell(state) {
  return `
    <header class="topbar">
      <div class="brand-mark" aria-hidden="true">SD</div>
      <div><p class="eyebrow">Personal recovery tool · 01</p><p class="brand-name">sleep debt</p></div>
      <p class="topbar-note">A softer way to read your week.</p>
    </header>
    <main class="layout">
      <section class="intro" aria-labelledby="page-title">
        <p class="eyebrow accent">WEEKLY CHECK-IN</p>
        <h1 id="page-title">How much rest<br><em>do you owe?</em></h1>
        <p class="intro-copy">Log the hours you actually slept. We’ll show the gap between your week and the rest your body was aiming for.</p>
        <div class="goal-control">
          <label for="goal">Nightly sleep goal</label>
          <div class="goal-input"><input id="goal" data-goal type="text" inputmode="decimal" pattern="[0-9]*[.]?[0-9]*" value="${state.goal}" autocomplete="off"><span>hrs</span></div>
        </div>
        <p class="microcopy">Most adults need 7–9 hours. Adjust to your own baseline.</p>
      </section>
      <section class="workspace" aria-label="Weekly sleep log">
        <div class="summary">
          <div><p class="eyebrow">THIS WEEK</p><h2 data-summary-title></h2><p class="summary-detail" data-summary-detail></p></div>
          <div class="total-number" data-total aria-label="Weekly total"><span>hrs</span></div>
        </div>
        <div class="progress-wrap"><div class="progress-label"><span>Weekly progress</span><strong data-progress-label></strong></div><div class="progress-track" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" aria-label="Sleep goal progress"><div class="progress-bar" data-progress-bar></div></div><p class="progress-note" data-progress-note></p></div>
        <div class="days-heading"><span>DAY</span><span>ACTUAL SLEEP</span><span>DIFFERENCE</span></div>
        <div class="day-list">${DAYS.map((day, index) => dayRow(day, index, state.hours[index])).join('')}</div>
        <button class="reset" data-reset type="button"><span aria-hidden="true">↺</span> Reset week</button>
      </section>
    </main>`;
}

function dayRow(day, index, hours) {
  return `<label class="day-row" for="day-${index}"><span class="day-name"><span class="day-index">0${index + 1}</span>${day}</span><span class="hours-input"><input id="day-${index}" data-day="${index}" type="text" inputmode="decimal" pattern="[0-9]*[.]?[0-9]*" value="${hours || ''}" placeholder="0" autocomplete="off" aria-label="Hours slept on ${day}"><span>hrs</span></span><span class="delta neutral" data-delta="${index}">0 <small>hrs</small></span></label>`;
}

function updateDerived(state, root) {
  const result = calculateWeek(state.hours, state.goal);
  const summary = root.querySelector('.summary');
  const title = root.querySelector('[data-summary-title]');
  const detail = root.querySelector('[data-summary-detail]');
  const total = root.querySelector('[data-total]');
  const progressLabel = root.querySelector('[data-progress-label]');
  const progressBar = root.querySelector('[data-progress-bar]');
  const progressTrack = root.querySelector('[role="progressbar"]');
  const progressNote = root.querySelector('[data-progress-note]');

  summary.classList.toggle('is-debt', result.total < 0);
  summary.classList.toggle('is-ahead', result.total >= 0);
  title.textContent = summaryTitle(result.total);
  detail.textContent = summaryDetail(result.total, result.actual, result.target);
  total.innerHTML = `${formatSigned(result.total)}<span>hrs</span>`;
  total.setAttribute('aria-label', `Weekly total ${formatSigned(result.total)} hours`);
  progressLabel.textContent = `${Math.round(result.progress)}%`;
  progressBar.style.width = `${result.progress}%`;
  progressTrack.setAttribute('aria-valuenow', String(Math.round(result.progress)));
  progressNote.textContent = result.target === 0 ? 'No weekly target set' : `${money.format(result.actual)} of ${money.format(result.target)} hours logged`;

  result.deltas.forEach((delta, index) => {
    const node = root.querySelector(`[data-delta="${index}"]`);
    node.classList.toggle('deficit', delta < 0);
    node.classList.toggle('surplus', delta > 0);
    node.classList.toggle('neutral', delta === 0);
    node.textContent = `${formatSigned(delta)} `;
    const unit = document.createElement('small');
    unit.textContent = 'hrs';
    node.append(unit);
  });
}

function syncInputValues(state, root) {
  root.querySelector('[data-goal]').value = state.goal;
  root.querySelectorAll('[data-day]').forEach((input, index) => { input.value = state.hours[index] || ''; });
}

function summaryTitle(total) {
  if (total < 0) return `You owe yourself ${formatAbs(total)} hours`;
  if (total > 0) return `You’re ahead by ${formatAbs(total)} hours`;
  return 'You met your sleep goal';
}
function summaryDetail(total, actual, target) {
  if (target === 0) return 'Your goal is set to zero for this week.';
  if (total < 0) return `${money.format(actual)} hours slept against ${money.format(target)} planned.`;
  if (total > 0) return 'A little extra rest is still rest well spent.';
  return 'A steady week, right on target.';
}
function formatAbs(value) { return money.format(Math.abs(value)); }
function formatSigned(value) { return value > 0 ? `+${money.format(value)}` : money.format(value); }
