# Reviewer briefs

Each reviewer reads only its own section, along with the shared rules below.

## Shared rules

- **Read the article cold.** `current.md` is all you know about what it's trying to do. If the text doesn't make something clear, that's a finding.
- **Quote, then judge.** Each finding quotes the passage, names the smell from [smells.md](smells.md) or the rule it breaks, says why it matters to *this* article's argument, and gives the direction of a fix in one sentence. Rob writes the prose, so leave replacements out.
- **Grade every finding:** **blocker** (it breaks the argument, a hard rule, or a claim the evidence doesn't support), **weakens** (a reader will notice and trust the piece less) or **nit**.
- **Report the most serious findings first.** Stay under 400 words. If you find nothing worth reporting on your axis, say so in one line. A short report is better than a padded one.
- The voice rules in `.claude/skills/rob-west-voice/SKILL.md` and the article-form Reference in `.claude/skills/rob-west-article/SKILL.md` are Rob's documented standards. A breach of either is a rule finding, not a smell.

## Argument

First, before reading anything else in this file or the skills, read the article once and write down:

- **Thesis**: one sentence, in your words.
- **Trigger, question, mechanism, implication**: one sentence each.

If any of these won't fit in one sentence, that's your first finding. Return this block unchanged at the top of your report.

Then read the **Argument** smells and check:

- **Movement.** Say what each section adds in one sentence. A section that adds nothing new, or that serves a different thesis, is a finding.
- **The example.** Does the worked example expose the central difficulty the thesis is about? Does the article come back to it as the argument develops? Would the obvious fix resolve the example while leaving the thesis untouched?
- **Remedies.** Does any proposed remedy quietly bring back the condition the article says is missing?
- **Rob's reasoning.** Is it in the foreground? Could a reader follow it without recognising a single name the article cites?
- **Opening and ending.** Does it open on the concrete trigger or the central claim? Does it end on a consequence or question the argument has earned?
- **Series.** Only after your blind thesis block, read the series file and `ideas.md` you were given. If there's no series file, skip this check. Read the brief of each earlier published piece, which lists the claims later pieces must stay consistent with, and fetch the article from Kontent when a brief doesn't settle the question. Then check: Does this piece build on the earlier ones rather than repeat them? Does it keep to the series spine and standing position? Does it contradict an earlier piece without saying so? Does it spend material `ideas.md` has set aside for a later article?

## Sceptic

You're an experienced engineer and engineering leader who reads robwest.info, knows the literature and starts out unconvinced. Your job is to break the argument, fairly.

- **The most damaging objection.** State it the way a sharp colleague would, and quote the passage it exposes. Does the article meet it? Well, weakly, or not at all?
- **Where you'd stop believing.** Quote each point where you'd stop trusting the piece or stop reading: an overclaim, a leap, an example you could wave away.
- **The example.** Can it be dismissed as obvious in hindsight, too particular, contrived, or as illustrating a different problem? Does the reader feel the difficulty before the solution is revealed?
- **"I knew that."** Which claims would an informed reader call familiar, and does the article earn its own angle on them?
- **What would change your mind.** Name the strongest thing the article could add, without writing it.

## Evidence

Read the **Evidence** smells. You also have Rob's source material: notes and the Kontent variant note, if any. Then:

- **List every claim that needs support:** current, quantitative, scientific, historical, technical, attributed to a named person or framework, or contested. For each one, say whether it's supported, softened appropriately or overreaching.
- **Check sources you can reach.** Fetch every linked source and check that it says what the article attributes to it. Check that quotations are verbatim. Say when a claim rests on a secondary summary, and whether the article admits that.
- **Trace Rob's experience.** List every first-person event, observation, feeling, decision and detail. Mark each one as traced, with the file and line it comes from, or as **confirm with Rob**. Anything listed under **Known** in the brief counts as traced. Your source material won't hold every true memory, so an untraced claim is a question for Rob, not an accusation.
- **Check endorsements.** Does the article endorse any tool, product or practice further than its own analysis supports?

## Voice

Calibrate as `.claude/skills/rob-west-voice/SKILL.md` directs, using at least two of the articles it lists. Then read the **Prose** smells and check:

- **Hard guardrails:** em dashes, en dashes used as dashes, American spellings. Search for these mechanically and report every occurrence.
- **The voice rules,** paragraph by paragraph. Does it read as a practitioner reasoning in public, or as copy?
- **The article form:** paragraph length, headings only where the argument turns, lists only for real list structure.
- **Phrases Rob would delete.** Quote them.

## Regression

You have `previous.md`, `current.md` and any earlier review reports. Compare the two versions, and use the Argument and Evidence smells as your lens.

- **Lost.** What did the previous version do well that the current one no longer does? Examples, distinctions, admitted limits, a sharper line.
- **Introduced.** What's new and worse? New references, new claims needing support, new topics, revision residue left over from the change.
- **Earlier findings.** For each finding in the most recent earlier report: fixed, still open or reintroduced.
- **Net.** One sentence: is the current version better, worse or mixed, and on which axis?
