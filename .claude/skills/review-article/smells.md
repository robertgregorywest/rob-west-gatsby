# Writing smells

Smells are heuristics, so call each one a *possible* smell and judge it against the article. Each entry reads *what it is* → *direction of a fix*, followed by the case from Rob's own drafts that earned it a place here. Rob's documented voice and article rules override anything below.

## Argument

- **Sprawl**: more topics than the thesis needs. Some sections could be articles of their own. → Keep what carries the thesis and name the rest for `writing/ideas.md`. *The original specs piece covered product learning, spec tools, maintainability research and design feedback.*
- **Reference run**: names, books, frameworks or quotations introduced in quick succession, with little of Rob's reasoning between them, so the piece reads like a literature review. → Keep the one source that lets Rob make a move he couldn't otherwise make, and stay with it long enough to show what it changes. *Repeatedly flagged across the series.*
- **Stray example**: the worked example illustrates a neighbouring problem, not the thesis's. → Say which problem it does illustrate. *An opening about a change to fourteen files suggested code quality when the article was about lost design learning.*
- **Hindsight trap**: once revealed, the example's solution looks obvious and the text doesn't own that, so the reader concludes the author just didn't think hard enough. → Let the reader feel the difficulty before the reveal, and acknowledge the hindsight. *The workout-label example before its 17 December revision.*
- **Self-defeating remedy**: a proposed remedy quietly brings back the condition the article says is missing. → Test each remedy against the article's own premise. *"How would the agent be suggesting to me?" The engineer had already gone away.*
- **Unsupported step**: a link in the argument is asserted without a mechanism, so nothing says what would have to be happening underneath for it to be true. → Supply the mechanism or soften the claim.
- **Missing objection**: the strongest objection is absent, or a weaker one stands in for it. → Name the strongest one and meet it.
- **Overloaded example**: the example is asked to prove more than it can, such as "this couldn't have been foreseen" when it only shows that it wasn't. → Claim what the example shows.
- **Flabby opening**: the opening drifts before reaching the trigger or the central claim, or opens on material the rest doesn't use. → Start where the argument starts.
- **Recap ending**: the ending restates the introduction, or concludes more than the body earned. → End on the consequence or question the argument has earned.
- **Restated thesis**: the thesis is spelt out in several places. → State it once and let the argument carry it.
- **Unused framework**: a taxonomy or model is introduced and never applied. → Use it or cut it.

## Evidence

- **Overreach**: a claim stronger than its evidence, or a study whose measure doesn't reach the conclusion drawn from it. → Say what the study measured and how far that goes. *"The bill arrives later" against noisy code-health research.*
- **Borrowed authority**: a source cited for weight, saying what Rob's reasoning already says. → Cut it, or link the relevant words and keep the sentence about the finding.
- **Second-hand source**: a quotation or idea taken from a summary but presented as if the original was read. → Say whose summary it is.
- **Phantom experience**: a first-person event, feeling or detail that doesn't trace to Rob's material, or that's misremembered. → Confirm with Rob. *The 30/15s detail, and "I noticed a missing concept" when what Rob noticed was rising complexity.*
- **Inference as fact**: an interpretation stated as an observation. → Mark it as interpretation.
- **Endorsement creep**: a tool or product endorsed further than the analysis supports. → Endorse no further than the analysis goes. *OpenSpec, which Rob would endorse only if every concern were met.*

## Prose

- **Contrast rhythm**: "X isn't A, it's B", used for cadence rather than for a real distinction. → Keep it only where the distinction matters.
- **Revision residue**: sentences answering a position the article no longer takes, or pointing at cut material. → Write the current position cleanly.
- **Filler aside**: a self-deprecating or hedging aside that adds nothing. → Delete it. *"I wouldn't claim much credit for that, though."*
- **Slogan**: a neat, quotable line that compresses an argument the text hasn't made, or a run of punchy one-sentence paragraphs. → Make the argument or drop the line.
- **Triad habit**: lists of three as a reflex. → Keep the items that do work.
- **Signposting**: "In this article I will…", "Let's explore…". → Just do it.
- **Unexplained term**: jargon the intended reader may not know. → Explain it at first use.
