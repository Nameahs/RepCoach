# RepCoach: Product Brief

Version 0.1 (Phase 1, before research). Everything under Problem and Hypotheses is a guess until interviews say otherwise. No user data exists yet.

## User

UT Austin students (18+) who train without a coach, in three equal segments:

- **5K and mile:** general runners and students preparing for the Longhorn Run 5K (Saturday, April 17, 2027; registration opens February 17, 2027).
- **Middle distance (800 to 1600):** Texas Running Club members and former high school track athletes doing track work alone.
- **Sprints (100 to 400):** former high school sprinters and students training for speed.

## Problem (hypothesis)

Students who train alone pull workouts from social media, generic apps, or what they remember from high school. They don't know how to progress week to week, and when they miss a few days or have a bad run, the plan stops fitting their life and they drop it.

## Jobs to be done

1. When I sign up for the Longhorn Run with a few weeks to go, I want a plan that fits around class, so I can finish or hit a goal time without getting hurt.
2. When I miss runs or a workout goes badly, I want the plan to adjust, so I don't quit or overdo it to catch up.
3. When I'm at the track alone, I want to know exactly what to run, at what pace, with what rest, so the session isn't wasted.
4. When I'm mid-interval with earbuds in, I want to hear when to start, stop, and what pace to hold, so I don't keep checking my phone. (Unvalidated. See Risks.)

## Hypotheses

| # | We believe | We'll know we're wrong if |
|---|---|---|
| H1 | Runners drop plans mainly because plans don't adapt to missed days. | Interviewees name other reasons first (boredom, injury, no time) more often than missed days. |
| H2 | Manual logging in under 30 seconds is enough; most users won't need Strava. | Most interviewees say they won't log anything by hand. |
| H3 | A countdown to a real campus race motivates students to start a plan more than a generic "run a 5K" goal. | Interviewees preparing for Longhorn Run don't mention the date as a reason to train. |
| H4 | Track runners want exact rep, rest, and pace prescriptions more than weekly mileage. | Track interviewees say they already get workouts from a club or coach and don't want more. |
| H5 | Some runners want spoken interval cues; others already get them from a watch or prefer music. | Almost no one runs intervals with earbuds, or everyone who does already has cues. |

## Non-goals for v1

- Half marathon, marathon, or triathlon training.
- Social feed, leaderboards, or sharing runs with others.
- Injury diagnosis or medical advice.
- Native mobile app. v1 is a mobile-friendly web app.
- Watch integrations other than Strava.
- Users under 18.

## Risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| Voice-first bet | Voice is the home screen even though research hasn't confirmed demand and RICE ranks it low. Browser speech recognition also doesn't work in Firefox, and in Chrome audio is processed on a server. | Typing works everywhere, a flag turns voice off, a privacy note shows on first mic use, and an A/B test against a typing-only home decides R2. |
| Strava terms | Strava's API agreement prohibits using API data in AI models, limits display of a user's data to that user, and since June 2026 requires Standard-tier developers to hold a paid Strava subscription. | Strava runs never go to OpenAI; they only feed the rule-based adjuster. Manual logging is a first-class path. Demo mode is the default. Confirm tier and cost before beta. |
| Injury | A bad plan can cause overuse injuries. | Cap weekly volume increases in code, show a "not medical advice" note, and let users flag pain, which cuts load and suggests seeing a clinician. |
| Scope | All three sections get equal depth, which triples planner work for a solo builder. Sprint training is also built differently (speed, rest, and volume of quality reps rather than weekly mileage). | Share one plan engine with a per-section config, so each section is a data file plus a few rules, not a separate system. Recruit equally across segments so no section is designed on guesses. |
| Timing | Longhorn Run registration opens February 17 and the race is April 17, about 8.5 weeks apart. | Have the beta live by registration day so new registrants get a full plan. |
| AI output | An LLM can suggest unsafe or nonsensical workouts. | Check AI plans against the same bounds as the rule-based planner; fall back to the rule-based plan if a check fails. |
| Small sample | 20 beta users makes metrics noisy. | Treat beta numbers as directional and pair them with interviews. |

## Open questions for research

See `02-research-plan.md`. Voice-first is now a deliberate bet: the voice coach is the home screen in beta, and an A/B test against a typing-only home decides whether it stays (see `04-rice-and-roadmap.md`).

## Sources

- Longhorn Run 2027 date and registration: [Race Roster](https://raceroster.com/events/2027/140544/longhorn-run-2027)
- Strava API restrictions: [TechRepublic, 2026](https://www.techrepublic.com/article/news-strava-api-scraping-crackdown/), [DC Rainmaker, Nov 2024](https://dcrainmaker.com/2024/11/stravas-changes-to-kill-off-apps.html)
