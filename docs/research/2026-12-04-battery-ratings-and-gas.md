# Home battery ratings and gas in long outages (checked 2026-12-04)

For H-120: the power and motor figures on the two- and three-battery cards, and the note that a long outage can cut gas.

## Home batteries

| Figure | Value | Source |
|---|---|---|
| Powerwall 3 steady output | 11.5 kW a unit | Tesla, Powerwall 3 data sheet |
| Powerwall 3 motor starting | "185 A LRA per Powerwall 3"; the design rule compares a motor's LRA with the number of units times 185 A, with the worked example "200A < 370A" for two | Tesla, Backup loads supported per Powerwall quantity |
| aPower 2 steady output | 10 kW / 11.5 kVA continuous, 15 kW peak for 10 s | FranklinWH, aPower 2 data sheet |
| aPower 2 motor starting | 185 A LRA, for one unit | same |
| aPower 2 units together | "AC-coupled stackable output power to 38.4 kW" | FranklinWH System one-pager (aGate 1.3, aPower 2) |

No FranklinWH document checked gives a motor-starting figure for more than one aPower 2: the aPower 2 data sheet, the aGate data sheet, the system one-pager, the backup expansion lug kit sheet, and the blog post on pairing two aPower 2s.

What the guide counts, at the low end of each kind:

- Steady power: two aPower 2s, 20,000 W; three, 30,000 W. Two Powerwall 3s give 23,000 W and three give 34,500 W.
- Starting: the steady figure, because Tesla rates motor starting in amps, not watts.
- Motor starting: 185 A for two and for three. Tesla's own rule gives 370 A for two and 555 A for three.

Open: the aGate's aPower port is protected at 125 A. Three aPower 2s at 10 kW and 240 V draw 125 A, inside it; at their 11.5 kVA rating they would draw 144 A. The lug kit sheet says up to three aPower units connect directly. No source checked says how the aGate limits three units, and the guide's 30,000 W stays within 125 A.

## Gas in a long outage

From FERC and NERC, The February 2021 Cold Weather Outages in Texas and the South Central United States (November 2021):

- "loss of power supply to natural gas infrastructure caused 23.5 percent of the decline in natural gas production" (the event overall).
- "Natural gas pipelines were largely unaffected by wide scale power outages." Most compressor stations run on gas, and pipelines have backup generators or batteries at major sites.
- Texas RRC rules give residences the highest priority for gas deliveries in an emergency.
- In another cold-weather event, pipelines "could again face conditions more similar to 2011, in which several LDCs curtailed gas service to retail customers."

Not used: a report that CenterPoint said its gas system had no significant damage after Hurricane Beryl. Its pages would not load as text and its after-action report would not download, so the claim is unconfirmed.
