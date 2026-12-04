# Power Bars in the Suggestion Card

Approved by David on 2026-12-03. Decision log: H-114.

## What she sees

The suggestion card in "What fits your home" shows how much power her picks draw against what the suggested setup can give. Two lines go under the setup's name, above "Runs your picks for…", each with a bar under it:

- **Running:** your picks use about 2,239 W of its 4,000 W
- **Startup load:** about 2,739 W for a second or two, of its 8,000 W

Each bar fills to her picks' share of that setup's limit.

- **Nothing fits:** the card shows the bars against the closest setup. A bar where her picks are over the limit fills completely and turns amber, and its line reads "more than its 1,800 W" in place of "of its 1,800 W".
- **No motor among her picks:** both lines still show, even though the two numbers are the same.
- **Before every question is answered:** the card keeps its prompt and shows no bars.
- **"Also worth a look":** stays one compact line, with no bars.
- **Numbers:** written the way the page already writes watts (`formatWatts`: whole watts, a no-break space before W), so they match the "Why not the others" reasons.

## Options shown

- A, the one picked: bars in the suggestion card, against the suggested setup.
- B: a panel under the tiles that updates live as she ticks, against the suggested setup. This was the agent's recommendation.
- C: a panel under the tiles with one bar for every setup.

The second label was first "Starting a motor". David found that ambiguous and picked "Startup load", with "for a second or two" in the line to say how long the burst lasts.

## How it works

- **Domain:** `assess` already compares her load with each setup's steady and startup watts. Each assessment, whether it fits or is ruled out, will also carry those two comparisons, so the card shows the same numbers the rules used.
- **Copy:** `copy.js` writes the two lines, each in a within-limit and an over-limit version.
- **Display:** the card draws the bars from the same comparisons. Each bar is hidden from screen readers, because its line already gives both numbers.
- **Colors:** the existing tokens: `--bar` on a `--no-soft` track, and `--warn` when over. Dark mode comes with them.

## Checks

- **Logic check:** fridge, internet, phones and microwave come to 700 + 29 + 10 + 1,500 = 2,239 W running, and 2,239 + (1,200 − 700) = 2,739 W at startup. Against the large battery with a transfer switch, that is 4,000 W steady and 8,000 W at startup.
- **Unit tests:** the comparisons on each assessment, and the four sentences.
- **Page-check rule:** a card that names a setup shows both bars; each bar's width matches its numbers; amber shows only when over.
- **The usual gates:** `npm run check` ALL PASS, and `npm run mutate` at 100%.
