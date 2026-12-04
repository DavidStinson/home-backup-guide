// The page's entry point: fills in everything built from the data, wires the configurator to the run
// time chart, and lists the sources the page cites.
import { CATALOG } from '../domain/catalog.js';
import { SOURCES } from '../domain/sources.js';
import { citationsIn } from '../domain/facts.js';
import { mountConfigurator } from './configurator.js';
import { renderRuntimeChart } from './runtime-chart.js';
import { renderSetupCards } from './setup-cards.js';
import { sectionSources } from './section-sources.js';
import { renderApplianceNotes } from './appliance-notes.js';
import { renderSources } from './footer.js';
import { mountChecklist, browserStorage } from './checklist.js';

/** An element the page can't work without. Its absence is a defect in index.html, so it throws. @param {string} id */
function element(id) {
  const el = document.getElementById(id);
  if (!(el instanceof HTMLElement)) throw new Error(`index.html has no element #${id}`);
  return el;
}

/** @param {string} id */
function formElement(id) {
  const el = document.getElementById(id);
  if (!(el instanceof HTMLFormElement)) throw new Error(`index.html has no form #${id}`);
  return el;
}

/** The source ids an element names in its data-cite attribute. @param {Element} el */
const citesOf = el => (el.getAttribute('data-cite') ?? '').split(' ').filter(id => id !== '');

// Each prose section ends with a button that opens the sources it cites.
for (const section of document.querySelectorAll('main section')) {
  const ids = [...section.querySelectorAll('[data-cite]')].flatMap(citesOf);
  if (ids.length > 0) section.append(sectionSources(section.id, ids, SOURCES));
}

renderSetupCards(element('setupList'), CATALOG.setups, SOURCES);
renderApplianceNotes(element('applianceNotes'), CATALOG, SOURCES);
mountChecklist(element('installerChecklist'), browserStorage());

const runtime = element('runtime');
mountConfigurator({
  form: formElement('fitForm'),
  result: element('fit'),
  status: element('fitResult'),
  appliances: element('applianceChoices'),
  budgets: element('budgetChoices'),
  catalog: CATALOG,
  onChange: parsed => renderRuntimeChart(runtime, parsed, CATALOG),
});

const pageCites = [...document.querySelectorAll('[data-cite]')].flatMap(citesOf);
renderSources(element('sourceList'), SOURCES, [...citationsIn(CATALOG), ...pageCites]);
