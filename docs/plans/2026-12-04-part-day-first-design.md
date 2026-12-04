# Run Times With Part-Day Picks First

Approved by David on 2026-12-04. Decision log: H-116.

## The problem

The page spread each part-day pick's daily energy evenly over 24 hours. The induction burner (1,800 W for 1 hour a day) counted as a steady 75 W. That works when a battery lasts several days, because the bursts even out. It fails when a battery holds less than one day's use: the result is always some part of 24 hours, so it reads as hours even when the battery can't finish one burst. The portable station read "about 10 to 21 hours" for the burner, though it runs the burner for 27 to 55 minutes.

## What she sees

The sentence stays "Runs your picks for … on a full charge.", with times that assume she starts everything as soon as the power goes out:

- Burner on the portable station: "less than an hour" (the page's existing wording for anything under an hour, rounded down).
- Burner on the large battery: "about 24 hours to 2 days" (it was "1½ to 2½ days").
- Picks that all run all day (fridge, freezer, internet, phones as counted today, furnace fan): unchanged.

The paragraph above the "How long it lasts" chart gains one sentence: "It assumes you start everything as soon as the power goes out, so the things you use only part of the day come first."

## How it works

- From the moment the power goes out, each part-day pick runs at its full running watts for its daily hours, then stops until the same time the next day.
- All-day picks draw their steady average the whole time.
- The run time is the last moment every pick still has power: the time the battery runs out, or, if it empties exactly as a day's bursts end, the start of the next day's bursts.
- Whether a battery lasts her outage is decided as before, from the larger battery's run time, so some setups with part-day picks now fall short of the outage.
- The run-time chart uses the same calculation. Its heading ("about … W averaged over a day") stays, since it describes energy.

## Checks

- Unit tests: picks all day match today's numbers; a battery that runs out during the first burst, after the first day's bursts, and during a later day's burst; a battery that empties exactly as a day's bursts end. A property: the time is never longer than spreading the use evenly would give.
- Logic check: the burner on the portable station and the large battery, and the blanket scenario's run times, worked out by hand.
- Gates: `npm run check` ALL PASS, `npm run mutate` at 100%, screenshots at real size.
