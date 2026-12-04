<!-- design-decisions format 1 -->
# Design decisions

The home backup guide's decision log. Read it before any change to how the page looks, reads or behaves. When a task conflicts with a confirmed entry, stop and ask David which should change.

Statuses follow `designing-ui`'s decision-log format. *Confirmed*: David chose it or approved it. *Inferred*: an agent chose it and David hasn't ruled on it; it is context, it doesn't bind, and no check may be built on it. Only David confirms an entry. Sources: `docs/plans/2026-12-03-home-backup-guide-design.md` (the approved design) and the 2026-12-03 session.

## Opening picks

### H-001 A guide to the category, with dated examples
- Date: 2026-12-03
- Picked: the page explains kinds of setup and points her to one or two. Real products appear only as dated examples of each kind, never as a spec sheet.
- David's words: this should be "detached from a specific product - offering broad options, pointing in general directions".
- Status: confirmed

### H-002 One long page, configurator near the top
- Date: 2026-12-03
- Picked: one page with a table of contents, the same shape as the RAV4 page, one link to send.
- Status: confirmed

### H-003 Installers: checklist, how to search, a dated shortlist
- Date: 2026-12-03
- Picked: the shortlist names companies whose licenses and certifications were confirmed, and says it is not an endorsement.
- Status: confirmed

### H-004 The Plug-in RAV4's outlet is one of the setups
- Date: 2026-12-03
- Picked: it uses the same Toyota figures the RAV4 page cites.
- Status: confirmed

### H-005 The outage question has no "not sure" and no default
- Date: 2026-12-03
- Picked: nothing is selected at first, and the page suggests nothing until she picks one, so it never plans around a guess she didn't make. The other questions allow "not sure" and can be skipped.
- Status: confirmed
- Held by: `answers.test.js`

### H-006 Propane is a note on the generator, not its own option
- Date: 2026-12-03
- Status: confirmed

### H-007 Drawings of each setup, no product photos
- Date: 2026-12-03
- Picked: simple drawings of each kind of setup.
- Options shown for how they are drawn (2026-12-03, the standby generator card at 1400 light, 1400 dark and 390): A flat shapes drawn in code (SVG), B an illustration made by an image model, with a light and a dark version.
- Picked: B. The other five setups are edits of the approved generator picture, so the house, palette and line weight match. No text, logos or people in any picture.
- Agent's recommendation, shown after the pick: B.
- All six drawn, reviewed on 2026-12-03 beside the earlier SVG drafts at real size: kept as drawn, except that the airflow lines over the central air were too dark to see in dark mode. They were repainted in the dark palette's secondary color (see `drawings.md`).
- Status: confirmed
- Held by: `page-check.js` rule 10 and the image-size gate in `check.mjs` (H-007). How the pictures are made: `drawings.md`.

### H-102 Setup cards stack one per row
- Date: 2026-12-03
- Options shown: A cards two side by side (as built), B cards one per row, C one table with the setups across the top, D one table with a row per setup (C and D with cards on a phone).
- Picked: B. Each card keeps the same five facts in the same order, then its examples and how its numbers were worked out. Cards stop at the reading width.
- Agent's recommendation, shown after the pick: D.
- Status: confirmed
- Held by: `layout-check.js` (H-102)

### H-105 The installer checklist has real tick boxes that are saved
- Date: 2026-12-03
- Options shown: A drawn empty boxes (as built), B plain bullets, C real tick boxes.
- Picked: C, saved in the browser so ticks survive a reload. A note under the list says the ticks stay in this browser on this device. Saved data the page can't use loads as nothing ticked.
- Agent's recommendation, shown after the pick: B, because nothing on the page saved yet; saving answers that.
- Status: confirmed
- Held by: `ticked.test.js`, and the reload check in `check.mjs`

### H-101 One reading width, and text and boxes sized to it
- Date: 2026-12-03
- Options shown: A text stops at about 68 characters a line, B about 80 characters, C the full reading column (1,060 px).
- Picked: between A and B, with containers sized to the text rather than text stopping short inside a wider box. The reading width is 900 px (about 73 characters at body size). Running text, lists, the warning box, the setup cards and the Sources list all use it, and text fills whatever box holds it.
- Agent's recommendation, shown after the pick: A.
- Status: confirmed
- Held by: `layout-check.js` (H-101): no box in the page is wider than the reading width, and text inside a box or a reading column ends within 1 px of the container's right edge.

### H-103 Each section's sources are folded behind a button that opens smoothly
- Date: 2026-12-03
- Options shown: A one line at the end of the section, B a short list with one source per line, C folded "Sources for this section (8)" that opens to the line, D no line in the section and sources only at the bottom of the page.
- Picked: C, opening to B's one-per-line list, with smooth and natural motion. The panel grows and fades in over 250 ms and closes in 200 ms; with reduced motion it opens at once. Closed links leave the tab order.
- Agent's recommendation, shown after the pick: A.
- Status: confirmed
- Held by: `page-check.js` (H-103): the button's count matches its links, it starts closed and hidden, and it opens and closes on click. The motion check in `check.mjs` (H-103): the opening animates its height within 400 ms with no delay and a non-linear curve, and closing is shorter than opening.

### H-104 The result links to "More about the …"
- Date: 2026-12-03
- Options shown: A "More about the RAV4 Plug-in outlet", B "See how it compares with the other setups", C "RAV4 Plug-in outlet: facts and examples".
- Picked: A, as built.
- Agent's recommendation, shown after the pick: C.
- Status: confirmed

### H-106 The budget answers sit three across, and one per row on a phone
- Date: 2026-12-03
- Options shown (at 1400, 1100, 700 and 390): A as many as fit across (as built: 5 and 1 on a laptop, 4 and 2 on a tablet, amounts split over two lines), B three across from a tablet up and two across on a phone, C one list top to bottom at every width, D two across at every width.
- Picked: B, with C's one list on a phone. No amount splits across two lines. The switch to three across is a container query on the question at 544 px, the width three answers need side by side.
- Agent's recommendation, shown after the pick: B.
- Status: confirmed
- Held by: `layout-check.js` (H-106): six answers, one to a row under 600 px and three to a row from there up, and no answer's label on more than one line.

### H-107 A tile says how long a day the guide counts it, when that is less than all day
- Date: 2026-12-03
- Options shown (at 1400 and 390): as built, no time on the tiles; A the time only on the items not counted all day; B the time on every item, "All day" or its hours.
- Picked: A. Tiles several to a row are all the same height, so the rows stay even; tiles one to a row put the time after the name on the same line. David also set the microwave to 15 minutes a day and a few lights to 12 hours a day.
- Agent's recommendation, shown after the pick: A.
- Decided for you: on a phone the time follows the name after a 0.4 em gap in the smaller grey note type, with no punctuation between them. To change it, edit `margin-left` in the `@container (max-width:427px)` rule for `.choice .use` in `styles.css`.
- Status: confirmed
- Held by: `layout-check.js` (H-107): at least one tile shows a time and each ends "a day"; tiles several to a row differ by at most 1 px in height; tiles one to a row keep the name and time on one line. `test/daily-use.test.js` holds the wording.

### H-108 The air conditioners are "Window AC" and "Central AC"
- Date: 2026-12-03
- Options shown: as built "Window air conditioner" and "Central air conditioning"; 1 "Window A/C", "Central A/C"; 2 "Window AC", "Central AC"; 3 "Window AC", "Central air".
- Picked: 2.
- Agent's recommendation, shown after the pick: 3, to match the "central air" wording elsewhere on the page.
- Status: confirmed

### H-109 The prep question names the work, and each card says what she does in an outage
- Date: 2026-12-03
- Options shown (the question and three cards, at 1400 and 390): as built, the legend "Should it come on by itself?" and a card row "Comes on by itself" with yes or no; A the legend "How much do you want to do in an outage?" with the answers "It should just work", "I can charge and plug in", "Not sure"; B the built legend with a hint under it naming the work (charging ahead, moving it into place, plugging in, watching the charge); C both A and B, plus a "What you do" row on every card in place of "Comes on by itself".
- Picked: B, plus C's "What you do" card rows. The legend and answers stay as built.
- Agent's recommendation, shown after the pick: C, so the question itself names the work in her terms.
- Decided for you: the "What you do" text for each setup lives in the catalog as `yourPart`, in the wording the options showed. Edit it there.
- Status: confirmed
- Held by: `test/data.test.js`: every setup has its own "What you do" text; a setup she switches over by hand says to keep it charged, and an automatic one says it takes over by itself.

### H-110 Four more appliances: induction burner, electric kettle, slow cooker and furnace fan
- Date: 2026-12-03
- Asked: which appliances to add to the tiles. David picked the induction burner, the furnace fan and the electric kettle, and as a fourth the electric blanket and the slow cooker. For the furnace, the options were to rule out the plug-in setups or to show a caveat; he picked ruling them out (the agent's recommendation).
- Held back at first: the electric blanket, because its maker's manual forbids running it from a generator, power converter or inverter. H-111 settles it.
- Decided for you: the kitchen tiles follow the microwave, and the furnace fan comes last, after the space heater, so the 16 tiles filled four rows of four (H-111 adds a 17th). Their daily use: kettle 15 minutes, burner 1 hour, slow cooker 8 hours, furnace fan all day. The reason under "Why not the others" reads "It only runs things that plug in, and a furnace is wired into the house." Change the order in `APPLIANCE_IDS` (`appliances.js`), the hours in `catalog.js`, and the reason in `copy.js`.
- Status: confirmed
- Held by: `test/logic-check.test.js` (the hand-worked watts, and the furnace fan ruling out the RAV4 outlet and the portable station) and `test/recommend.test.js` (the outlets-only rule).

### H-111 The electric blanket is a tile, with its maker's warning, and it rules out the RAV4 outlet
- Date: 2026-12-03
- Asked: after research into why Sunbeam's manual says "Do not use with an extension cord. Do not use with generators, power converters or inverters." The reported trouble is the blanket's controller failing or misbehaving on cheap "modified sine" inverters; a clean sine source such as a standby generator or a home battery runs it like a wall outlet, but the maker still says no.
- Options shown: 1 drop the blanket; 2 add the tile, and every fitting setup shows a one-line note with the maker's warning; 3 as 2, and also rule out the RAV4 outlet when the blanket is picked, because that setup runs an extension cord, which the manual forbids on its own.
- Picked: 3.
- Agent's recommendation, shown after the pick: 3.
- Decided for you: the blanket sits after the space heater and before the furnace fan, so the 17 tiles leave the furnace fan alone in a fifth row at four across. It is counted at 150 watts (Mi-T-M's chart; Virginia Tech's 100 watts for a double is lower) for 10 hours a day, the manual's auto-off. The note reads "The maker of the electric blanket says not to run it on a generator or inverter. The trouble people report comes from cheap “modified sine” inverters, which make rougher power than a wall outlet." The RAV4 reason reads "It needs an extension cord, and the maker of the electric blanket says not to use one." The note shows on the suggested setup only: the "Also worth a look" line has never shown notes, and this one is the same for every setup. Change the order in `APPLIANCE_IDS` (`appliances.js`), the watts and hours in `catalog.js`, and both sentences in `copy.js`; to show notes under "Also worth a look", add `view.alsoConsider.caveats` to the `also` block in `configurator.js`.
- Status: confirmed
- Held by: `test/logic-check.test.js` (the blanket's hand-worked figures, and fridge plus blanket ruling out the RAV4 outlet while every fit carries the warning), `test/recommend.test.js` (the no-extension-cord rule and the maker-forbids-backup caveat), and `test/data.test.js` (only the RAV4 outlet reaches by extension cord).

### H-112 The middle prep answer reads "Some setting up is OK"
- Date: 2026-12-03
- Asked by David: change the answer "Plugging in is fine" under "Should it come on by itself?". He first asked for "Some setup is ok", then picked "Some setting up is OK", because "setup" elsewhere on the page names the six kinds of backup. This replaces H-109's "the answers stay as built" for that one answer.
- Status: confirmed

### H-113 The outage hint says how many days Beryl's outages lasted
- Date: 2026-12-03
- Asked: David said the Beryl line ("cut power to 252,460 Entergy Texas customers ... about 98% had it back by July 16") informed nothing, because the question asks how long. Options shown: 1 "about 1 in 5 still had no power four days later. The last 700 waited nine days."; 2 the same as two sentences starting from the July 8 date; 3 "most had power back within four days, about 1 in 5 waited longer, and about 700 waited more than a week."
- Picked: 3, with a within-a-week figure added at the end. The agent then found 3 was wrong: about 7,760 customers were still out at a week, and 700 is the count at nine days. The figure at a week is about 97% (Entergy, July 15, 6 p.m.), not 99%.
- Built: "After Hurricane Beryl in July 2024, about 4 in 5 Entergy Texas customers had power back within four days, and about 97% within a week. About 700 were still out after nine days."
- Agent's recommendation, shown after the pick: 3.
- Status: confirmed

### H-114 The suggestion card shows her picks' power against the setup's limits
- Date: 2026-12-03
- Asked: David asked for a wattage indicator in the top section, so she can tell what her picks draw. Options shown as renders: A two lines with bars in the suggestion card, against the suggested setup; B a panel under the appliance tiles, live as she picks; C a panel under the tiles with one bar for every setup.
- Picked: A. The second label was first "Starting a motor"; David found it ambiguous and picked "Startup load", with "for a second or two" in its line. When nothing fits, the card shows the bars against the closest setup, amber and full where her picks are over, and that line says "more than its" in place of "of its". Both lines always show, even when nothing she picked has a motor and the two numbers match (David changed this from hiding the startup line).
- Built: "Running: your picks use about 2,239 W of its 4,000 W" and "Startup load: about 2,739 W for a second or two, of its 8,000 W", each with a 12 px bar under it. Design and spec: `docs/plans/2026-12-03-power-bars-design.md` and `-spec.md`.
- Decided for you: the numbers are whole watts from `formatWatts`, the same as the "Why not the others" reasons (undo: round them in `runPowerText` and `startPowerText`). The bars use `--bar` on `--no-soft`, and `--warn` when over, 12 px high with round ends, under the setup's name (undo: the `.pw` rules in `styles.css`). "Also worth a look" stays one line with no bars (undo: call `powerLines` there in `configurator.js`).
- Agent's recommendation, shown after the pick: B.
- Status: confirmed

### H-115 The RAV4 outlet costs the Plug-in's price over the Hybrid
- Date: 2026-12-04
- Asked: David saw the page suggest the RAV4 outlet first even when it wasn't the cheaper choice. It was priced at $0, so it won whenever it lasted the outage, and "Maybe" counted the same as "Yes".
- Picked: price it in full as the gap between Toyota's base MSRPs for the Plug-in XSE ($47,800) and the Hybrid XSE ($41,900), $5,900, for every answer to the RAV4 question. The 2026 gap is the same. The price line: "$5,900 more for the Plug-in XSE than the Hybrid XSE." (options shown: a plain comparison, "what choosing the Plug-in adds", and this short one).
- Follows: the large battery ($3,799) now comes before the RAV4 when both last the outage, and a budget under $5,000 rules the RAV4 out.
- Agent's recommendation, shown after the pick: none recorded.
- Status: confirmed

### H-116 Run times count the part-day picks first
- Date: 2026-12-04
- Asked: David saw the portable station run the induction burner for "about 10 to 21 hours". Spreading each part-day pick's daily energy over 24 hours made any battery smaller than a day's use read in hours, even when it couldn't finish one burst.
- Picked: from the moment the power goes out, each part-day pick runs at its full running watts for its daily hours, then again at the same time each day; all-day picks keep their steady average. The run time is when the battery is empty. The chart paragraph gains "It assumes you start everything as soon as the power goes out, so the things you use only part of the day come first." (options shown: keep spreading the use over the day; count uses as a second number, which David turned down as another unit to learn; this one). Design: `docs/plans/2026-12-04-part-day-first-design.md`.
- Follows: the burner reads "less than an hour" on the portable station and "about 24 hours to 2 days" on the large battery. The fridge and blanket on the large battery read "about 19 to 28 hours" (was 21 to 31). Picks that all run all day are unchanged.
- Agent's recommendation, shown after the pick: part-day picks first, as a careful low number she can plan with.
- Status: confirmed

### H-117 Phones and laptops count full charges; heating and cooling count 10 hours a day
- Date: 2026-12-04
- Asked: David asked for phone charging as "2 full charges a day" of an iPhone 18 Pro Max, the laptop as one full charge of a 16-inch MacBook Pro, and the space heater, fan, window AC, central AC and furnace fan at 10 hours a day. Phones had been 10 W all day (240 Wh), and the laptop 250 W for 6 hours.
- Picked: the iPhone battery from iFixit's label, 21.75 Wh, attributed on the page to "a modern iPhone" (options shown: iFixit's label for the US model; Apple's 5,391 mAh for the EU model, converted). Daily energy of 50 Wh for the phone and 110 Wh for the laptop, rounded estimates a little above Apple's adapter-only efficiency (options shown: Apple's 88% and 91.5%; California's 50% average). Each charge draws its adapter's full power and runs first, like the other part-day picks (options shown: that; spread over the day). The 10 hours run at full power, as part-day picks.
- Follows: essentials draw 752 W running and about 123 W on average (were 739 and 131); the large battery runs them about 26 hours to 1½ days. Phone charging alone runs a portable station about 16 to 32 days (was 3 to 6½). With the fridge and the furnace fan, the home battery now lasts the day, so it is the second suggestion after the generator. Supersedes the furnace fan's "all day" in H-110. Research: `docs/research/2026-12-04-charging-energy.md`.
- Decided for you: the phone counts Apple's 20 W adapter, the one Apple measured, at 23 W from the wall (20 / 0.88 = 22.7), and the laptop its 140 W adapter at 153 W (140 / 0.915). The tiles read "2 full charges a day" and "1 full charge a day". The 10-hour basis lines read "through the hottest part of a (Texas) summer day" for the fan and both ACs, "through the coldest part of a winter day" for the space heater, and "through the coldest part of a day in a freeze" for the furnace fan. Change the watts, hours and wording in `catalog.js`, and the tile words in `useText` (`appliances.js`).
- Agent's recommendation, shown after the pick: none recorded.
- Status: confirmed
- Held by: `test/logic-check.test.js` (the hand-worked figures and the scenarios they change) and `test/daily-use.test.js` (the charge wording).

### H-118 The outage lengths are 1, 3 and 5 days and a week or more
- Date: 2026-12-04
- Asked: David asked for 1, 3 and 5 days and a week or more in place of "A few hours", "About a day", "Several days" and "A week or more". The question put to him: which lengths add the generator as the second suggestion.
- Picked: the page checks each setup against 24, 72, 120 and 168 hours. The generator is the second suggestion for 3 days and longer, as it was for "Several days" (options shown: 3 days and longer; 5 days and longer).
- Decided for you: the labels read "1 day", "3 days", "5 days" and "A week or more", in David's words, with a no-break space after each number. The form values are `one-day`, `three-days`, `five-days` and `week`. Change the labels in `index.html` and the hours in `OUTAGE_HOURS` (`answers.js`).
- Agent's recommendation, shown after the pick: 3 days and longer.
- Status: confirmed
- Held by: `test/answers.test.js` (the four lengths and their hours, and "a few hours" no longer parsing) and `test/recommend.test.js` (the 120-hour edge and the generator rule at 3 days, 5 days and a week).

### H-119 Three home batteries are a setup of their own
- Date: 2026-12-04
- Asked: David asked for a three-battery option in the "How long it lasts" chart. The question put to him: where three batteries go.
- Picked: a full seventh setup. "Two or more home batteries" becomes "Two home batteries", and "Three home batteries" gets its own card, chart bar, price, and place in the suggestions (options shown: a full seventh setup; a chart row only; widen the two-battery row to 27 to 45 kWh).
- Decided for you: three batteries hold 40.5 to 45 kWh (three Powerwall 3s up to three aPower 2s) and give 34,500 W, three Powerwall 3s, the same basis as the two-battery card. The motor rating stays one unit's 185 A, as on the two-battery card: Tesla says its limit is per unit, but FranklinWH states one unit's figure only. The price is three times EnergySage's Texas range for one battery, $33,150 to $44,850. The summary says the charge lasts about half again as long as two (40.5 / 27). The card's drawing is the two-battery drawing with a third battery copied onto a longer pad (`drawings.md`). Change the figures and wording in `catalog.js`, the alt text in `setup-art.js`, and the drawing in `art/setups/`.
- Agent's recommendation, shown after the pick: none recorded.
- Status: confirmed
- Held by: `test/logic-check.test.js` (the setup's figures, central air and the fridge with three batteries second at about 7 to 8 hours, and fridge, freezer and internet for a week with three batteries first at about 8½ to 9 days) and `test/data.test.js` (one setup per type, in order).
- Superseded in part: the power figures, by H-120.

### H-120 Battery figures at the low end, and a gas note for a week or more
- Date: 2026-12-04
- Asked: David asked to check the motor rating and the power figure on the battery cards, and to add a note that an outage of a week or more would likely affect gas delivery too. The research is in `docs/research/2026-12-04-battery-ratings-and-gas.md`.
- Picked, power: FranklinWH's figures, the low end of the kind, 20,000 W for two batteries and 30,000 W for three (options shown: FranklinWH 20 kW and 30 kW; keep Tesla's 23 kW and 34.5 kW).
- Picked, motor rating: keep 185 A and note the difference between makers (options shown: keep 185 A; Tesla's 370 A and 555 A). The card's "How these numbers were worked out" says Tesla's figures add up and FranklinWH gives one unit's only, and the central air paragraph in "Things to know first" says the same.
- Picked, gas note: under the generator in the suggestion card, only when she picks "A week or more" (options shown: the suggestion, a week only; the generator card always; both). The sources support "can" rather than "likely", so the note reads: "A long outage can cut gas too. In the February 2021 Texas freeze, power cuts at gas wells and plants caused about a quarter of the drop in gas production. Homes get gas first, but in a 2011 freeze some gas companies had to cut gas to homes."
- Decided for you: the batteries' startup figure stays equal to the steady one (20,000 W and 30,000 W), as before, rather than FranklinWH's 15 kW peak per unit. The gas note shows when the generator is the suggestion, not when it is under "Also worth a look", which stays one compact line (H-114). The FERC and NERC report is cited by the outage question's hint, since the suggestion card has no source list of its own. To undo any of these, change `catalog.js`, the `gas-may-stop` caveat in `recommend.js`, or the hint's `data-cite` in `index.html`.
- Agent's recommendation, shown after the pick: FranklinWH's figures for power, and 185 A for the motor rating.
- Status: confirmed
- Held by: `test/logic-check.test.js` (the two- and three-battery figures, and the gas note on the generator for central air and the fridge over a week) and `test/recommend.test.js` (the note for a week or more only, and never on a battery).

### H-121 The RAV4 counts a full tank of gas as well as its charge
- Date: 2026-12-04
- Asked: David asked to add the run time the RAV4's gas engine gives by recharging the battery, taken from the RAV4 trim guide, which already models it. The research is in `docs/research/2026-12-04-rav4-tank.md`.
- Picked, basis: Toyota Japan's rating for the same-generation RAV4 PHEV, about 6.5 days from a full charge and a full tank at 400 W (options shown: Toyota Japan's figure; words only, no number).
- Picked, counting: the RAV4 lasts the outage if its charge plus one full tank does (options shown: count charge plus one tank; show it but decide on the battery alone).
- Picked, battery: keep 13.5 kWh usable (options shown: keep 13.5 kWh; Toyota Japan's figures throughout, about 9.6 kWh for the battery). These three were asked with the tank worked out as about 53 kWh (6.5 days less 1 day at 400 W). David then pointed to the RAV4 trim guide's model, which the chart question below set out.
- Picked, chart: one bar that runs to the full-tank time, dark for the charge and hatched for what the tank adds, with a sentence in the note under the chart (options shown: one bar, tank part hatched; the bar is the charge only; two rows). The question stated the RAV4 guide's model: the car's own 160 W, which cuts the charge-only time too, and about 74 kWh from a full tank.
- Decided for you: the guide adopts the RAV4 trim guide's model, in which the car draws about 160 W itself while on, a full tank adds 73.92 kWh at the outlet, and the 160 W counts in the charge-only time too. That cuts the charge-only time for the fridge, internet and phones from about 4½ days to about 1½. The "car has to be switched on" note now says the engine recharges the battery, so keep the car outdoors. "What you do" now says to keep the tank full and park outdoors. The card's stored energy line adds "plus about 74 kWh from a full tank of gas". To undo any of these, change the RAV4's `energy` and `yourPart` in `catalog.js`, the `car-must-be-on` text in `copy.js`, or `energyText` in `setup-cards.js`.
- Agent's recommendation, shown after the pick: Toyota Japan's figure, charge plus one tank, keep 13.5 kWh, and one hatched bar.
- Status: confirmed
- Held by: `test/recommend.test.js` (charge then tank with the car's own draw, its draw added to a burst, and lasting the outage on charge plus tank), `test/logic-check.test.js` (the RAV4's figures, essentials for a day at about 1½ and 12½ days, and essentials for a week with the RAV4 first), `test/view.test.js` (the run-time sentence and the caveat) and page-check rule 12.

### H-122 Text names chart marks by shape, not by shade
- Date: 2026-12-04
- Asked: David saw that the note under the "How long it lasts" chart was wrong in dark mode. It said "the dark line", "the darker part" and "the lighter part", but dark mode swaps them: the outage line is near-white, the smaller size is the light blue, and the larger size is the dark navy.
- Decided for you: the note now reads "The upright line marks the outage you picked. ... The solid part of each bar is the smaller size of that kind; the faint part reaches the larger size." The line stands taller than the bars in both schemes, and the smaller size is the strong color against the track in both. To undo, change the note in `runtime-chart.js` (other wordings that hold in both: "tall line", "bold part" and "pale part").
- Status: confirmed
- Held by: page-check rule 13, which fails on any page text that names a part, line, bar, area or stripe by a light or dark shade.

### H-123 The RAV4 outlet comes after the large battery with a transfer switch
- Date: 2026-12-04
- Asked: David asked to move the RAV4 Plug-in outlet below the large battery with a transfer switch in "Your options compared".
- Picked: move it in the page's one setup order, so the option cards, the chart rows and "Why not the others" all match (options shown: move it everywhere; only the option cards). The order now runs portable power station, large battery with a transfer switch, RAV4 Plug-in outlet, home battery, two and three home batteries, standby gas generator: cheapest first, with the generator last.
- Agent's recommendation, shown after the pick: move it everywhere.
- Status: confirmed
- Held by: `test/data.test.js` (the order of `SETUP_TYPES`, and the catalog in that order).

### H-124 The ways to connect read as alternatives, not steps
- Date: 2026-12-04
- Asked: David found the 1 to 4 numbering in "How it connects to your house" confusing, because it read as steps rather than alternatives. He also found "A maker's backup panel" odd and asked for other names.
- Picked, layout: headings only, with no marker before each way (options shown: headings only; four boxes like the option cards; bullet points).
- Picked, name: "An automatic switch for chosen circuits", which pairs with "A manual transfer switch" and "A whole-house automatic switch" (options shown: an automatic switch for chosen circuits; a smart backup panel; a battery brand's switch panel). The paragraph says "Some battery brands sell", not "makers".
- Decided for you: the intro now reads "There are four ways to connect backup power. The simplest runs only what you plug in; the most complete runs the whole house. Running more of the house usually costs more." It no longer says "each step up", and "usually" covers EcoFlow's $1,499 panel costing less than a manual switch at the top of its range. To undo, change the paragraph in `index.html`.
- Not done: David also picked a version with one "Cost:" line per way and plainer timings, then said he had meant the list numbering, not the figures. The figures are unchanged.
- Agent's recommendation, shown after the pick: four boxes for the layout, and "An automatic switch for chosen circuits" for the name.
- Status: confirmed
- Held by: page-check rule 14.

### H-125 The run-time line says how much a full charge holds
- Date: 2026-12-04
- Asked: David asked to show kWh in the suggestion card's line, "Runs your picks for about 13 to 24 hours on a full charge."
- Picked: the battery's size only, added to the sentence: "Runs your picks for about 13 to 24 hours on a full charge of 3.3 to 4.8 kWh." For the RAV4: "... on a full charge of 13.5 kWh, and about 12½ days with a full tank of gas (about 74 kWh more)." (options shown: the battery size only; her picks' daily use and the battery; a separate "Energy:" line under the power lines). It shows under "Also worth a look" too, since both use the same sentence.
- Decided for you: each run time carries the energy it was worked from (`kwh`, and `tankKwh` for the RAV4), so the sentence uses the same figures as the calculation. To undo, change `runtimeText` in `copy.js`.
- Agent's recommendation, shown after the pick: her picks' daily use and the battery.
- Status: confirmed
- Held by: `test/view.test.js` (the battery and RAV4 sentences) and `test/recommend.test.js` (`runtimeFor` carries the energy).

### H-126 The generator is Generac's current model, and its cost counts the switch
- Date: 2026-12-04
- Asked: David asked to tidy the whole-house switch paragraph, which said a home battery or generator "comes with one" and then quoted HomeAdvisor's $2,000 to $30,000 for switches. He then asked whether the Guardian 7209 the guide used is still sold.
- Picked, cost: count the switch. The setup is priced from Generac's $7,789 list price for its 24 kW generator with an automatic transfer switch (7326), plus HomeAdvisor's $1,509 to $8,799 to install: $9,298 to $16,588 (options shown: count the switch; keep the generator-only price and add a note that the switch is extra).
- Picked, model: switch to Generac's current line. Generac's main listing no longer shows the 7209, and retailers list it as replaced by the 7261. The guide now uses the 7326 (7261 plus switch) and the 22 to 28 kW spec sheet: 22,500 W on natural gas (was 21,000 W), 24,000 W on propane, a 10 second default wait before starting (was 5), 291 and 197 cubic feet of gas an hour at full and half load (was 306 and 203), and a 5 minute run every week (was every other week). Options shown: switch to the current model; keep the 7209 and call it the older model.
- Decided for you: the paragraph now reads that a whole-house battery or generator "needs one", says Tesla installs the switch with every Powerwall 3 set up for backup, gives Generac's $6,729 alone and $7,789 with the switch, and drops HomeAdvisor's $2,000 to $30,000 range. The price table row shows the generator with its switch. The examples heading reads "as listed in December 2026" instead of "on 3 December", since the generator's prices were checked on 4 December. To undo, edit `index.html`, `catalog.js` and `setup-cards.js`.
- Agent's recommendation, shown after the pick: count the switch; switch to the current model.
- Status: confirmed
- Held by: `test/logic-check.test.js` (the two H-126 tests).

## Queue

Taste calls to show David as rendered options, with the agent's recommendation recorded and shown after he picks:

Nothing waiting.
