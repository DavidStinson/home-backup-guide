// The real appliances and setups the page compares. Every number is cited (sources.js). Where the
// guide had to work a number out, it is an estimate whose basis the page shows.
//
// Two rules shape the estimates, both so the page never promises more than a buyer gets (G8):
// - Appliance wattages take the top of Honda's published range, and hours of use a day are generous.
//   Where a source gives no daily figure, the appliance counts as running all day. Heating and cooling
//   count 10 hours a day, and phones and laptops their full charges, by David's call (H-117).
// - A portable battery's rated capacity is the energy in its cells, and some is lost turning it into
//   household power. Makers don't publish how much, so the guide counts 80% of it as usable.
import { watts, kwh, dollars, range } from './units.js';
import { cited, estimate } from './facts.js';
import { dailyUse } from './appliances.js';

/** @typedef {import('./appliances.js').Appliance} Appliance */
/** @typedef {import('./appliances.js').ApplianceId} ApplianceId */
/** @typedef {import('./appliances.js').MakerRule} MakerRule */
/** @typedef {import('./setups.js').Setup} Setup */
/** @typedef {import('./recommend.js').Catalog} Catalog */
/** @typedef {import('./sources.js').SourceId} SourceId */
/** @typedef {import('./units.js').Watts} Watts */
/** @template T @typedef {import('./facts.js').Cited<T>} Cited */

// Portable batteries: the share of rated capacity counted as usable household power.
const USABLE_SHARE = 0.8;

/**
 * A running figure spread over a day of use: the average it gives, and the hours it was spread over.
 * @param {number} runW
 * @param {number} hoursPerDay
 * @param {SourceId} source
 * @param {string} use  how she'd use it, finishing "Counted as ..."
 * @returns {{ avgW: Cited<Watts>, hoursPerDay: number }}
 */
function perDay(runW, hoursPerDay, source, use) {
  const basis = hoursPerDay === 24
    ? `Counted as running all day at ${String(runW)}\u00a0watts, ${use}.`
    : `Counted as ${String(runW)}\u00a0watts for ${dailyUse(hoursPerDay)}, ${use}.`;
  return { avgW: estimate(watts((runW * hoursPerDay) / 24), [source], basis), hoursPerDay };
}

/**
 * A device counted by its full charges a day: its adapter's full draw from the wall, for as long as the
 * day's charges take.
 * @param {number} drawW  the adapter's draw from the wall
 * @param {number} whPerDay  the day's charges, from the wall
 * @param {number} charges  full charges a day
 * @param {readonly [SourceId, ...SourceId[]]} sources
 * @param {string} energy  how the watt-hours were worked out
 * @param {string} time  how long the charges take, in words
 * @returns {{ avgW: Cited<Watts>, hoursPerDay: number, countedBy: import('./appliances.js').CountedBy }}
 */
function perCharges(drawW, whPerDay, charges, sources, energy, time) {
  const basis = `${energy} Counted at the adapter's full ${String(drawW)}\u00a0watts for ${time} a day.`;
  return { avgW: estimate(watts(whPerDay / 24), sources, basis), hoursPerDay: whPerDay / drawW, countedBy: { kind: 'charges', perDay: charges } };
}

/** @param {number} n @param {SourceId} source */
const typicalW = (n, source) => cited(watts(n), 'typical', source);
/** @param {number} n @param {SourceId} source */
const sourcedW = (n, source) => cited(watts(n), 'sourced', source);

/** Hours in a year, to turn a yearly kWh figure into average watts. */
const HOURS_PER_YEAR = 8760;

/**
 * An appliance whose starting and running figures come from one table.
 * @param {ApplianceId} id
 * @param {string} name
 * @param {{ runW: Cited<Watts>, startW: Cited<Watts>, avgW: Cited<Watts>, hoursPerDay: number, countedBy?: import('./appliances.js').CountedBy, volts?: 120 | 240, connects?: 'outlet' | 'wired-in', makerForbids?: readonly MakerRule[] }} figures
 * @returns {Appliance}
 */
const appliance = (id, name, { runW, startW, avgW, hoursPerDay, countedBy = { kind: 'time' }, volts = 120, connects = 'outlet', makerForbids = [] }) => ({ id, name, runW, startW, avgW, hoursPerDay, countedBy, volts, connects, makerForbids });

export const APPLIANCES = /** @satisfies {Readonly<Record<ApplianceId, Appliance>>} */ ({
  fridge: appliance('fridge', 'Refrigerator', {
    runW: typicalW(700, 'dr-worksheet'),
    startW: typicalW(1200, 'honda'),
    avgW: estimate(watts(805_000 / HOURS_PER_YEAR), ['energystar-fridges', 'eia-recs'], 'The most power-hungry side-by-side fridge ENERGY STAR certifies uses 805\u00a0kWh a year, about 2.2\u00a0kWh a day or 92\u00a0watts on average. A typical fridge in a hot, humid area uses about 1.8\u00a0kWh a day, so this is a cautious figure.'),
    hoursPerDay: 24,
  }),
  freezer: appliance('freezer', 'Freezer', {
    runW: typicalW(700, 'dr-worksheet'),
    startW: typicalW(1200, 'honda'),
    avgW: estimate(watts(671_000 / HOURS_PER_YEAR), ['eia-recs'], 'A separate freezer in a hot, humid area uses 671\u00a0kWh a year on average, about 1.8\u00a0kWh a day or 77\u00a0watts on average.'),
    hoursPerDay: 24,
  }),
  internet: appliance('internet', 'Internet access', {
    runW: estimate(watts(11 + 18), ['xfinity-energy'], 'A modem and a router or Wi-Fi access point. The only separate modem Xfinity lists uses 11\u00a0watts, and the most a router or access point on its list uses is 18\u00a0watts: 29\u00a0watts together. Its highest modem and router in one box also uses 29\u00a0watts.'),
    startW: estimate(watts(11 + 18), ['xfinity-energy'], 'A modem and router have no motor, so starting equals running.'),
    ...perDay(11 + 18, 24, 'xfinity-energy', 'as they are left on'),
  }),
  phones: appliance('phones', 'Phone charging', {
    runW: estimate(watts(23), ['apple-iphone18pro-per'], 'Apple measures its 20\u00a0watt adapter and cable as 88% efficient, so while it charges at full speed it draws about 23\u00a0watts from the wall.'),
    startW: estimate(watts(23), ['apple-iphone18pro-per'], 'A charger has no motor to start, so starting equals running.'),
    ...perCharges(23, 50, 2, ['ifixit-iphone18', 'apple-iphone18pro-per'], 'Two full charges a day of a modern iPhone, whose battery holds 21.75\u00a0watt-hours. At Apple\'s 88%, that takes 49.4\u00a0watt-hours from the wall, counted as 50 because Apple\'s figure leaves out losses inside the phone.', 'about 2\u00a0hours 10\u00a0minutes'),
  }),
  lamps: appliance('lamps', 'A few lights', {
    runW: estimate(watts(240), ['honda'], 'Four bulbs at the 60\u00a0watts printed on an ordinary bulb, Honda\'s example. LED bulbs use much less.'),
    startW: estimate(watts(240), ['honda'], 'Bulbs have no motor, so starting equals running.'),
    ...perDay(240, 12, 'honda', 'from dusk to dawn'),
  }),
  laptop: appliance('laptop', 'Laptop', {
    runW: estimate(watts(153), ['apple-mbp16-specs', 'apple-mbp16-per'], 'A 16-inch MacBook Pro comes with a 140\u00a0watt adapter, which Apple measures as 91.5% efficient, so at full charging speed it draws about 153\u00a0watts from the wall.'),
    startW: estimate(watts(153), ['apple-mbp16-specs'], 'A charger has no motor to start, so starting equals running.'),
    ...perCharges(153, 110, 1, ['apple-mbp16-specs', 'apple-mbp16-per'], 'One full charge a day of a 16-inch MacBook Pro, whose battery holds 99.6\u00a0watt-hours. At Apple\'s 91.5%, that takes 108.9\u00a0watt-hours from the wall, counted as 110 because Apple\'s figure leaves out losses inside the laptop.', 'about 43\u00a0minutes'),
  }),
  fan: appliance('fan', 'Fan', { runW: typicalW(40, 'honda'), startW: typicalW(120, 'honda'), ...perDay(40, 10, 'honda', 'through the hottest part of a summer day') }),
  tv: appliance('tv', 'TV', { runW: typicalW(190, 'honda'), startW: typicalW(190, 'honda'), ...perDay(190, 6, 'honda', 'for an evening') }),
  microwave: appliance('microwave', 'Microwave', { runW: typicalW(1500, 'honda'), startW: typicalW(1500, 'honda'), ...perDay(1500, 0.25, 'honda', 'a few short uses') }),
  'induction-burner': appliance('induction-burner', 'Induction burner', {
    runW: sourcedW(1800, 'hb-induction'),
    startW: estimate(watts(1800), ['hb-induction'], 'A burner has no motor to start, so starting equals running.'),
    ...perDay(1800, 1, 'hb-induction', 'its highest setting for a meal or two'),
  }),
  kettle: appliance('kettle', 'Electric kettle', {
    runW: sourcedW(1500, 'hb-kettle'),
    startW: estimate(watts(1500), ['hb-kettle'], 'A kettle has no motor, so starting equals running.'),
    ...perDay(1500, 0.25, 'hb-kettle', 'a few pots of water'),
  }),
  'slow-cooker': appliance('slow-cooker', 'Slow cooker', { runW: typicalW(250, 'dr-worksheet'), startW: typicalW(250, 'dr-worksheet'), ...perDay(250, 8, 'dr-worksheet', "a day's cooking") }),
  'window-ac': appliance('window-ac', 'Window AC', { runW: typicalW(1500, 'honda'), startW: typicalW(2200, 'honda'), ...perDay(1500, 10, 'honda', 'through the hottest part of a Texas summer day') }),
  'central-ac': {
    ...appliance('central-ac', 'Central AC', {
      runW: estimate(watts(5200), ['goodman-glxs3b'], 'A 4-ton Goodman unit draws about 5,200\u00a0watts at 115°F outdoors, from its maker\'s performance table. Smaller units draw less.'),
      startW: estimate(watts(5200), ['goodman-glxs3b'], 'Central air\'s start is rated in amps instead, below.'),
      ...perDay(5200, 10, 'goodman-glxs3b', 'through the hottest part of a Texas summer day'),
      volts: 240,
    }),
    lraA: cited(127.7, 'sourced', 'goodman-glxs3b'),
  },
  'space-heater': appliance('space-heater', 'Space heater', { runW: typicalW(1300, 'honda'), startW: typicalW(1300, 'honda'), ...perDay(1300, 10, 'honda', 'through the coldest part of a winter day') }),
  'electric-blanket': appliance('electric-blanket', 'Electric blanket', {
    runW: estimate(watts(150), ['mitm-generator', 'vt-appliance-energy'], 'Generator maker Mi-T-M counts an electric blanket at 150\u00a0watts. Virginia Tech counts a double blanket at 100\u00a0watts. This page uses the higher.'),
    startW: estimate(watts(150), ['mitm-generator', 'rvelectricity-blanket'], 'A blanket has no motor, so starting equals running. The part that can fail on backup power is its controller, and the trouble people report comes from cheap “modified sine” inverters.'),
    ...perDay(150, 10, 'sunbeam-bedding', 'a night until its maker\'s auto-off turns it off'),
    makerForbids: ['extension-cord', 'generator-or-inverter'],
  }),
  'furnace-fan': appliance('furnace-fan', 'Furnace fan', {
    runW: estimate(watts(600), ['dte-generlink', 'generac-homelink'], 'The fan that blows a gas furnace\'s heat through the house. The largest DTE lists, 1/2\u00a0horsepower, uses 600\u00a0watts. A furnace is wired into the house, so backup power reaches it only through a transfer switch.'),
    startW: estimate(watts(1800), ['dte-generlink'], 'DTE counts a furnace fan\'s start at three times its running power: 1,800\u00a0watts.'),
    ...perDay(600, 10, 'dte-generlink', 'through the coldest part of a day in a freeze'),
    connects: 'wired-in',
  }),
});

/** @type {readonly [Setup, ...Setup[]]} */
export const SETUPS = [
  {
    type: 'portable',
    name: 'Portable power station',
    anchor: 'setup-portable',
    summary: 'A battery the size of a small cooler with household outlets on it. Plug things into it directly; no electrician needed. It recharges from a wall outlet or portable solar panels.',
    energy: { kind: 'battery', usableKwh: estimate(range(kwh(1.024 * USABLE_SHARE), kwh(2.048 * USABLE_SHARE)), ['ecoflow-delta3plus', 'anker-c2000'], 'From 1,024\u00a0Wh (EcoFlow DELTA 3 Plus) to 2,048\u00a0Wh (Anker SOLIX C2000 Gen 2), counting 80% as usable after conversion losses.') },
    continuousW: sourcedW(1800, 'ecoflow-delta3plus'),
    startW: sourcedW(3600, 'ecoflow-delta3plus'),
    motorStart: { kind: 'unrated' },
    has240: false,
    switchover: 'manual',
    hookup: 'own-outlets',
    yourPart: 'Keep it charged. When the power goes out, carry it to what you want on, plug those things into it, and check how much charge is left.',
    price: estimate(range(dollars(799), dollars(1199.99)), ['ecoflow-delta3plus', 'anker-c2000', 'jackery-2000v2'], 'The makers\' list prices for three units of 1 to 2\u00a0kWh, on 2026-12-03.'),
    priceIncludes: 'unit',
    examples: [
      { name: 'EcoFlow DELTA 3 Plus', capacityKwh: cited(kwh(1.024), 'sourced', 'ecoflow-delta3plus'), continuousW: sourcedW(1800, 'ecoflow-delta3plus'), price: cited(dollars(799), 'sourced', 'ecoflow-delta3plus') },
      { name: 'Jackery Explorer 2000 v2', capacityKwh: cited(kwh(2.042), 'sourced', 'jackery-2000v2'), continuousW: sourcedW(2200, 'jackery-2000v2'), price: cited(dollars(999), 'sourced', 'jackery-2000v2') },
      { name: 'Anker SOLIX C2000 Gen 2', capacityKwh: cited(kwh(2.048), 'sourced', 'anker-c2000'), continuousW: sourcedW(2400, 'anker-c2000'), price: cited(dollars(1199.99), 'sourced', 'anker-c2000') },
    ],
  },
  {
    type: 'portable-transfer',
    name: 'Large battery with a transfer switch',
    anchor: 'setup-portable-transfer',
    summary: 'A bigger battery on wheels that an electrician connects to chosen circuits through a transfer switch or the maker\'s panel. Lights and wall outlets on those circuits keep working, and some models give 240\u00a0volts. It recharges from a wall outlet or portable solar panels.',
    energy: { kind: 'battery', usableKwh: estimate(range(kwh(4.096 * USABLE_SHARE), kwh(6 * USABLE_SHARE)), ['ecoflow-deltapro3', 'ecoflow-deltaproultra'], 'From 4,096\u00a0Wh (EcoFlow DELTA Pro 3) to 6\u00a0kWh (EcoFlow DELTA Pro Ultra), counting 80% as usable after conversion losses.') },
    continuousW: sourcedW(4000, 'ecoflow-deltapro3'),
    startW: sourcedW(8000, 'ecoflow-deltapro3'),
    motorStart: { kind: 'unrated' },
    has240: true,
    switchover: 'manual',
    hookup: 'house-circuits',
    yourPart: 'Keep it charged. When the power goes out, wheel it to the switch, plug it in, and switch the circuits over by hand. With EcoFlow’s own panel it can stay connected and switch over by itself.',
    price: estimate(range(dollars(3299 + 500), dollars(5799 + 1499)), ['ecoflow-deltapro3', 'ecoflow-deltaproultra', 'ecoflow-shp2', 'homeadvisor-generator'], 'A DELTA Pro 3 ($3,299 list) with a basic manual transfer switch ($500, the low end of HomeAdvisor\'s range), up to a DELTA Pro Ultra ($5,799 list) with EcoFlow\'s Smart Home Panel 2 ($1,499). An electrician\'s labor is extra; no source gave a figure for it.'),
    priceIncludes: 'unit-and-switch',
    examples: [
      { name: 'EcoFlow DELTA Pro 3', capacityKwh: cited(kwh(4.096), 'sourced', 'ecoflow-deltapro3'), continuousW: sourcedW(4000, 'ecoflow-deltapro3'), price: cited(dollars(3299), 'sourced', 'ecoflow-deltapro3'), note: 'Sold out when checked.' },
      { name: 'EcoFlow DELTA Pro Ultra', capacityKwh: cited(kwh(6), 'sourced', 'ecoflow-deltaproultra'), continuousW: sourcedW(7200, 'ecoflow-deltaproultra'), price: cited(dollars(5799), 'sourced', 'ecoflow-deltaproultra') },
      { name: 'Anker SOLIX F3800 Plus', capacityKwh: cited(kwh(3.84), 'sourced', 'anker-f3800plus'), continuousW: sourcedW(6000, 'anker-f3800plus'), note: 'Sold out when checked, with no price shown.' },
    ],
  },
  {
    type: 'rav4-outlet',
    name: 'RAV4 Plug-in outlet',
    anchor: 'setup-rav4-outlet',
    summary: 'The 2027 RAV4 Plug-in Hybrid has one household outlet in the cargo area. Run an outdoor extension cord from the car to what you want to keep on.',
    energy: {
      kind: 'battery-and-tank',
      usableKwh: estimate(range(kwh(13.5), kwh(13.5)), ['toyota-rav4-phev'], 'Toyota doesn\'t say how much of the battery the outlet can use. From Toyota\'s 50-mile range and 102 MPGe, a full charge takes about 16.5\u00a0kWh from the wall; less about 10% lost charging and 10% at the outlet, about 13.5\u00a0kWh.'),
      tankKwh: estimate(kwh(5.5 * 24 * 0.56), ['toyota-jp-rav4-phev'], 'Toyota Japan rates this RAV4 Plug-in at about 6.5\u00a0days from a full charge and a full tank at 400\u00a0watts, and about 1\u00a0day on the battery alone. The other 5.5\u00a0days at 560\u00a0watts (the 400 plus the car\'s own 160) come to about 74\u00a0kWh from the tank. The engine runs more efficiently with more plugged in, so bigger loads may get more.'),
      ownW: estimate(watts(160), ['toyota-jp-rav4-phev'], 'The 13.5\u00a0kWh battery lasts Toyota Japan\'s 1\u00a0day at 400\u00a0watts only if the car itself draws about 160\u00a0watts while it is on, so the guide counts that the whole time.'),
    },
    continuousW: sourcedW(1500, 'toyota-rav4-phev'),
    startW: estimate(watts(1500), ['toyota-rav4-phev'], 'Toyota gives no surge figure, so the guide counts only the outlet\'s 1,500\u00a0watts.'),
    motorStart: { kind: 'unrated' },
    has240: false,
    switchover: 'manual',
    hookup: 'extension-cord',
    yourPart: 'Keep the car charged and the tank full. When the power goes out, park outdoors near the house, switch the car on, and run an outdoor extension cord to what you want on.',
    price: estimate(range(dollars(47800 - 41900), dollars(47800 - 41900)), ['toyota-rav4-phev', 'toyota-rav4'], 'What the Plug-in adds to the car: Toyota\'s base MSRP is $47,800 for the 2027 Plug-in XSE and $41,900 for the 2027 Hybrid XSE. The outlet is standard on the Plug-in XSE. The 2026 models differ by the same $5,900.'),
    priceIncludes: 'plug-in-premium',
    examples: [
      { name: '2027 Toyota RAV4 Plug-in Hybrid', capacityKwh: estimate(kwh(13.5), ['toyota-rav4-phev'], 'Worked out from Toyota\'s range and MPGe, as above.'), continuousW: sourcedW(1500, 'toyota-rav4-phev'), note: 'Standard on the Woodland and XSE; not offered on the GR SPORT.' },
    ],
  },
  {
    type: 'essential-battery',
    name: 'Home battery',
    anchor: 'setup-essential-battery',
    summary: 'A battery mounted on a wall, inside or out, wired into the house by an installer. When the power goes out it takes over the circuits it was set up for, by itself, in a moment.',
    energy: { kind: 'battery', usableKwh: estimate(range(kwh(5), kwh(15)), ['enphase-5p', 'franklin-apower2'], 'From 5\u00a0kWh (Enphase IQ Battery 5P) to 15\u00a0kWh (FranklinWH aPower 2), the usable figures on their data sheets.') },
    continuousW: estimate(watts(3840), ['enphase-5p'], 'Enphase rates the IQ Battery 5P at 3.84\u00a0kVA continuous, counted here as 3,840\u00a0watts.'),
    startW: estimate(watts(7680), ['enphase-5p'], 'Enphase rates its peak at 7.68\u00a0kVA, counted here as 7,680\u00a0watts.'),
    motorStart: { kind: 'lra', amps: cited(48, 'sourced', 'enphase-5p') },
    has240: true,
    switchover: 'automatic',
    hookup: 'house-circuits',
    yourPart: 'Nothing. It takes over by itself.',
    price: cited(range(dollars(11050), dollars(14950)), 'typical', 'energysage-tx'),
    priceIncludes: 'installed',
    examples: [
      { name: 'Enphase IQ Battery 5P', capacityKwh: cited(kwh(5), 'sourced', 'enphase-5p'), continuousW: estimate(watts(3840), ['enphase-5p'], 'Rated 3.84\u00a0kVA continuous.'), note: 'Sold through installers; no list price.' },
      { name: 'Tesla Powerwall 3', capacityKwh: cited(kwh(13.5), 'sourced', 'tesla-pw3'), continuousW: sourcedW(11500, 'tesla-pw3'), note: 'Sold through installers; no list price.' },
      { name: 'FranklinWH aPower 2', capacityKwh: cited(kwh(15), 'sourced', 'franklin-apower2'), continuousW: sourcedW(10000, 'franklin-apower2'), note: 'Sold through installers; no list price.' },
    ],
  },
  {
    type: 'whole-home-battery',
    name: 'Two home batteries',
    anchor: 'setup-whole-home-battery',
    summary: 'Two wall batteries working together, so the whole house stays on, central air included, while the charge lasts.',
    energy: { kind: 'battery', usableKwh: estimate(range(kwh(27), kwh(30)), ['tesla-pw3', 'franklin-apower2'], 'Two Tesla Powerwall 3 units at 13.5\u00a0kWh each, up to two FranklinWH aPower 2 units at 15\u00a0kWh each.') },
    continuousW: estimate(watts(20000), ['franklin-apower2', 'franklin-system'], 'Two FranklinWH aPower 2 units at 10,000\u00a0watts each, the lower of the two makers. Two Tesla Powerwall 3 units give 23,000\u00a0watts.'),
    startW: estimate(watts(20000), ['tesla-pw3'], 'Tesla rates motor starting in amps rather than a surge in watts, so the guide counts only the continuous figure.'),
    motorStart: { kind: 'lra', amps: estimate(185, ['tesla-pw3-loads', 'franklin-apower2'], 'Tesla says each Powerwall 3 starts up to 185\u00a0amps and the figures add, so two start up to 370\u00a0amps. FranklinWH rates one aPower 2 at 185\u00a0amps and gives no figure for two, so the guide counts 185\u00a0amps.') },
    has240: true,
    switchover: 'automatic',
    hookup: 'house-circuits',
    yourPart: 'Nothing. It takes over by itself.',
    price: estimate(range(dollars(2 * 11050), dollars(34000)), ['energysage-tx', 'energysage-cost'], 'Twice the low end of EnergySage\'s Texas range for one battery, up to EnergySage\'s national figure of $34,000 for whole-home backup.'),
    priceIncludes: 'installed',
    examples: [
      { name: 'Tesla Powerwall 3, two units', capacityKwh: estimate(kwh(27), ['tesla-pw3'], 'Two units at 13.5\u00a0kWh each.'), continuousW: estimate(watts(23000), ['tesla-pw3'], 'Two units at 11,500\u00a0watts each.') },
      { name: 'FranklinWH aPower 2, two units', capacityKwh: estimate(kwh(30), ['franklin-apower2'], 'Two units at 15\u00a0kWh each.'), continuousW: estimate(watts(20000), ['franklin-apower2'], 'Two units at 10,000\u00a0watts each.') },
    ],
  },
  {
    type: 'three-home-batteries',
    name: 'Three home batteries',
    anchor: 'setup-three-home-batteries',
    summary: 'Three wall batteries working together. The whole house stays on, central air included, and the charge lasts about half again as long as two.',
    energy: { kind: 'battery', usableKwh: estimate(range(kwh(40.5), kwh(45)), ['tesla-pw3', 'franklin-apower2'], 'Three Tesla Powerwall 3 units at 13.5\u00a0kWh each, up to three FranklinWH aPower 2 units at 15\u00a0kWh each.') },
    continuousW: estimate(watts(30000), ['franklin-apower2', 'franklin-system'], 'Three FranklinWH aPower 2 units at 10,000\u00a0watts each, the lower of the two makers. Three Tesla Powerwall 3 units give 34,500\u00a0watts.'),
    startW: estimate(watts(30000), ['tesla-pw3'], 'Tesla rates motor starting in amps rather than a surge in watts, so the guide counts only the continuous figure.'),
    motorStart: { kind: 'lra', amps: estimate(185, ['tesla-pw3-loads', 'franklin-apower2'], 'Tesla says each Powerwall 3 starts up to 185\u00a0amps and the figures add, so three start up to 555\u00a0amps. FranklinWH rates one aPower 2 at 185\u00a0amps and gives no figure for three, so the guide counts 185\u00a0amps.') },
    has240: true,
    switchover: 'automatic',
    hookup: 'house-circuits',
    yourPart: 'Nothing. It takes over by itself.',
    price: estimate(range(dollars(3 * 11050), dollars(3 * 14950)), ['energysage-tx'], 'Three times EnergySage\'s Texas range for one installed battery, $11,050 to $14,950.'),
    priceIncludes: 'installed',
    examples: [
      { name: 'Tesla Powerwall 3, three units', capacityKwh: estimate(kwh(40.5), ['tesla-pw3'], 'Three units at 13.5\u00a0kWh each.'), continuousW: estimate(watts(34500), ['tesla-pw3'], 'Three units at 11,500\u00a0watts each.') },
      { name: 'FranklinWH aPower 2, three units', capacityKwh: estimate(kwh(45), ['franklin-apower2'], 'Three units at 15\u00a0kWh each.'), continuousW: estimate(watts(30000), ['franklin-apower2'], 'Three units at 10,000\u00a0watts each.') },
    ],
  },
  {
    type: 'standby-generator',
    name: 'Standby gas generator',
    anchor: 'setup-standby-generator',
    summary: 'A generator on a pad outside the house that runs on the natural gas line. When the power goes out it starts by itself and switches the house over in seconds.',
    energy: { kind: 'fuel', fuel: 'natural-gas' },
    continuousW: sourcedW(22500, 'generac-spec'),
    startW: estimate(watts(22500), ['generac-spec'], 'Generac gives no surge figure, and its spec sheet says no overload capability is available for this rating, so the guide counts only its continuous output.'),
    motorStart: { kind: 'unrated' },
    has240: true,
    switchover: 'automatic',
    hookup: 'house-circuits',
    yourPart: 'Nothing. It starts and takes over by itself.',
    price: estimate(range(dollars(7789 + 1509), dollars(7789 + 8799)), ['generac-7326', 'generac-7261', 'homeadvisor-generator'], 'Generac\'s $7,789 list price for its 24\u00a0kW generator with an automatic transfer switch ($6,729 for the generator alone), plus HomeAdvisor\'s national range for installing a generator, $1,509 to $8,799.'),
    priceIncludes: 'installed',
    examples: [
      { name: 'Generac 24\u00a0kW with transfer switch (7326)', continuousW: sourcedW(22500, 'generac-spec'), price: cited(dollars(7789), 'sourced', 'generac-7326'), note: 'Generator and automatic switch; installation is extra.' },
    ],
  },
];

/** @type {Catalog} */
export const CATALOG = { setups: SETUPS, appliances: APPLIANCES };
