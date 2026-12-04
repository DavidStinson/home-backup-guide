// The "What fits your home" configurator. It builds the appliance and budget choices from the data,
// and on every change parses the form, shows the result, and has the announcer speak when the
// suggestion changes. Focus stays where she is: the result appears beside the questions.
import { parseAnswers, BUDGETS, BUDGET_TOP } from '../domain/answers.js';
import { APPLIANCE_IDS, useText } from '../domain/appliances.js';
import { assertNever } from '../domain/assert-never.js';
import { dollars } from '../domain/units.js';
import { viewOf, viewKey, barShare } from './view.js';
import { reasonText, caveatText, runtimeText, promptText, announcement, priceText, inSentence, runPowerText, startPowerText } from './copy.js';
import { exceeds } from '../domain/setups.js';
import { formatDollars } from './format.js';
import { h, keepHyphens } from './dom.js';

/** @typedef {import('../domain/recommend.js').Catalog} Catalog */
/** @typedef {import('../domain/recommend.js').Fits} Fits */
/** @typedef {import('../domain/recommend.js').RuledOut} RuledOut */
/** @typedef {import('../domain/setups.js').Setup} Setup */
/** @typedef {import('../domain/setups.js').Power} Power */
/** @typedef {import('../domain/setups.js').PowerUse} PowerUse */
/** @typedef {import('../domain/answers.js').ParsedForm} ParsedForm */
/** @typedef {import('../domain/answers.js').BudgetBracket} BudgetBracket */
/** @typedef {import('./view.js').ConfiguratorView} ConfiguratorView */

/** @param {BudgetBracket} b */
function budgetLabel(b) {
  const top = BUDGET_TOP[b];
  return top === null ? 'Not sure' : `Under ${formatDollars(dollars(top))}`;
}

/** @param {Setup} s */
const moreLink = s => h('a', { class: 'more', href: `#${s.anchor}` }, `More about the ${inSentence(s.name)}`);

/** @param {readonly RuledOut[]} ruledOut */
function others(ruledOut) {
  if (ruledOut.length === 0) return null;
  return h('details', {},
    h('summary', {}, `Why not the others (${String(ruledOut.length)})`),
    h('ul', {}, ruledOut.map(r => h('li', {}, h('b', {}, r.setup.name), ': ', r.reasons.map(reasonText).join(' ')))));
}

/**
 * One power line and its bar. The line gives both numbers, so the bar is hidden from screen readers.
 * @param {string} label
 * @param {string} text
 * @param {PowerUse} use
 */
function powerRow(label, text, use) {
  const share = barShare(use);
  return h('div', { class: 'pw-row' },
    h('p', { class: 'pw-num' }, h('b', {}, label), ' ', text),
    h('span', { class: exceeds(use) ? 'pw-bar over' : 'pw-bar', 'aria-hidden': 'true', 'data-share': String(share) },
      h('i', { style: `width:${String(share * 100)}%` })));
}

/**
 * Her picks against the setup's steady and startup limits (H-114).
 * @param {Power} p
 */
const powerLines = p => h('div', { class: 'pw' },
  powerRow('Running:', runPowerText(p.run), p.run),
  powerRow('Startup load:', startPowerText(p.start), p.start));

/** @param {Fits} f */
function fitsBody(f) {
  return [
    h('h3', {}, keepHyphens(f.setup.name)),
    powerLines(f.power),
    h('p', { class: 'runtime-line' }, runtimeText(f.runtime)),
    h('p', { class: 'price' }, priceText(f.setup)),
    f.caveats.length > 0 && h('ul', {}, f.caveats.map(c => h('li', {}, caveatText(c)))),
    moreLink(f.setup),
  ];
}

/**
 * @param {ConfiguratorView} view
 * @returns {HTMLElement}
 */
function render(view) {
  switch (view.status) {
    case 'incomplete':
      return h('div', {}, h('p', { class: 'prompt', 'data-prompt': '' }, promptText(view.missing)));
    case 'suggested':
      return h('div', { 'data-primary': view.primary.setup.type },
        h('p', { class: 'label' }, 'Suggested for your answers'),
        fitsBody(view.primary),
        view.alsoConsider && h('div', { class: 'also' },
          h('p', { class: 'label' }, 'Also worth a look'),
          h('p', { class: 'runtime-line' }, h('b', {}, view.alsoConsider.setup.name), '. ', runtimeText(view.alsoConsider.runtime)),
          moreLink(view.alsoConsider.setup)),
        others(view.ruledOut));
    case 'nothing-fits':
      return h('div', { 'data-closest': view.closest.setup.type },
        h('p', { class: 'label' }, 'Nothing here fits every answer. The closest:'),
        h('h3', {}, keepHyphens(view.closest.setup.name)),
        powerLines(view.closest.power),
        h('ul', {}, view.closest.reasons.map(r => h('li', {}, reasonText(r)))),
        moreLink(view.closest.setup),
        others(view.ruledOut.filter(r => r !== view.closest)));
    default:
      return assertNever(view);
  }
}

/**
 * @param {{ form: HTMLFormElement, result: HTMLElement, status: HTMLElement, appliances: HTMLElement, budgets: HTMLElement,
 *   catalog: Catalog, onChange: (parsed: ParsedForm) => void }} parts
 */
export function mountConfigurator({ form, result, status, appliances, budgets, catalog, onChange }) {
  appliances.replaceChildren(...APPLIANCE_IDS.map(id => {
    const a = catalog.appliances[id];
    // Something counted for part of the day says how long, so she can see what the estimate assumes.
    const use = a.hoursPerDay < 24 ? [' ', h('span', { class: 'use' }, useText(a))] : [];
    return h('label', { class: 'choice' },
      h('input', { type: 'checkbox', name: 'appliance', value: id }), h('span', {}, keepHyphens(a.name), ...use));
  }));
  budgets.replaceChildren(...BUDGETS.map(b => h('label', { class: 'choice' },
    h('input', { type: 'radio', name: 'budget', value: b }), h('span', {}, budgetLabel(b)))));

  /** @type {string | null} */
  let shownKey = null;
  const update = () => {
    const parsed = parseAnswers(new FormData(form));
    const view = viewOf(parsed, catalog);
    result.replaceChildren(render(view));
    const key = viewKey(view);
    // Speak only when the suggestion changes, and not for the prompt the page opens with.
    if (shownKey !== null && key !== shownKey) status.textContent = announcement(view);
    shownKey = key;
    onChange(parsed);
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', e => e.preventDefault());
  update();
}
