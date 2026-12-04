// The page's words for what the rules return. The rules return kinds and numbers; every sentence
// she reads about a result is written here, one per kind, so a new kind fails the type check until
// it has its sentence.
import { assertNever } from '../domain/assert-never.js';
import { formatWatts, formatDollars, formatDollarRange, formatHoursRange, formatAmps, formatKwh, formatKwhRange } from './format.js';
import { dollars } from '../domain/units.js';
import { exceeds } from '../domain/setups.js';

/** @typedef {import('../domain/recommend.js').Reason} Reason */
/** @typedef {import('../domain/recommend.js').Caveat} Caveat */
/** @typedef {import('../domain/setups.js').Runtime} Runtime */
/** @typedef {import('../domain/setups.js').PowerUse} PowerUse */
/** @typedef {import('../domain/answers.js').MissingAnswer} MissingAnswer */
/** @typedef {import('./view.js').ConfiguratorView} ConfiguratorView */

const NB = ' ';

/**
 * Why a setup can't do the job, as one sentence.
 * @param {Reason} r
 */
export function reasonText(r) {
  switch (r.kind) {
    case 'start-power-too-low': return `Your picks need about ${formatWatts(r.needW)} for a moment when a motor starts. This gives ${formatWatts(r.haveW)}.`;
    case 'run-power-too-low': return `Your picks need about ${formatWatts(r.needW)} running together. This gives ${formatWatts(r.haveW)}.`;
    case 'motor-start-too-low': return `Central air needs about ${formatAmps(r.needA)} for a moment as it starts, and this can start a motor of up to ${formatAmps(r.haveA)}.`;
    case 'no-240v': return `One of your picks runs on 240${NB}volts, and this gives 120${NB}volts.`;
    case 'outlets-only': return 'It only runs things that plug in, and a furnace is wired into the house.';
    case 'no-extension-cord': return `It needs an extension cord, and the maker of the ${pickList(r.names)} says not to use one.`;
    case 'needs-gas': return 'It runs on natural gas, and you said the house has no gas line.';
    case 'not-automatic': return 'You switch it on by hand, and you asked for one that takes over by itself.';
    case 'no-rav4': return 'It needs a Plug-in RAV4, and you said you won\'t have one.';
    case 'over-budget': return `It starts at about ${formatDollars(dollars(r.lowestPrice))}, more than the budget you picked.`;
    default: return assertNever(r);
  }
}

/**
 * Something to know about a setup that fits, as one sentence.
 * @param {Caveat} c
 */
export function caveatText(c) {
  switch (c.kind) {
    case 'check-gas': return 'It needs a natural gas line. A gas meter outside, or a gas stove or water heater, means the house has one.';
    case 'short-of-outage': return 'One charge won\'t last the whole outage, so plan a way to recharge it.';
    case 'car-must-be-on': return 'The car has to be switched on for its outlet to work. When the battery runs low, the engine starts to recharge it, so keep the car outdoors. Engine exhaust is deadly in a garage.';
    case 'maker-forbids-backup': return `The maker of the ${pickList(c.names)} says not to run it on a generator or inverter. The trouble people report comes from cheap “modified sine” inverters, which make rougher power than a wall outlet.`;
    case 'gas-may-stop': return 'A long outage can cut gas too. In the February 2021 Texas freeze, power cuts at gas wells and plants caused about a quarter of the drop in gas production. Homes get gas first, but in a 2011 freeze some gas companies had to cut gas to homes.';
    case 'check-ac-start': return 'Its maker gives no figure for starting central air. Ask the installer to size it using the LRA number on your air conditioner\'s label.';
    default: return assertNever(c);
  }
}

/**
 * How long a setup runs her picks.
 * @param {Runtime} rt
 */
export function runtimeText(rt) {
  switch (rt.kind) {
    case 'hours': return `Runs your picks for ${formatHoursRange(rt.hours)} on a full charge of ${formatKwhRange(rt.kwh)}.`;
    case 'charge-then-tank': return `Runs your picks for ${formatHoursRange(rt.hours)} on a full charge of ${formatKwhRange(rt.kwh)}, and ${formatHoursRange(rt.withTank)} with a full tank of gas (about ${formatKwh(Math.round(rt.tankKwh))} more).`;
    case 'while-gas-flows': return 'Runs your picks for as long as the gas keeps flowing.';
    default: return assertNever(rt);
  }
}

/**
 * What to answer next.
 * @param {readonly [MissingAnswer, ...MissingAnswer[]]} missing
 */
export function promptText(missing) {
  const appliances = missing.includes('appliances');
  const outage = missing.includes('outage');
  if (appliances && outage) return 'Pick what you want to keep running and how long an outage to plan for, and a suggestion shows here.';
  if (appliances) return 'Pick what you want to keep running, and a suggestion shows here.';
  return 'Now pick how long an outage to plan for.';
}

/**
 * The one line the announcer reads when the suggestion changes.
 * @param {ConfiguratorView} view
 */
export function announcement(view) {
  switch (view.status) {
    case 'incomplete': return promptText(view.missing);
    case 'suggested': return `Suggested: ${view.primary.setup.name}.`;
    case 'nothing-fits': return `Nothing here fits every answer. Closest: ${view.closest.setup.name}.`;
    default: return assertNever(view);
  }
}

/**
 * What a setup costs, naming what the price covers.
 * @param {import('../domain/setups.js').Setup} setup
 */
export function priceText(setup) {
  const range = formatDollarRange(setup.price.value);
  switch (setup.priceIncludes) {
    case 'installed': return `Typical installed cost: ${range}.`;
    case 'unit': return `About ${range} for the unit. It plugs in, so no installer is needed.`;
    case 'unit-and-switch': return `About ${range} for the unit and its switch, plus an electrician's labor.`;
    case 'plug-in-premium': return `${formatDollars(setup.price.value.low)} more for the Plug-in XSE than the Hybrid XSE.`;
    default: return assertNever(setup.priceIncludes);
  }
}

/**
 * The names to link for a list of citations: each source once, in the order first cited. A
 * publisher cited for two documents in the same list gets each document's title, so the links differ.
 * @param {Iterable<string>} ids
 * @param {Readonly<Record<string, import('../domain/facts.js').Source>>} sources
 * @returns {Array<{ id: string, text: string }>}
 */
export function citeLabels(ids, sources) {
  const unique = [...new Set(ids)];
  const picked = unique.map(id => {
    const s = sources[id];
    if (s === undefined) throw new Error(`citation names no source: ${id}`);
    return { id, s };
  });
  /** @type {Map<string, number>} */
  const perPublisher = new Map();
  for (const { s } of picked) perPublisher.set(s.publisher, (perPublisher.get(s.publisher) ?? 0) + 1);
  return picked.map(({ id, s }) => ({ id, text: (perPublisher.get(s.publisher) ?? 0) > 1 ? `${s.publisher}: ${s.title}` : s.publisher }));
}

/**
 * Picks named inside a sentence: 'electric blanket', 'electric blanket and heated throw'.
 * @param {readonly string[]} names
 */
const pickList = names => new Intl.ListFormat('en').format(names.map(inSentence));

/**
 * A name as it reads in the middle of a sentence: the first letter goes lowercase, unless the first
 * word is itself a name in capitals (RAV4), which keeps them.
 * @param {string} name
 * @returns {string}
 */
export function inSentence(name) {
  const [first = '', second = ''] = name;
  if (/[A-Z0-9]/.test(second)) return name;
  return first.toLowerCase() + name.slice(1);
}

/**
 * The end of a power line: the setup's limit, or that her picks are over it.
 * @param {PowerUse} u
 * @param {' ' | ', '} joiner  what goes before "of its" when her picks are within the limit
 */
const limitText = (u, joiner) => (exceeds(u) ? `, more than its ${formatWatts(u.haveW)}` : `${joiner}of its ${formatWatts(u.haveW)}`);

/**
 * The words after "Running:" in the suggestion card.
 * @param {PowerUse} u
 */
export const runPowerText = u => `your picks use about ${formatWatts(u.needW)}${limitText(u, ' ')}`;

/**
 * The words after "Startup load:" in the suggestion card.
 * @param {PowerUse} u
 */
export const startPowerText = u => `about ${formatWatts(u.needW)} for a second or two${limitText(u, ', ')}`;
