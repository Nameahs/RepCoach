# RepCoach: RICE Prioritization and Roadmap

## Scoring scale

- **Reach:** how many of every 100 active users use the feature in a quarter.
- **Impact:** 3 = massive, 2 = high, 1 = medium, 0.5 = low.
- **Confidence:** 100% = required by the product itself, 80% = backed by a known fact about how runners train, 50% = depends on behavior interviews haven't confirmed yet.
- **Effort:** weeks of part-time work (about 10 hours each).
- **Score** = Reach x Impact x Confidence / Effort.

## RICE table

| Rank | Feature | Reach | Impact | Confidence | Effort | Score |
|---|---|---|---|---|---|---|
| 1 | Pace targets from a recent time | 80 | 2 | 80% | 0.5 | 256 |
| 2 | Manual run logger | 90 | 2 | 80% | 1 | 144 |
| 3 | Weekly plan, all 3 sections (rule-based) | 100 | 3 | 80% | 2 | 120 |
| 4 | Email login | 100 | 1 | 100% | 1 | 100 |
| 5 | Pain flag that cuts next week's load | 20 | 3 | 80% | 0.5 | 96 |
| 6 | Race countdown (Longhorn Run default) | 40 | 1 | 50% | 0.25 | 80 |
| 7 | Post-run feedback (effort, how it felt) | 70 | 1 | 50% | 0.5 | 70 |
| 8 | Plan adjustment from logged runs | 70 | 3 | 50% | 2 | 52 |
| 9 | AI-personalized plan (OpenAI, validated) | 100 | 1 | 50% | 1.5 | 33 |
| 10 | Voice cues (browser speech, behind a flag) | 30 | 2 | 50% | 1 | 30 |
| 11 | On-screen interval timer | 50 | 1 | 50% | 1 | 25 |
| 12 | Calendar export (.ics) | 40 | 0.5 | 50% | 0.5 | 20 |
| 13 | Strava import | 50 | 1 | 50% | 2 | 12 |
| 14 | Leaderboards / social feed | 60 | 0.5 | 50% | 2 | 8 |

Re-score Reach and Confidence after the 12 interviews. A score moves when evidence moves, not when a feature feels exciting.

## MVP cut (Release 1)

**In:** ranks 1 to 8.

- **Ranks 1 to 7** make the core loop work: get a plan, train, log, and stay safe.
- **Rank 8, plan adjustment, is in despite scoring below rank 7.** It is the product's reason to exist (Job 2 in the brief: "the plan adjusts when I miss runs"). Without it, RepCoach is a static plan generator like a hundred free PDFs. RICE informs the cut; it doesn't make it.

**Built but off by default in Release 1:**

- **AI plan (rank 9):** turns on only when an OpenAI key is set. The rule-based plan is already safe and complete, so AI adds polish, not function.
- **Voice cues (rank 10):** shipped behind a feature flag, off. Low reach and unconfirmed demand. Research and an A/B test decide the default (see the decision rules in the research plan).
- **Strava (rank 13):** demo mode only. Strava's terms bar using its data in AI, and Standard-tier developers now need a paid Strava subscription. Manual logging covers the same job at no cost.

**Out:** ranks 11, 12, 14.

## Roadmap

| Release | Timing | Ships | Why then |
|---|---|---|---|
| **R1: Beta** | Live by February 17, 2027 | Ranks 1 to 8, analytics events, voice and Strava behind flags | Longhorn Run registration opens that day. Registrants get about 8.5 weeks of plans before the April 17 race. |
| **R2: Post-race** | Late April to May 2027 | Voice default set by the A/B result, Strava live if the research decision rule passes and the subscription cost is approved, interval timer | Longhorn Run gives a natural before and after, and the beta data is in. |
| **R3: Fall** | Start of fall 2027 semester | Calendar export, better AI personalization if the AI plan beats rule-based on plan completion | New students arrive with new goals. A second cohort tests whether R1 results repeat. |

## Cut and why

| Feature | Decision | Reason |
|---|---|---|
| Leaderboards / social feed | Cut from all releases | Lowest score, listed as a non-goal, and Strava's terms only allow showing a user's Strava data to that user. |
| Calendar export | R3 | Low impact; students can screenshot a week. |
| Interval timer | R2 | Overlaps with voice cues. Build whichever the voice A/B test favors. |
| Strava live | R2, gated | Cost, terms risk, and manual logging already does the job. |
