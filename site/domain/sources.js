// Every source the guide cites. A Cited value can only name a key of SOURCES, so a citation with no
// source fails the type check. Add a source here before citing it, with the month it was checked.
// The research behind each one is in docs/research/.

/** @typedef {import('./facts.js').Source} Source */

export const SOURCES = /** @satisfies {Record<string, Source>} */ ({
  // Appliance wattages
  honda: { publisher: 'Honda Power Equipment', title: 'What Wattage Generator Do I Need?', url: 'https://powerequipment.honda.com/generators/generator-wattage-estimation-guide', checked: '2026-12' },
  'dr-worksheet': { publisher: 'DR Power (hosted by Generac)', title: 'Generator Wattage Worksheet', url: 'https://dam.generac.com/ImConvServlet/imconv/b807fd2cc096c5464d1d28bc6f16d391f505a6b5/original', checked: '2026-12' },
  'ifixit-iphone18': { publisher: 'iFixit', title: 'Inside the Tiny, Unfixable Eye: iPhone 18 Pro and Pro Max Teardown', url: 'https://www.ifixit.com/News/119329/inside-the-tiny-unfixable-eye-iphone-18-pro-and-pro-max-teardown', checked: '2026-12' },
  'apple-iphone18pro-per': { publisher: 'Apple', title: 'iPhone 18 Pro and iPhone 18 Pro Max Product Environmental Report', url: 'https://www.apple.com/environment/pdf/products/iphone/iPhone_18_Pro_and_iPhone_18_Pro_Max_PER_Sept2026.pdf', checked: '2026-12' },
  'apple-mbp16-specs': { publisher: 'Apple', title: 'MacBook Pro tech specs', url: 'https://www.apple.com/macbook-pro/specs/', checked: '2026-12' },
  'apple-mbp16-per': { publisher: 'Apple', title: 'MacBook Pro (M5 Pro or M5 Max) Product Environmental Report', url: 'https://www.apple.com/environment/pdf/products/notebooks/MacBook_Pro_M5_Pro_or_M5_Max_PER_Mar2026.pdf', checked: '2026-12' },
  champion: { publisher: 'Champion Power Equipment', title: 'Choosing a Generator', url: 'https://www.championpowerequipment.com/wp-content/uploads/2021/03/Generators-WattageChartFlyer-web.pdf', checked: '2026-12' },
  'energystar-fridges': { publisher: 'ENERGY STAR', title: 'Certified residential refrigerators', url: 'https://data.energystar.gov/Active-Specifications/ENERGY-STAR-Certified-Residential-Refrigerators/p5st-her9', checked: '2026-12' },
  'eia-recs': { publisher: 'U.S. Energy Information Administration', title: 'Household electricity use by appliance, 2020 (table CE5.3b)', url: 'https://www.eia.gov/consumption/residential/data/2020/c&e/pdf/ce5.3b.pdf', checked: '2026-12' },
  'xfinity-energy': { publisher: 'Xfinity', title: 'Internet equipment energy usage', url: 'https://www.xfinity.com/support/articles/internet-equipment-energy-usage', checked: '2026-12' },
  'hb-kettle': { publisher: 'Hamilton Beach', title: '1.7 Liter Electric Kettle (41038)', url: 'https://hamiltonbeach.com/17-liter-electric-kettle-41038', checked: '2026-12' },
  'hb-induction': { publisher: 'Hamilton Beach', title: 'Portable Induction Cooker (34104)', url: 'https://hamiltonbeach.com/single-induction-cooktop-34104', checked: '2026-12' },
  'dte-generlink': { publisher: 'DTE Energy (GenerLink)', title: 'Appliance Usage Guide', url: 'https://www.dteenergy.com/content/dam/dteenergy/deg/website/residential/service-and-price/protection/Appliance-Usage-Guide-GenerLink-Worksheet.pdf', checked: '2026-12' },
  'generac-homelink': { publisher: 'Generac', title: 'HomeLink manual transfer switches', url: 'https://www.generac.com/portable-power-solutions/homelink/', checked: '2026-12' },
  'mitm-generator': { publisher: 'Mi-T-M', title: 'Finding the Right Generator', url: 'https://www.mitm.com/pdf/Finding-the-Right-Generator.pdf', checked: '2026-12' },
  'vt-appliance-energy': { publisher: 'Virginia Cooperative Extension', title: 'Estimating Appliance and Home Electronic Energy Use (2901-9014)', url: 'https://www.pubs.ext.vt.edu/2901/2901-9014/2901-9014.html', checked: '2026-12' },
  'sunbeam-bedding': { publisher: 'Sunbeam', title: 'Heated mattress pads and blankets user manual', url: 'https://www.sunbeam.ca/on/demandware.static/-/Sites-sunbeam-ca-Library/default/dwbe5fa15c/documents/instruction-manuals/Sunbeam-Heated-Mattress-Pads-EXTENDED-User-Manual.pdf', checked: '2026-12' },
  'rvelectricity-blanket': { publisher: 'RVelectricity', title: 'Powering your electric blanket from an inverter', url: 'https://rvelectricity.substack.com/p/powering-your-electric-blanket-from', checked: '2026-12' },
  'goodman-glxs3b': { publisher: 'Goodman', title: 'GLXS3B air conditioner spec sheet', url: 'https://cdn.shopify.com/s/files/1/0748/4745/3475/files/Goodman-GLXS3B-specsheet_fc59d0b3-c33b-4712-828e-42b0b39d4e89.pdf', checked: '2026-12' },

  // The car
  'toyota-rav4': { publisher: 'Toyota', title: '2027 RAV4 features and specifications', url: 'https://www.toyota.com/rav4/features/', checked: '2026-11' },
  'toyota-jp-rav4-phev': { publisher: 'Toyota (Japan)', title: 'RAV4 PHEV, in Japanese', url: 'https://toyota.jp/rav4/phev/', checked: '2026-12' },
  'toyota-rav4-phev': { publisher: 'Toyota', title: '2027 RAV4 Plug-in Hybrid features and specifications', url: 'https://www.toyota.com/rav4pluginhybrid/features/', checked: '2026-12' },

  // Portable power stations
  'ecoflow-delta3plus': { publisher: 'EcoFlow', title: 'DELTA 3 Plus Portable Power Station', url: 'https://us.ecoflow.com/products/delta-3-plus-portable-power-station', checked: '2026-12' },
  'anker-c2000': { publisher: 'Anker SOLIX', title: 'C2000 Gen 2 Portable Power Station', url: 'https://www.ankersolix.com/products/c2000-gen2', checked: '2026-12' },
  'jackery-2000v2': { publisher: 'Jackery', title: 'Explorer 2000 v2 Portable Power Station', url: 'https://www.jackery.com/products/jackery-explorer-2000-v2-portable-power-station', checked: '2026-12' },
  'ecoflow-deltapro3': { publisher: 'EcoFlow', title: 'DELTA Pro 3', url: 'https://us.ecoflow.com/products/delta-pro-3-portable-power-station', checked: '2026-12' },
  'ecoflow-deltaproultra': { publisher: 'EcoFlow', title: 'DELTA Pro Ultra', url: 'https://us.ecoflow.com/products/delta-pro-ultra', checked: '2026-12' },
  'anker-f3800plus': { publisher: 'Anker SOLIX', title: 'F3800 Plus Portable Power Station', url: 'https://www.ankersolix.com/products/f3800-plus', checked: '2026-12' },
  'ecoflow-shp2': { publisher: 'EcoFlow', title: 'Smart Home Panel 2', url: 'https://us.ecoflow.com/products/smart-home-panel-2', checked: '2026-12' },

  // Home batteries
  'enphase-5p': { publisher: 'Enphase', title: 'IQ Battery 5P data sheet (DSH-00010-10.0)', url: 'https://www.goodenergy.co.uk/wp-content/uploads/2025/04/Enphase-IQ-battery-datasheet.pdf', checked: '2026-12' },
  'franklin-apower2': { publisher: 'FranklinWH', title: 'aPower 2 data sheet', url: 'https://www.franklinwh.com/document/download/apower-2-datasheet', checked: '2026-12' },
  'franklin-system': { publisher: 'FranklinWH', title: 'FranklinWH System one-pager (aGate 1.3, aPower 2)', url: 'https://www.franklinwh.com/document/download/franklinwh-system-one-pager--agate-1_3--apower-2', checked: '2026-12' },
  'tesla-pw3-design': { publisher: 'Tesla', title: 'Powerwall 3 Owner\'s Manual: System Design', url: 'https://service.tesla.com/docs/Public/Energy/Powerwall/Powerwall-3-Owners-Manual-NA-EN/GUID-49E1A269-2EBC-4C2C-8AA1-44A08704065C.html', checked: '2026-12' },
  'tesla-pw3': { publisher: 'Tesla', title: 'Powerwall 3 data sheet', url: 'https://digitalassets.tesla.com/tesla-contents/image/upload/powerwall-3-datasheet-na-en.pdf', checked: '2026-12' },
  'tesla-pw3-loads': { publisher: 'Tesla', title: 'Backup loads supported per Powerwall quantity', url: 'https://energylibrary.tesla.com/docs/Public/EnergyStorage/Powerwall/3/SystemDesign/en-us/GUID-981C7C77-F13D-4ECC-9A25-A8211957A4B9.html', checked: '2026-12' },

  // Generators
  'generac-spec': { publisher: 'Generac', title: '22 to 28\u00a0kW Air-Cooled Standby Generator spec sheet', url: 'https://manfilemode-generacsoa.generac.com/api/manualfiles/G0073270/A0005151077/0', checked: '2026-12' },
  'generac-7326': { publisher: 'Generac', title: 'Standby Generator, 24\u00a0kW with Transfer Switch (7326)', url: 'https://www.generac.com/residential-products/standby-generators/gaseous/standby-generator-24kw-7326/', checked: '2026-12' },
  'generac-7261': { publisher: 'Generac', title: 'Standby Generator, 24\u00a0kW (7261)', url: 'https://www.generac.com/residential-products/standby-generators/gaseous/standby-generator-24kw-72610/', checked: '2026-12' },

  // Costs
  'energysage-tx': { publisher: 'EnergySage', title: 'Storage cost in Texas', url: 'https://www.energysage.com/local-data/energy-storage-cost/tx/', checked: '2026-12' },
  'energysage-cost': { publisher: 'EnergySage', title: 'Solar battery cost: are they worth it in 2026?', url: 'https://www.energysage.com/energy-storage/how-much-do-batteries-cost/', checked: '2026-12' },
  'homeadvisor-generator': { publisher: 'HomeAdvisor', title: 'How much does whole-house generator installation cost?', url: 'https://www.homeadvisor.com/cost/electrical/install-a-generator/', checked: '2026-12' },

  // Starting motors
  'microair-easystart': { publisher: 'Micro-Air', title: 'EasyStart Flex product overview', url: 'https://s3.amazonaws.com/s3.supplyhouse.com/product_files/Micro-Aire-ASY-398-X1S-BL-Product-Overview.pdf', checked: '2026-12' },

  // Outages here
  'entergy-beryl': { publisher: 'Entergy', title: 'Entergy Texas storm update, July 12, 2024', url: 'https://www.entergy.com/stormcenter/entergy-texas-storm-update-7-12-24-6-30-p-m', checked: '2026-12' },
  'entergy-beryl-week': { publisher: 'Entergy', title: 'Entergy Texas storm update, July 15, 2024', url: 'https://www.entergy.com/stormcenter/entergy-texas-storm-update-7-15-24-6-p-m', checked: '2026-12' },
  'communityimpact-beryl': { publisher: 'Community Impact', title: 'CenterPoint, Entergy restore power to 98% of affected customers 9\u00a0days after Hurricane Beryl', url: 'https://communityimpact.com/houston/bay-area/weather/2024/07/16/centerpoint-entergy-restore-power-to-98-of-affected-customers-9-days-after-hurricane-beryl/', checked: '2026-12' },
  'ferc-nerc-uri-report': { publisher: 'FERC and NERC', title: 'The February 2021 Cold Weather Outages in Texas and the South Central United States', url: 'https://nerc.com/pa/rrm/ea/Documents/February_2021_Cold_Weather_Report.pdf', checked: '2026-12' },
  'ferc-uri': { publisher: 'FERC', title: 'Final report on February 2021 freeze', url: 'https://www.ferc.gov/news-events/news/final-report-february-2021-freeze-underscores-winterization-recommendations', checked: '2026-12' },

  // Connecting and safety
  'cpsc-generators': { publisher: 'CPSC', title: 'Safety alert: portable generator hazards', url: 'https://www.cpsc.gov/s3fs-public/5123_SafetyAlert_PortableGenerators_102021.pdf', checked: '2026-12' },
  'cpsc-male-cords': { publisher: 'CPSC', title: 'CPSC warns consumers to stop using male-to-male extension cords', url: 'https://www.cpsc.gov/Newsroom/News-Releases/2026/CPSC-Warns-Consumers-to-Stop-Using-Male-to-Male-Extension-Cords-Secures-Delisting-Commitments-from-e-Commerce-Platforms', checked: '2026-12' },
  'cpsc-winter-2024': { publisher: 'CPSC', title: 'CPSC warns consumers to be cautious when using generators, furnaces and space heaters', url: 'https://www.cpsc.gov/Newsroom/News-Releases/2024/Stay-Safe-While-Staying-Warm-This-Winter-CPSC-Warns-Consumers-to-be-Cautious-When-Using-Generators-Furnaces-and-Space-Heaters', checked: '2026-12' },
  'cpsc-fpe': { publisher: 'CPSC', title: 'Commission closes investigation of FPE circuit breakers', url: 'https://www.cpsc.gov/Newsroom/News-Releases/1983/Commission-Closes-Investigation-Of-FPE-Circuit-Breakers-And-Provides-Safety-Information-For-Consumers', checked: '2026-12' },
  'pnnl-pv-outage': { publisher: 'Pacific Northwest National Laboratory', title: 'PV battery storage for power outages', url: 'https://basc.pnnl.gov/information/pv-battery-storage-power-outages', checked: '2026-12' },
  'ul-r328': { publisher: 'UL', title: '2021 residential ESS requirements: IRC R328 and NFPA 855 chapter 15', url: 'https://code-authorities.ul.com/wp-content/uploads/sites/46/2021/08/ESS-Separation-Max-Quantities-2021-Residential-Requirements-002_TLrev_08272021-002.pdf', checked: '2026-12' },
  'iaei-ess': { publisher: 'IAEI Magazine', title: 'Energy storage systems installed at dwellings', url: 'https://iaeimagazine.org/issue/winter-2024-issue/energy-storage-systems-ess-installed-at-dwellings/', checked: '2026-12' },
  'tesla-pw3-manual': { publisher: 'Tesla', title: 'Powerwall 3 owner\'s manual: care and maintenance', url: 'https://service.tesla.com/docs/Public/Energy/Powerwall/Powerwall-3-Owners-Manual-NA-EN/GUID-4FB9DC70-1855-4E65-B977-9C583ECC8236.html', checked: '2026-12' },
  'sandia-degradation': { publisher: 'Sandia National Laboratories', title: 'Degradation of commercial lithium-ion cells as a function of chemistry and cycling conditions', url: 'https://www.osti.gov/pages/servlets/purl/1650174', checked: '2026-12' },
  'ornl-overcharge': { publisher: 'Journal of Energy Chemistry (listed by Oak Ridge National Laboratory)', title: 'Overcharge-to-thermal-runaway behavior of commercial lithium-ion cells', url: 'https://www.ornl.gov/publication/overcharge-thermal-runaway-behavior-and-safety-assessment-commercial-lithium-ion-cells', checked: '2026-12' },

  // Rules
  'city-permits': { publisher: 'City of Montgomery', title: 'FAQs: permits and inspections', url: 'https://www.montgomerytexas.gov/m/faq?cat=19', checked: '2026-12' },
  'tx-occ-1305': { publisher: 'Texas Legislature', title: 'Occupations Code chapter 1305: electricians', url: 'https://statutes.capitol.texas.gov/Docs/OC/htm/OC.1305.htm', checked: '2026-12' },

  // Money
  'irs-25d': { publisher: 'IRS', title: 'FAQs for modification of sections 25C, 25D and others under Public Law 119-21', url: 'https://www.irs.gov/newsroom/faqs-for-modification-of-sections-25c-25d-25e-30c-30d-45l-45w-and-179d-under-public-law-119-21-139-stat-72-july-4-2025-commonly-known-as-the-one-big-beautiful-bill-act-obbb', checked: '2026-12' },
  'city-entergy': { publisher: 'City of Montgomery', title: 'Ordinance granting Entergy Texas a franchise (council packet)', url: 'https://mccmeetingspublic.blob.core.usgovcloudapi.net/mntgmrytx-meet-a018592d2b4046ada5c1d86fee94ff64/ITEM-Attachment-001-42d30d64afe841f586cdcfb39cfd35e1.pdf', checked: '2026-12' },
  'entergy-battery': { publisher: 'Entergy Texas', title: 'Battery Storage Solutions program FAQ', url: 'https://greatergrid.com/enroll/programs/batteries/entergytxbattery/faq', checked: '2026-12' },
  'ftc-solar': { publisher: 'FTC', title: 'Solar power for your home', url: 'https://consumer.ftc.gov/articles/solar-power-your-home', checked: '2026-12' },
  'sunpower-warranty': { publisher: 'SunPower', title: 'Acquisition announcement', url: 'https://us.sunpower.com/acquisition-announcement', checked: '2026-12' },
  'pvtech-sunnova': { publisher: 'PV Tech', title: 'US bankruptcy court approves Sunnova asset sale', url: 'https://www.pv-tech.org/us-bankruptcy-court-approves-sunnova-asset-sale/', checked: '2026-12' },

  // Installers
  'tdlr-solar': { publisher: 'TDLR', title: 'Solar panel consumer protection (CP Form-203)', url: 'https://www.tdlr.texas.gov/media/pdf/consumer-protection-solar-panel-2025.pdf', checked: '2026-12' },
  'tdlr-search': { publisher: 'TDLR', title: 'License search', url: 'https://www.tdlr.texas.gov/LicenseSearch/', checked: '2026-12' },
  'generac-dealers': { publisher: 'Generac', title: 'Home standby dealer locator', url: 'https://www.generac.com/home-standby-generators/home-dealer-locator/', checked: '2026-12' },
  'tesla-installers': { publisher: 'Tesla', title: 'Powerwall certified installers', url: 'https://www.tesla.com/support/certified-installers?productType=powerwall', checked: '2026-12' },
  'enphase-installers': { publisher: 'Enphase', title: 'Installer locator', url: 'https://enphase.com/installer-locator', checked: '2026-12' },
  'kohler-dealers': { publisher: 'Kohler (Rehlko)', title: 'Find a home generator dealer', url: 'https://www.kohlerhomeenergy.rehlko.com/find-a-dealer', checked: '2026-12' },
  'tx-ag-solar': { publisher: 'Texas Attorney General', title: 'Initiative to combat fraud by companies selling solar panel systems', url: 'https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-launches-major-initiative-combat-widespread-fraud-companies-selling', checked: '2026-12' },
});

/** @typedef {keyof typeof SOURCES} SourceId */
