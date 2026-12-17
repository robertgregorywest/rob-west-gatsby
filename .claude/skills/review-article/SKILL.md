---
name: review-article
description: Adversarial review of a robwest.info article or draft (Kontent item or writing/ draft) by cold-reading sub-agents, reporting findings without editing. Use when Rob asks to review, critique or check an article, and as the gate at the end of rob-west-article.
---

# Review Article

Cold reviewers find what the drafter can't see, because the drafter reads what it meant rather than what's on the page. Each reviewer is a sub-agent that sees only the article text, the files named in its brief and its own instructions. Nothing from the drafting conversation reaches them: no intent, no summary, no account of what changed.

The review reports. It doesn't edit. Rob decides what to act on.

## Steps

Article material lives in `writing/`, a separate private git repo (`robertgregorywest/rob-west-writing`). Its README describes the layout. If `writing/` is missing, clone the repo into it; otherwise `git pull` it first.

1. **Pin the target.** Rob names a Kontent item (ID, title or slug) or a `draft.md`. A Kontent lookup by title uses `list-content-item-variants` with `search_phrase`. Language `00000000-0000-0000-0000-000000000000`. Done when exactly one article is identified. If several match, ask Rob. The review folder is `writing/articles/<slug>/reviews/`; create it if it doesn't exist.

2. **Snapshot the text.** Write the article to the review folder as `current.md`: title, summary and body, with `<h2>` as `##`, links as `[text](url)`, emphasis as `*`, and each blockquote component as a `>` quotation at its position. Done when every paragraph, heading and component of the source appears in `current.md` in order.

   For a Kontent item, `get-content-item-variant` returns the draft if one exists. If the variant has a `note`, which lists the drafter's own doubts, write it to `note.md`.

3. **Find the previous version**, for the Regression reviewer. Use the first of these that exists:

   1. A version Rob names.
   2. `reviewed.md` in the review folder, which is the text the last review read.
   3. The published version (`get-published-content-item-variant-version`) when `current.md` is an unpublished draft that differs from it.

   Copy it to `previous.md`. When none exists, skip the Regression reviewer and say so in the report.

4. **Find the stated thesis**, from the first source that has one: Rob's words in this request; **Believed** in `writing/articles/<slug>/brief.md`; the article's own Summary. Record which source it came from. Only the orchestrator holds the stated thesis. It never goes to the Argument reviewer, whose blind reading is the test.

5. **Gather source material** for the Evidence reviewer: the article's `brief.md`, whose **Known** section lists facts Rob has confirmed; its `research.md`; the sources file of its series; and `note.md`. Done when you have a list of the paths that exist.

6. **Dispatch the reviewers in parallel.** Send all of them in one message as `general-purpose` sub-agents. Each prompt holds only:
   - the absolute path to `current.md` (and `previous.md` for Regression);
   - the absolute paths to [reviewers.md](reviewers.md) and [smells.md](smells.md), with the name of its section in `reviewers.md`;
   - for Argument, the absolute paths to the series file named in the brief and to `writing/ideas.md`, which it reads only after its blind thesis;
   - for Evidence, the source-material paths;
   - for Regression, the most recent earlier `report-*.md` in the review folder.

   Done when every dispatched reviewer has returned.

7. **Check the thesis.** Compare the Argument reviewer's blind thesis with the stated thesis. Judge it **match** (same claim), **drift** (same subject, different claim or emphasis) or **different article**. Quote both. Drift is often the most important finding in the report, so it leads.

8. **Report and commit.** Present the report in chat and save it as `report-YYYY-MM-DD.md` in the review folder. Move `current.md` over `reviewed.md`, and delete `previous.md` and `note.md`. Commit in the writing repo ("Review <title>") and push. Done when the push succeeds and the review folder holds only `reviewed.md` and reports.

## Report format

```
# Review: <title> (<version reviewed>, <date>)

## Thesis
Stated (<source>): …
Read blind: …
Verdict: match | drift | different article. <one sentence>

## Argument
## Sceptic
## Evidence
## Voice
## Regression
```

Put each reviewer's findings under its heading as returned, lightly cleaned. Keep the axes separate and leave findings in their own reviewer's order. A piece can have a sound argument and a broken voice, and merging them lets one hide the other.

End with one line: the number of findings per axis, and the most serious finding within each axis.

Leave out replacement prose of your own, and close by asking Rob which findings he wants to act on.

When Rob settles a **confirm with Rob** item, record it in the brief: a confirmed or corrected fact goes under **Known**, and a ruling goes under **Decisions**, each with the date. Commit it. Later Evidence reviewers then treat it as traced instead of asking again.
