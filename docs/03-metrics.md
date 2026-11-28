# RepCoach: Metrics

## North star: Weekly Training Runners (WTR)

**Definition:** users who log at least 2 runs matched to their plan in a calendar week.

**Why this one:** it only goes up when someone gets a plan, trains with it, and comes back to log. Signups or plans generated can rise while nobody runs. Two runs, not one, separates "tried it" from "training with it."

**Target:** 12 WTR in beta week 4, out of a 20-person beta.

## Supporting metrics

| Metric | Definition | Target | Why this target |
|---|---|---|---|
| Activation | Share of signups who generate a plan and log their first run within 7 days | 60% | Below this, onboarding is the bottleneck, so fix it before adding features. |
| Weekly retention (week 4) | Share of activated users who log at least 1 run in their 4th week after signup | 50% | Week 4 is past the novelty week and before race-week motivation kicks in, so it measures habit. |
| Plan completion | Planned non-rest sessions logged, divided by planned non-rest sessions, per user-week | 60% | A plan only adapts well if it gets data. Below 60%, the plan is probably too hard or too long. |

**Guardrail:** share of runs logged at effort 9 or 10 on a planned easy day. If this rises, the plan's easy days aren't easy, and that's an injury risk. Target: under 10%.

**Equal-focus check:** report every metric separately for 5K and mile, middle distance, and sprints. If one section lags the others by more than 15 points, that section gets the next fix.

## How to measure (works today on the SQLite tables)

```sql
-- Weekly Training Runners for the week starting :monday
SELECT COUNT(*) FROM (
  SELECT user_id FROM runs
  WHERE plan_day IS NOT NULL AND run_date BETWEEN :monday AND date(:monday, '+6 days')
  GROUP BY user_id HAVING COUNT(*) >= 2
);

-- Activation: plan + first run within 7 days of signup
SELECT ROUND(100.0 * SUM(activated) / COUNT(*), 1) FROM (
  SELECT u.id,
    EXISTS(SELECT 1 FROM plans p WHERE p.user_id = u.id) AND
    EXISTS(SELECT 1 FROM runs r WHERE r.user_id = u.id
           AND r.run_date <= date(u.created_at, '+7 days')) AS activated
  FROM users u
);

-- Plan completion for one plan: logged planned days / non-rest planned days
SELECT p.id,
  (SELECT COUNT(DISTINCT r.plan_day) FROM runs r WHERE r.plan_id = p.id) AS logged,
  (SELECT COUNT(*) FROM json_each(p.plan_json, '$.days') d
     WHERE json_extract(d.value, '$.slot') != 'REST') AS planned
FROM plans p;
```

Phase 3 adds analytics events (`signup`, `plan_generated`, `run_logged`, `plan_completed`) so these come from one events table instead of joins.

## Results

| Metric | Target | Actual | Measured on |
|---|---|---|---|
| WTR (beta week 4) | 12 | [Run the query above in beta week 4] | [DATE] |
| Activation | 60% | [Run the activation query after 20 signups] | [DATE] |
| Week-4 retention | 50% | [Count activated users with a run in week 4] | [DATE] |
| Plan completion | 60% | [Average the plan completion query] | [DATE] |
| Guardrail | under 10% | [Count effort 9 to 10 runs on EASY days] | [DATE] |
