# Phase 0 research findings

Data source: **StatsBomb** open data, downloaded 26 December 2026. The figures are our own calculations.

## Licence (read in full)
- Research use is allowed. Sharing analysis publicly requires crediting StatsBomb **with its logo**.
- The data can't be redistributed, so raw files never go in this repository.
- Neither the data **nor analysis derived from it** can be used commercially. The figures on this page therefore must not feed the core engine if a commercial version stays possible.
- StatsBomb asks users to register a name and email on its website.

## Formations
Checked all 4,235 matches: 8,470 starting line-ups in 24 shapes; 29 or more shapes once in-match changes are included.

| Shape | Share of starting line-ups |
|---|---|
| 4-2-3-1 | 30.0% |
| 4-3-3 | 21.9% |
| 4-4-2 | 15.3% |
| 4-1-4-1 | 6.5% |
| 4-1-2-1-2 | 5.5% |
| 3-5-2 | 5.2% |
| 3-4-3 | 3.9% |
| 4-4-1-1 | 3.6% |
| All others | 8.1% |

The collection is not a balanced sample: some teams, leagues and years are heavily represented, and only 35 matches are from before 2000. It can't tell us how common formations were historically. A label also shows the listed shape, not how a team moves in each phase.

Our catalogue has 38 entries, including historical shapes absent from this data. The descriptions of strengths and weaknesses are drafts from general football knowledge and need sources and coach review. No list can include every possible shape, which is why a custom builder is planned.

## Pressure changes decisions
Random sample of 800 matches. Open-play passes only. "Forward" means at least 10 metres closer to goal.

| Position | Pass success, no pressure | Pass success, pressured | Forward success, no pressure | Forward success, pressured |
|---|---|---|---|---|
| Goalkeeper | 74% | 54% | 66% | 46% |
| Centre-back | 86% | 69% | 74% | 54% |
| Fullback | 77% | 67% | 62% | 51% |
| Wing-back | 73% | 65% | 57% | 46% |
| Holding midfielder | 84% | 76% | 70% | 59% |
| Central midfielder | 83% | 76% | 70% | 57% |
| Wide midfielder | 72% | 68% | 56% | 49% |
| Attacking midfielder | 78% | 73% | 63% | 55% |
| Winger | 74% | 70% | 57% | 52% |
| Striker | 73% | 64% | 57% | 41% |

Pressure goes with lower success in every position, most of all for goalkeepers and centre-backs. This is a pattern, not proof of cause: pressured passes also happen in different places and situations.

## Scenario draw
The 20 baseline scenarios were drawn at random with a balance across phases and roles. Together they use all 38 formations. The situations and answers were then written by AI and are **not coach-reviewed**. They were not extracted from matches.

## Tracking data for the engine
**IDSSE dataset** (Bassek et al., *Scientific Data*, 2025; data owner DFL): 7 complete German first- and second-division matches with every player and the ball recorded 25 times per second, plus events. About 2.6 GB.

- Licence confirmed at the original Figshare record: **CC BY**. Commercial use and adaptation are allowed with credit.
- This makes it the right source for tuning and testing the core engine. StatsBomb data stays separate, for private study only.
- Seven matches can check movement speeds and pass timing. They can't represent all formations or playing styles.
- Checked but not yet downloaded or analysed.
