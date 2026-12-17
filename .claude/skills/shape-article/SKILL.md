---
name: shape-article
description: Turn an idea from writing/ideas.md into an article brief by questioning Rob until the thesis, example and scope are firm.
disable-model-invocation: true
---

# Shape Article

A brief is the article's intent. **Believed** holds hypotheses Rob is testing, **Known** holds his experience and confirmed facts, **Shape** says what the article does, and **Decisions** records how it got there. Drafting tests the brief, and the brief changes when drafting teaches something. Copy the structure of an existing `writing/articles/*/brief.md`.

## Steps

1. **Sync and read.** `writing/` is Rob's private writing repo (`robertgregorywest/rob-west-writing`). Clone it there if it's missing; otherwise `git pull`. Read the idea's entry in `ideas.md`, its series file, and the brief of each published piece in that series. Done when you can say what the series has already argued and which claims a new piece must stay consistent with.

2. **Research the prior art.** Find the strongest existing work on the idea: who has made this argument, and what would an informed reader already know? Record sources, with verified quotations marked, in `articles/<slug>/research.md`. Done when you can name the angle Rob would add that the prior art doesn't cover.

3. **Grill Rob.** Ask one question at a time and give your recommended answer with each, until each of these is firm:
   - **Thesis**, in one sentence.
   - **Mechanism**: what would have to be happening underneath for the thesis to be true?
   - **Strongest objection**, and how the article meets it.
   - **Example**: a real one from Rob's experience, or one marked hypothetical. Test it the way `review-article`'s Sceptic would: does it expose the central difficulty, or does an obvious fix solve it while leaving the thesis untouched?
   - **Trigger and question**: what opens the piece?
   - **Out of scope**: what stays in `ideas.md` for later.
   - **Series role**: what it builds on, and what it leaves for the next piece.

   Record each experience Rob describes under **Known**, in his words, with the date. Stop when Rob says the brief is right, or when every item above is firm.

4. **Write the brief** at `articles/<slug>/brief.md`, with status `shaping`, and log each decision Rob made with its date. In `ideas.md`, cut the idea's entry down to a link to the brief.

5. **Commit and push** ("Shape <title>"). Done when the push succeeds. Tell Rob the brief is ready for `/rob-west-article`.
