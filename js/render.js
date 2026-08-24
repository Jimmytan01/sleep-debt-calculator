import { calculateWeek, sanitizeHours } from './calculations.js';
import { DAYS } from './state.js';

const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function render(state, root) {
  const result = calculateWeek(state.hours, state.goal);
  root.innerHTML = `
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
          <div class="goal-input"><input id="goal" data-goal type="number" min="0" max="24" step="0.5" value="${state.goal}" inputmode="decimal"><span>hrs</span></div>
        </div>
        <p class="microcopy">Most adults need 7–9 hours. Adjust to your own baseline.</p>
      </section>
      <section class="workspace" aria-label="Weekly sleep log">
        <div class="summary ${result.total < 0 ? 'is-debt' : 'is-ahead'}">
          <div><p class="eyebrow">THIS WEEK</p><h2>${summaryTitle(result.total)}</h2><p class="summary-detail">${summaryDetail(result.total, result.actual, result.target)}</p></div>
          <div class="total-number" aria-label="Weekly total ${formatSigned(result.total)} hours">${formatSigned(result.total)}<span>hrs</span></div>
        </div>
        <div class="progress-wrap"><div class="progress-label"><span>Weekly progress</span><strong>${Math.round(result.progress)}%</strong></div><div class="progress-track" role="progressbar" aria-valuenow="${Math.round(result.progress)}" aria-valuemin="0" aria-valuemax="100" aria-label="Sleep goal progress"><div class="progress-bar" style="width:${result.progress}%"></div></div><p class="progress-note">${result.target === 0 ? 'No weekly target set' : `${money.format(result.actual)} of ${money.format(result.target)} hours logged`}</p></div>
        <div class="days-heading"><span>DAY</span><span>ACTUAL SLEEP</span><span>DIFFERENCE</span></div>
        <div class="day-list">${DAYS.map((day, index) => dayRow(day, index, result.actualHours[index], result.deltas[index])).join('')}</div>
        <button class="reset" data-reset type="button"><span aria-hidden="true">↺</span> Reset week</button>
      </section>
    </main>`;
}

function dayRow(day, index, hours, delta) {
  const state = delta < 0 ? 'deficit' : delta > 0 ? 'surplus' : 'neutral';
  return `<label class="day-row" for="day-${index}"><span class="day-name"><span class="day-index">0${index + 1}</span>${day}</span><span class="hours-input"><input id="day-${index}" data-day="${index}" type="number" min="0" max="24" step="0.5" value="${hours || ''}" placeholder="0" inputmode="decimal" aria-label="Hours slept on ${day}"><span>hrs</span></span><span class="delta ${state}">${formatSigned(delta)} <small>hrs</small></span></label>`;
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
export { sanitizeHours };
