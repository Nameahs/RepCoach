# RepCoach: Research Plan

Goal: test the five hypotheses in `01-product-brief.md` with at least 10 interviews and a short survey before Phase 2 priorities are locked.

## Research questions

| # | Question | Tests |
|---|---|---|
| RQ1 | How do UT students who run on their own decide what to run each week? | Problem |
| RQ2 | Why did their last training plan stop working? | H1 |
| RQ3 | What do they track today, and would they log a run by hand? | H2 |
| RQ4 | What role does a race date (especially Longhorn Run) play in starting to train? | H3 |
| RQ5 | For track runners: where do workouts come from, and what's missing? | H4 |
| RQ6 | During intervals, how do runners know when to start, stop, and what pace to hold? Would spoken cues through earbuds help or get in the way? | H5, voice decision |

## Who to talk to (12 interviews, 10 minimum)

| Segment | Target | Screener |
|---|---|---|
| 5K and mile (incl. Longhorn Run) | 4 | UT student, 18+, runs at least once a week on their own, or plans to run Longhorn Run |
| Middle distance (800 to 1600) | 4 | Ran 800 to 1600 in high school, or does track work now without a coach (Texas Running Club members count) |
| Sprints (100 to 400) | 4 | Sprinted in high school, or trains for speed now without a coach |

All screeners: UT student, 18+, no current coach.

Mix in at least 2 people who stopped running in the last year. They explain churn better than active runners.

## Recruiting on campus

1. **Texas Running Club.** The club meets outside Gregory Gym. Message an officer, ask for 2 minutes at a practice or a post in their group chat.
2. **Longhorn Run.** Search #WeRunUT and past Longhorn Run posts for students who ran it; DM a few.
3. **Your own network.** Class GroupMes, org Slack/Discord channels, friends who run. Ask each interviewee: "Who else should I talk to?"
4. **Gregory Gym and campus routes.** Short flyer with a QR code to the screener survey.

**Message template:**
> Hey! I'm a UT student building a free training-plan app for students who run on their own (5K, mile, track). Could I ask you about how you train? 20 minutes, in person or Zoom, no prep. [Incentive, if any]. Link to pick a time: [LINK]

**Incentive:** [PLACEHOLDER: your choice, e.g., coffee. Note your budget here.]

**Consent:** Say you'll take notes, ask before recording, and say you won't share names. This is informal product discovery. If you ever want to publish findings academically, check with UT's IRB first.

## Interview script (20 to 25 minutes)

Ask about past behavior before showing ideas. Don't pitch the app until the last section.

**Intro (2 min)**
- Thanks. I'm trying to understand how students train, not testing you. No wrong answers. OK if I take notes?

**Warm-up (3 min)**
1. Tell me about the last time you went for a run. Where, how far, why that day?
2. How long have you been running? What got you started?

**How they decide what to run (5 min) (RQ1, RQ4)**
3. Walk me through last week. How did you decide what to do each day?
4. Where do your workouts come from? (App, social media, old coach, friend, made up?)
5. Are you training for anything right now? If Longhorn Run: when did you sign up, and did that change how you train?

**Plans and dropping off (5 min) (RQ2)**
6. Tell me about the last time you followed a plan. How far did you get?
7. What made you stop? (Follow-up: What happened the week you stopped?)
8. When you miss a few days, what do you usually do next?

**Tracking (3 min) (RQ3)**
9. What do you use to track runs, if anything? Show me, if it's on your phone.
10. If an app asked you to type in a run (distance, time, how it felt), would you? What would make you skip it?

**Track branch, only if they run track (4 min) (RQ5)**
11. Describe your last track workout. Who decided the reps, rest, and pace?
12. What's the hardest part of doing a track session alone?
12b. *Sprinters only:* How do you know if you're getting faster? How do you decide how long to rest between reps?

**Intervals and audio (4 min) (RQ6)**
13. During your last interval or speed workout, how did you know when to start and stop each rep?
14. Do you run with earbuds? What's playing?
15. Have you ever used an app that talks to you during a run? What did you think?
16. *Concept, read aloud:* "Imagine a voice in your earbuds that says 'Rep 3 of 6, 400 meters at 1:45 pace, go' and 'Rest 90 seconds' over your music." What would you like or dislike about that?

**Wrap-up (2 min)**
17. If you could wave a wand and fix one thing about how you train, what would it be?
18. Can I send you a short survey and maybe an early version later? Who else should I talk to?

## Survey (Google Forms, 3 minutes, 10 questions)

1. Are you a current UT Austin student, 18 or older? (Yes / No, ends survey)
2. How many days a week do you run in a typical week? (0, 1, 2, 3, 4, 5+)
3. What are you training for? (Longhorn Run 5K, other 5K, mile/track, sprints, general fitness, nothing specific)
4. Where do your workouts come from? (Check all: app, social media, coach/club, friend, I make them up, other)
5. Have you started a training plan and stopped before finishing it? (Yes / No)
6. If yes, main reason you stopped? (Missed days and fell behind, too hard, boring, injury, got busy, other)
7. How do you track runs? (Strava, watch app, phone app, don't track, other)
8. Would you type in a run by hand if it took under 30 seconds? (Yes / Maybe / No)
9. During interval workouts, how often do you run with earbuds in? (Always, sometimes, never, I don't do intervals)
10. How useful would spoken cues in your earbuds be (rep count, pace, rest timer)? (1 to 5) + Optional: why?

Add an optional email field for beta invites.

## Synthesis

- Fill one row per interview right after it ends:

| ID | Segment | Training for | Workout source | Why last plan stopped | Tracks with | Would log by hand? | Earbuds during intervals? | Reaction to voice concept | Best quote |
|---|---|---|---|---|---|---|---|---|---|
| P1 | | | | | | | | | |

- Sort quotes into themes on sticky notes or a FigJam board.
- For each hypothesis, write: supported, not supported, or unclear, with the interview IDs as evidence.

## Decision rules (set before research, so results can't be bent to fit)

- **Voice-first home (updated):** voice ships as the home screen in beta as a deliberate bet (see `04-rice-and-roadmap.md`). Research no longer decides the default; it shapes the voice coach. If fewer than 4 of 12 interviewees run intervals with earbuds, or the survey's Q10 average is below 3, treat that as an early warning and check the A/B result first in R2.
- **Strava in v1** only if at least half of interviewees already use Strava. Otherwise manual logging is the main path and Strava moves to release 2.
- **All three sections ship at equal depth.** Research decides what each section's plan emphasizes, not whether it exists. If 3 or more of the 4 interviewees in a segment name the same top pain, that pain drives that section's first feature.

These thresholds are judgment calls, not industry standards. Change them now if they feel wrong, not after you see the data.

## Results

[PLACEHOLDER: fill after interviews. Number completed, segment mix, hypothesis verdicts with interview IDs, survey response count and answers to Q8 to Q10.]

## Timeline

| Step | Target date |
|---|---|
| Recruiting messages sent | [DATE] |
| 10 interviews done | [DATE] |
| Survey closes | [DATE] |
| Synthesis written | [DATE] |

Beta should be live by February 17, 2027, when Longhorn Run registration opens, so work backward from that.
