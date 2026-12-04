# Phone and laptop charging energy (checked 2026-12-04)

For counting phone charging and a laptop by full charges a day (H-117). David picked a modern iPhone and a 16-inch MacBook Pro, and rounded the daily energy up a little because Apple's efficiency figures cover only the adapter and cable.

| Figure | Value | Source |
|---|---|---|
| iPhone 18 Pro Max battery, US eSIM-only model | 21.751 Wh (5,567 mAh), read off the battery label | iFixit teardown, September 20, 2026 |
| iPhone 18 Pro Max battery, EU model with a SIM tray | 5,391 mAh; Apple gives no Wh or voltage | Apple product information sheet A3717 |
| iPhone power adapter efficiency | 88.0% at 115 V, Apple's 20 W adapter and cable | Apple, iPhone 18 Pro and Pro Max Product Environmental Report, September 2026 |
| 16-inch MacBook Pro battery | 100 Wh, rated 99.6 Wh; the same on both current 16-inch models | Apple MacBook Pro tech specs |
| 16-inch MacBook Pro adapter | 140 W in the box for every chip | same |
| MacBook Pro adapter efficiency | 91.5% at 115 V, the 140 W adapter and MagSafe cable | Apple, MacBook Pro (M5 Pro or M5 Max) Product Environmental Report, March 2026 |
| Wired phone chargers, wall to battery | 50% average over 24 hours, including trickle charging | IEA 4E EDNA report, July 2019, from California's appliance database |

What the guide counts:

- Phone: 2 x 21.75 / 0.88 = 49.4 Wh, counted as 50 Wh a day. The 20 W adapter draws 20 / 0.88 = 22.7 W from the wall, counted as 23 W, so the charges take 50 / 23 = 2.17 hours.
- Laptop: 99.6 / 0.915 = 108.9 Wh, counted as 110 Wh a day. The 140 W adapter draws 140 / 0.915 = 153 W, so the charge takes 110 / 153 = 0.72 hours, about 43 minutes.

Notes:

- No current lab figure exists for wall-to-battery efficiency on phones or laptops. Apple publishes adapter efficiency only, which leaves out losses inside the device. The 50% figure is older and counts a day of maintenance charging, so it overstates the loss for one charge. David chose rounded figures a little above Apple's.
- Apple's fast-charge claim for the iPhone was tested with its 40 W Dynamic adapter, but its efficiency figure is for the 20 W adapter. The guide uses the 20 W adapter, the one Apple measured.
- DOE proposed rescinding the external power supply and battery charger standards on May 16, 2025. As of December 2, 2026 the eCFR still contains both.
