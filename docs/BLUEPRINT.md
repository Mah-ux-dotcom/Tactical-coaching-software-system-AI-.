# Football Tactical Intelligence Platform: Project Blueprint

Status: draft for review. No code has been written. The first release is a personal tool; see "Decisions made" near the end, which takes priority where it differs from earlier sections.
Sources were checked in December 2026 through web search summaries, not by reading every licence. Anything marked **[verify]** must be confirmed at the source before we rely on it.

## Summary

- **The product is Football Tactical Chess.** Every other module either feeds it situations or uses its results.
- **A simulation engine judges football. The language model explains it.** The model never invents a score, a statistic or a move evaluation.
- **Decisions are graded separately from outcomes.** A good pass that is intercepted is still a good pass. This is what makes the product teach rather than entertain.
- **Start small: 1v1 and 2v2, against the AI, with full coaching feedback.** If that isn't convincing, 11v11 won't be either.
- **Three parts of the vision need adjusting:** complete tactical records for 100 years, automatic analysis of any uploaded video, and scouting of "virtually any" team. Section 11 gives the achievable version of each.

---

## 1. The complete platform

The platform teaches people to think through football situations. A user meets a situation, decides, sees the opponent respond, and learns why the decision was strong or weak.

One loop connects everything:

> **Situation → Decision → Response → Consequence → Explanation → Next situation**

Situations can come from many places: a generated exercise, a historical match, a scouted opponent, uploaded footage, or a player's known weakness. They all become the same object, a **Scenario**, which opens on the same board. That shared object is what makes this one platform instead of fourteen tools.

**Who it serves**

| User | Main need | Entry point |
|---|---|---|
| Player | Learn their position | Role duels, daily challenges |
| Coach | Prepare a team, plan training | Tactical board, opponent simulation, session designer |
| Analyst | Explain matches, scout | Match analysis, scouting reports |
| Student or fan | Understand tactics and history | Library, timeline, historical scenarios |

**How it differs from existing products.** Turn-based football games already exist, including *Football, Tactics & Glory*, and *Football Chess* is listed on Steam. Turn-based play alone is therefore not the advantage. The advantage is a trustworthy evaluation of each decision, with reasons and alternatives.

---

## 2. Major modules

### 2.1 System map

```
 EXPERIENCES   Chess | Board | Challenges | Scouting | Match analysis | Comparison lab
               Player development | Training | Set pieces | Library and history | Team
                                       |
 INTELLIGENCE  Coach (explains) | Opponent AI (plays) | Scenario generator | Retrieval
                                       |
 CORE          Football model | Rules and movement | Resolver | Evaluator | Replay log
                                       |
 KNOWLEDGE     Tactical concepts | Evidence and sources | Match data | User history
```

Each layer depends only on the layers below it. The core knows nothing about language models, screens or data suppliers.

### 2.2 Shared objects

| Object | What it holds |
|---|---|
| **State** | Pitch, players, ball, phase and match context at one instant |
| **Action** | One thing one player attempts |
| **Scenario** | Starting state, objective, limits, success criteria, source |
| **Sequence** | Ordered states and actions; used for replays, boards and set pieces |
| **Tactical profile ("Tactical DNA")** | Measured or documented tendencies of a team, manager or user |
| **Concept** | A tactical idea with its explanation, counters and linked scenarios |
| **Claim** | A statement with evidence type, source and confidence |

### 2.3 Module specifications

Complexity: S (small), M, L, XL. "AI" here means the language model unless stated otherwise.

**A. Tactical Chess (sections 2 and 13 of the brief)**
- **Purpose:** learn by deciding.
- **How it works:** see section 3.
- **Data:** none needed to start; tracking data to calibrate later.
- **Algorithms:** movement, interception, space control, position value, game-tree search.
- **AI role:** explains results and accepts plain-language instructions.
- **User interaction:** drag players, choose actions, preview options, commit, replay.
- **Depends on:** core only.
- **Complexity:** XL.
- **Limits:** a simplified model of football; hidden factors such as morale are not simulated.

**B. Tactical board and formation designer (5)**
- **Purpose:** draw, animate and share ideas.
- **How it works:** an editor for Sequences across the six phases. Any frame can be opened as a playable Scenario.
- **Data:** formation and role templates.
- **Algorithms:** path timing, collision checks, frame interpolation.
- **AI role:** turns a description into a draft board; critiques a board using the evaluator.
- **User interaction:** drag, draw, timeline, duplicate, compare, share.
- **Depends on:** football model.
- **Complexity:** M.
- **Limits:** a drawing shows intention. It isn't evidence that the idea works until it is simulated.

**C. Challenges and scenario generator (13, 18H)**
- **Purpose:** structured practice with rising difficulty.
- **How it works:** templates (for example "break a low block") are varied by formation, roles, positions and context. The engine rejects trivial or impossible variants.
- **Data:** hand-written templates; later, real match moments.
- **Algorithms:** constrained variation, solvability check, difficulty rating.
- **AI role:** writes the briefing and hints.
- **User interaction:** choose or receive a challenge, solve, review, try a harder variation.
- **Depends on:** A.
- **Complexity:** M.
- **Limits:** there can be endless variants, but only as many real lessons as there are good templates.

**D. Player development and Football IQ (8, 18G)**
- **Purpose:** position-specific improvement.
- **How it works:** play is tagged by skill (scanning, timing, cover and so on). Weak skills determine the next scenarios.
- **Data:** in-app decisions, self or coach ratings.
- **Algorithms:** skill estimation, spaced repetition.
- **AI role:** positional teaching and progress summaries.
- **User interaction:** profile, positions, learning path, dashboard.
- **Depends on:** A, C.
- **Complexity:** M.
- **Limits:** the app can measure tactical decisions. Technical and physical attributes must be entered by a person or a test, and are labelled that way.

**E. Knowledge library and history (3, 11)**
- **Purpose:** study concepts, teams, managers and eras.
- **How it works:** linked concepts and sourced claims with a timeline; see section 6.
- **Data:** curated research, results archives.
- **Algorithms:** search, relationship graph, timeline.
- **AI role:** answers questions from retrieved claims, with citations.
- **User interaction:** search, timeline, "play this idea".
- **Depends on:** knowledge store; A for playable examples.
- **Complexity:** L, mostly editorial work.
- **Limits:** older eras have thin tactical evidence.

**F. Opponent scouting and counter-tactics (4)**
- **Purpose:** understand and prepare for an opponent.
- **How it works:** builds a tactical profile from data or from guided observations, tests possible weaknesses, and proposes counters with risks and the likely reply.
- **Data:** event data, tracking data, or a coach's structured notes.
- **Algorithms:** tendency measurement, comparison with league norms, sample-size checks.
- **AI role:** writes the report and proposes hypotheses for the data to confirm or reject.
- **User interaction:** choose a team, review evidence, simulate against it.
- **Depends on:** data layer, A, E.
- **Complexity:** L.
- **Limits:** quality follows data access. A weakness without enough evidence is shown as "possible", not "confirmed".

**G. Match analysis (6)**
- **Purpose:** explain what happened and why.
- **How it works:** event data produces passing networks, possessions and progression. Video starts with assisted tagging and moves toward automation.
- **Data:** events, tracking, user footage.
- **Algorithms:** formation detection, compactness, sequence clustering, computer vision.
- **AI role:** report drafting tied to specific moments.
- **User interaction:** pause, annotate, place players, send the moment to the chessboard.
- **Depends on:** data layer, B, A.
- **Complexity:** L with data, XL with automatic video.
- **Limits:** see section 11. "Why" is an interpretation and is labelled so.

**H. Tactical comparison lab (12, 18D, 18F)**
- **Purpose:** compare approaches and test "what if" changes.
- **How it works:** runs both approaches through the same scenario set many times and reports the spread of results. Manager-versus-manager uses two tactical profiles.
- **Data:** profiles, concept entries.
- **Algorithms:** repeated simulation, uncertainty ranges.
- **AI role:** explains why results differ.
- **User interaction:** pick two or more approaches, change one variable, replay key differences.
- **Depends on:** team-scale A, E.
- **Complexity:** M once A is done.
- **Limits:** shows what happens in our model, not proof about real football.

**I. Training session designer (9)**
- **Purpose:** turn a problem into practice.
- **How it works:** selects and adapts exercises to objective, players, time, space and equipment.
- **Data:** reviewed exercise library.
- **Algorithms:** constraint matching, time and load balancing.
- **AI role:** adapts and writes coaching points, progressions and outcomes.
- **User interaction:** enter constraints, edit, print or share.
- **Depends on:** B, E, and findings from D, F or G.
- **Complexity:** M.
- **Limits:** not medical or injury advice; youth sessions need age-appropriate limits.

**J. Set pieces (10)**
- **Purpose:** design and test routines.
- **How it works:** a specialised Scenario with delivery zones, blocks, marking schemes and responsibilities.
- **Data:** routine templates, event data.
- **Algorithms:** ball flight, aerial duels, first-contact probability.
- **AI role:** explains gaps and suggests variations.
- **User interaction:** build, animate, test against different marking schemes.
- **Depends on:** A, B.
- **Complexity:** M to L.
- **Limits:** contact and blocking are hard to model. DeepMind's TacticAI suits corners well, but was trained on 7,176 of them from one league; we won't have that at first.

**K. Team management and decision support (7, 14)**
- **Purpose:** lineups, roles, substitutions, in-match choices.
- **How it works:** scores fit between players and role requirements, then offers several options with trade-offs.
- **Data:** squad profiles entered by the user, or a supplier.
- **Algorithms:** assignment optimisation, fit scoring.
- **AI role:** explains the options.
- **User interaction:** squad list, plan builder, substitution plans.
- **Depends on:** A, D, F.
- **Complexity:** M.
- **Limits:** advice only; inputs are often subjective ratings.

**L. Memory, philosophy and community (18A, E, I, J)**
- **Purpose:** keep, test and share work.
- **How it works:** saved Scenarios, notes and a written philosophy whose principles become engine instructions. Sharing comes later.
- **Data:** user content.
- **Algorithms:** search; permissions; moderation.
- **AI role:** turns written principles into draft instructions for the user to confirm.
- **User interaction:** save, tag, share, fork.
- **Depends on:** shared objects.
- **Complexity:** S for saving, M for community.
- **Limits:** public sharing brings moderation and child-safety duties.

---

## 3. Football Tactical Chess

### 3.1 What we take from chess

| Chess | Football equivalent in the game |
|---|---|
| Fork | One attacker occupies two defenders' decisions (2v1) |
| Pin | A defender can't leave because a runner is behind them |
| Tempo | Arriving before the defence has shifted |
| Sacrifice | Giving up space or a player's position to open something else |
| Controlling squares | Reaching a space before the opponent |
| Overloaded piece | A defender responsible for two threats |
| Post-game analysis | Decision review with the best alternatives |

Two things differ and must be respected: football is **simultaneous**, and outcomes are **uncertain**.

### 3.2 The board

- Positions are stored in real metres, not squares. A grid would distort distance, angles and timing.
- Zones, lanes, passing lines and space control appear as optional overlays.
- Each player has position, velocity, body orientation, role, attributes and fatigue.
- Formats are configuration, not separate games: 1v1, 2v2, 4v4, 6v6, 11v11 and custom, including uneven sides. Pitch size, offside, goals and goalkeepers are set per format.

### 3.3 The turn

A turn is one **beat**: a short slice of play, provisionally one to two seconds, ending at the next meaningful event such as a touch, an arrival or a duel.

| Mode | How it works | Best for |
|---|---|---|
| **Read and React** (default) | The player with the initiative commits. The opponent sees realistic cues such as body shape and run direction, then responds within human reaction limits. | Learning, role duels |
| **Simultaneous** | Both commit in secret; both are revealed together. | Competitive play, realism |
| **Guided** | As Read and React, but with hints and overlays | Beginners |

All modes use the same resolver, so lessons carry across. The initiative can change hands: a well-timed defensive step can force the attacker to respond.

### 3.4 Actions

- **On the ball:** pass (to feet, to space, ground, lofted), carry, take on, shield, turn, cross, shoot, hold.
- **Off the ball, attacking:** support, run behind, drop, overlap, underlap, decoy, hold width, screen.
- **Defending:** press, jockey, show inside or outside, cover, mark, block a lane, step up, drop, tackle.

Physical reach limits what is legal in one beat.

**Avoiding overload in 11v11.** Nobody wants to give 11 orders each turn. The user gives up to three explicit orders, while the rest follow team instructions such as line height or pressing trigger. Three is a starting value to test with users.

### 3.5 Resolving a turn

1. Check that actions are physically possible and legal.
2. Move players using acceleration, top speed, orientation and reaction time.
3. For any pass or cross, work out who can reach each point of its path first.
4. Turn time margins, pressure and attributes into probabilities.
5. Resolve duels, using distance, angle, balance and cover.
6. Pick an outcome with a recorded random seed, so any game can be replayed exactly.
7. Update possession, phase and initiative; log everything.

### 3.6 Evaluating a decision

**State value** = threat created − threat conceded if possession is lost, adjusted for the objective. Protecting a lead and chasing a goal reward different choices.

It is built from established ideas in football analytics:
- **Pitch control:** which team can reach each area first.
- **Expected threat and possession value:** how dangerous possession is in each area. Basic expected threat considers only ball location, so we must add defenders and support.
- **Structure measures:** cover, compactness, numerical advantage, passing options and rest defence.

**Decision quality** = expected value of the chosen action compared with the best action found, averaged over possible responses and outcomes.

| Label | Meaning |
|---|---|
| Best / Strong | At or near the best option found |
| Playable | Reasonable, with a clear cost |
| Inaccurate | A better option was realistically visible |
| Mistake | Gives away a significant advantage |

If several options are within the model's margin of error, the game says so and accepts them all. "Best" always means best found by this model.

### 3.7 Worked example: winger versus centre-back

*Illustrative, not engine output.*

**Situation.** A right winger has the ball 25 m from goal, facing forward. The centre-back has been pulled wide, three metres away, with cover arriving late. A striker is attacking the near post.

| Winger's option | Idea | Centre-back's best reply | Main risk |
|---|---|---|---|
| Drive outside | Use the space before cover arrives | Match the run, protect the cutback | Forced to the byline |
| Cut inside | Attack the defender's front foot | Hold shape, steer toward cover | Runs into help |
| Early cross | Find the striker before the line resets | Block the lane | Low-quality delivery |
| Hold | Wait for an overlap | Delay; let cover arrive | The advantage disappears |

**The lesson.** The advantage is temporary. Holding is the safest for possession but gives away the tempo. The centre-back's goal is therefore not to win the ball but to **delay**. A user playing centre-back who dives into a tackle and wins it may still receive "Inaccurate", because the choice exposed the goal and succeeded only by luck.

### 3.8 Role duels

Each role is described by its responsibilities, visual cues, available actions, common mistakes and evaluation weights. Any two roles can be paired. Launch set: winger v fullback, winger v centre-back, striker v centre-back, midfielder v defensive midfielder. Then goalkeeper, fullback, wing-back, attacking midfielder and false nine.

Pure 1v1 hides much of football, so duels can include "context players": teammates and cover who follow simple rules.

### 3.9 AI opponent

1. **Generate** sensible candidate actions from role, situation and instructions.
2. **Search** a few beats ahead, sampling the user's likely responses.
3. **Mix** its choices where being predictable would be punished, as in any hidden-move game.
4. **Adapt** using a model of this user's tendencies, such as "cuts inside when shown outside".
5. **Plan** at team level: recognise the user's structure and change its own.

**Difficulty** changes how far it looks ahead, how many options it sees, how well it reads habits and how often it errs. It never receives secret information or boosted attributes. Users can see and reset what it has learned about them.

The language model does not choose moves. It would be slow, inconsistent and hard to test.

### 3.10 AI coach

The engine creates a fact sheet, and the language model explains it. Every point in your brief has a specific source:

| Your requirement | Where it comes from |
|---|---|
| 1–2. Right and wrong decisions | Decision-quality gap per turn |
| 3. Opponent's intention | The opponent's actual plan and target |
| 4. Available spaces | Pitch-control maps |
| 5. Missed opportunities | High-value actions not chosen |
| 6. Alternatives | Top distinct options found in search |
| 7. Best response | Highest expected value found |
| 8. Why it worked | Which value components changed |
| 9. Lesson | Linked concept and the user's skill history |

Alternatives are **playable**: the user can branch from any turn and see another line.

### 3.11 Player against player

Online play uses the same rules, with the server deciding every outcome. Asynchronous matches come first, since they suit turns and don't require both people online. Live play and rankings follow.

---

## 4. AI architecture

| Component | Job | Type |
|---|---|---|
| Engine and evaluator | Rules, physics, probabilities, values | Deterministic code and statistical models |
| Opponent | Choose moves | Search plus user model |
| Analytics | Tendencies, networks, formations | Statistics |
| Vision | Players and ball from footage | Specialised vision models |
| Retrieval | Find sourced claims | Search over knowledge store |
| **Language model** | Understand requests, explain, compare, draft | Works only through the tools above |

**Rules for the language model**
1. Numbers must come from a tool result. A check compares numbers in the answer with the fact sheet before display.
2. Factual and historical statements must point to a stored claim.
3. If evidence is missing, it says so.
4. Reasoning beyond the evidence is labelled as interpretation.
5. If the model is unavailable, template explanations keep the game usable.
6. The provider can be replaced; prompts and tests belong to us.

**How we test it:** a fixed set of coach-reviewed scenarios, checks for unsupported statements, and a regression run whenever prompts or models change.

**"Learning"** means three controlled things: updating a user's profile, recalibrating the engine with match data, and adding reviewed knowledge. The system doesn't silently change its football opinions.

---

## 5. Data and research architecture

### 5.1 What is available

| Source | Useful for | Finding |
|---|---|---|
| [StatsBomb open data](https://github.com/statsbomb/open-data) | Events; player positions around events in some tournaments | 4,235 matches, 426 with positions around the ball. Licence read: no redistribution, and no commercial use of the data or analysis derived from it |
| [IDSSE / DFL](https://huggingface.co/datasets/pysport/idsse-data) | Synchronised tracking and events | 7 German matches, CC-BY 4.0: the clearest licence found |
| [SkillCorner open data](https://github.com/SkillCorner/opendata) | Broadcast-derived tracking | About 10 A-League matches; needs smoothing. **[verify]** licence |
| [Metrica sample data](https://github.com/metrica-sports/sample-data) | Tracking prototypes | A few sample games. **[verify]** licence |
| [openfootball](https://github.com/openfootball) | Fixtures and results | Public domain; irregular updates |
| [International results](https://github.com/martj42/international_results) | National-team history | 49,000+ results from 1872. **[verify]** licence |
| Commercial suppliers | Current teams, broad coverage | Paid; terms must allow AI and simulation use |

**A warning about single suppliers.** In January 2026 [FBref removed its advanced statistics](https://awfulannouncing.com/soccer/sports-reference-pulls-advanced-data-agreement-violation-dispute.html) after its supplier ended access and required deletion. We should not scrape sites, and must be able to lose any supplier without losing the product.

### 5.2 What this data allows

| Feature | Open data | Needs more |
|---|---|---|
| Tactical chess, board, challenges | Yes | Nothing |
| Engine calibration | Partly | More tracking for confidence |
| Library and results history | Yes | Editorial research |
| Tactical profiles of selected past teams | Yes, where events exist | Broader events |
| Scouting current opponents | No | Licensed data, or the coach's own observations |
| Tracking from video | Demonstration only | Suitable footage, rights and models |

The central product isn't blocked by data. That is a strong reason to start there.

### 5.3 Structure

- **Supplier adapters** translate each source into our shared format.
- **Every record** carries source, licence, date and permitted uses, so a supplier can be cleanly removed.
- **Original data is kept separate** from derived results.
- **Tiers:** Tier 1 has tracking, Tier 2 events, Tier 3 results and documents, Tier 4 user observations. Each feature states the tier it needs.

### 5.4 Evidence labels

Visible throughout the interface:

1. **Verified statistic**
2. **Documented history**
3. **Video observation**
4. **AI interpretation**
5. **Hypothetical simulation**

---

## 6. Historical tactical knowledge

**The basic problem.** Results go back more than a century; structured tactical data does not. For most teams before the modern data era, tactical knowledge exists in books, interviews, reporting and surviving footage. This is research, not a download.

**Collection process**
1. Select a team-season using historical importance and source availability.
2. Gather at least two independent sources for tactical claims.
3. Break them into individual claims: phase, topic, statement, source, evidence label, confidence.
4. AI may draft; **a person approves** before publishing.
5. Record disagreements between sources instead of choosing silently.
6. Leave unknown fields as "not documented".

Facts can be recorded in our own words with a citation. Books and articles can't be copied wholesale, and match footage can't be hosted without rights.

**Each season entry** covers the fields in your brief: formation, philosophy, build-up, pressing, defence, attack, transitions, roles, innovations, strengths, weaknesses, reasons for success, limits and opponents' counters.

**Three depths of coverage**

| Depth | Content | Initial target |
|---|---|---|
| Deep | Full profile, sources, playable scenarios | 12 team-seasons |
| Standard | Main tactical fields and sources | About 50 |
| Basic | Results, honours, manager, linked concepts | Broad |

**Suggested first 12:** Hungary 1953, Real Madrid 1959–60, Inter 1964–65, Brazil 1970, Ajax 1971–72, Netherlands 1974, Milan 1988–89, Manchester United 1998–99, Inter 2009–10, Barcelona 2010–11, Spain 2010, Liverpool 2018–19. Bayern 2012–13 would be the next addition. The list is European and South American, so later selections should deliberately widen it, including women's football.

**How it is used**
- **Timeline:** links ideas by influence, such as Total Football to later positional play.
- **Questions:** "How did the fullback's role change?" is answered from dated claims.
- **Play:** a documented problem becomes a scenario, labelled "reconstruction based on documented principles", not an exact replica.

---

## 7. How tactical simulations work

| Level | Scope | Method |
|---|---|---|
| **1. Duel** | 1v1 to 2v2 | Detailed movement and search |
| **2. Unit** | 4v4 to 6v6, or a section of the pitch | Same, plus coordination rules |
| **3. Team** | 11v11 | Team instructions guide players; search focuses near the ball |
| **4. Batch** | Hundreds of automatic runs | Same engine, no display, for comparisons |

**A tactical profile becomes behaviour** through adjustable instructions: formation by phase, line height, compactness, pressing triggers, marking style, build-up routes, width, risk and transition reaction. "4-3-3" alone says little; these instructions define how a team plays.

**Showing results.** Repeated runs give a range such as "usually, sometimes, rarely", with the main reasons. We don't present simulated win percentages as real-world predictions.

**How we know the engine is sensible**
1. **Principle tests:** 2v1 beats 1v1; a faster pass is harder to intercept; pressing without cover opens space behind.
2. **Calibration:** predicted pass success compared with tracking data, on matches not used for tuning.
3. **Expert agreement:** qualified coaches rate the same decisions without seeing ours.
4. **Exploit hunting:** automated play searches for one move that always wins.
5. **Sensitivity:** if a tiny change reverses the verdict, the verdict is shown as uncertain.

With only a handful of openly available tracking matches, calibration will be approximate at first.

---

## 8. Interface and user experience

**Five areas:** Play · Create · Analyse · Learn · My Team. All open the same pitch, so a user never loses context moving between them.

**Main game screen**

```
+----------------------------------------------------------------+
| Break the low block      Beat 3 of 8      Objective: enter box |
+---------+--------------------------------------------+---------+
| Layers  |                                            | Coach   |
| Space   |                                            | Cue     |
| Lanes   |                  PITCH                     | Options |
| Cover   |                                            | Why?    |
| Zones   |                                            |         |
+---------+--------------------------------------------+---------+
| Actions: Pass  Carry  Take on  Hold            Undo   COMMIT   |
| Timeline  1 -- 2 -- [3] -- 4 -- 5              Branch  Replay  |
+----------------------------------------------------------------+
```

**Principles**
- The pitch gets most of the screen. Panels collapse.
- **Decide first, analyse after.** Best moves stay hidden until the user commits, except in Guided mode.
- **Three depths of explanation:** one sentence, full reasoning, underlying data.
- Show few overlays at once; explain each term on tap.
- Colour is never the only signal; support keyboard use, reduced motion and readable contrast.
- Design touch interaction for phones early. Precise 11v11 editing will suit tablets and computers better.
- Allow for translation from the start.

**First visit:** choose a position, play a two-minute duel, see one clear lesson, then create an account.

---

## 9. Technical architecture (technology-agnostic)

**Main choice: one modular application with strong internal boundaries, not many separate services.** Only heavy jobs such as video, batch simulation and long reports run as background workers. This is simpler to build and can be divided later if load demands it.

| Part | Responsibility | Key requirement |
|---|---|---|
| Client | Pitch, animation, editing | Smooth movement, touch support |
| **Core engine** | Rules, resolution, evaluation | Self-contained, deterministic, usable in client and server |
| Application | Accounts, saves, matches, permissions | Server decides competitive results |
| Intelligence | Opponent, coach, retrieval | Replaceable model provider |
| Workers | Batch, video, imports | Queued, restartable |
| Storage | Records, documents, media, search | Source and licence on every record |

**Core rules**
- Same state + same actions + same seed + same engine version = same result.
- Games are stored as starting state plus actions, which gives cheap saves, replay, branching and sharing.
- Saved work records its format and engine version so old scenarios remain usable.
- Engine settings live in versioned data that coaches can review.

**Starting targets, to be tested:** AI reply under 2 seconds for duels and 5 for 11v11; animation at 60 frames per second on an ordinary laptop; the engine verdict appears immediately and the written explanation follows.

**Privacy and safety.** Player development is likely to involve children. That calls for parental consent, minimal data, private-by-default profiles, no open messaging and clear deletion, with legal review before launch.

### Architecture evaluation

| Option | Verdict | Reason |
|---|---|---|
| Language model runs the simulation | Rejected | Inconsistent, untestable, slow |
| Existing video-game physics engine | Rejected | Solves graphics and collision, not decision quality |
| Train one large learning model to play | Deferred | Little open data; hard to explain; may help the opponent later |
| **Rules, statistics and search, explained by a language model** | **Chosen** | Explainable, testable and works without licensed data |

**Its main weakness:** the evaluator is a single point of failure. If its football judgement is poor, the coach, difficulty, comparison lab and development tracking are all poor. The roadmap therefore tests it first, with coaches.

---

## 10. Roadmap

Phases end when their exit test is met, not on a date.

| Phase | Build | Exit test |
|---|---|---|
| **0. Foundations** | Shared objects, football glossary, licence checks, 20 hand-written scenarios with coach answers | Two coaches agree the scenarios and answers are sound |
| **1. Chess core** | 1v1 and 2v2, Read and React, evaluator, basic opponent, template explanations, replay and branching | Coaches agree with most verdicts (suggested: 75%); testers choose to replay |
| **2. Coach and learning** | Language-model coach, role duels, challenges, generator, skill profile, adaptive difficulty | No unsupported numbers in the test set; users improve on unseen scenarios |
| **3. Board and small teams** | Full board editor, 4v4 and 6v6, set-piece basics, simultaneous mode, asynchronous player matches | A coach can build, animate, play and share an idea unaided |
| **4. Full team** | 11v11, instructions, tactical profiles, comparison lab, what-if, philosophy builder | Different styles behave recognisably differently in blind review |
| **5. Knowledge** | Library, timeline, 12 deep team-seasons, historical scenarios | Every published claim has a source and label |
| **6. Coach workflow** | Scouting, session designer, team management, decision support, licensed data if justified | A coach uses it to prepare a real match |
| **7. Match and video** | Event-based reports, assisted video tagging, then limited automation, community | Measured accuracy is published to users |

Phase 5 research can begin alongside Phase 2, because it doesn't depend on engineering.

**First usable release: Phases 0 to 2.** It is small in scope but complete as an experience: play, get answered, understand, improve.

**Critical decision after Phase 1.** If coaches don't trust the verdicts, stop and fix the evaluator before adding anything.

---

## 11. Challenges and limitations

| Challenge | Severity | Response |
|---|---|---|
| Evaluator gives poor football advice | **Critical** | Coach review, calibration, visible uncertainty |
| 11v11 has too many possible moves | High | Order limits, team instructions, local search |
| Automatic video analysis | High | Assisted tagging first |
| Data cost and licences | High | Core needs none; adapters; licence tracking |
| Language model invents facts | High | Tools, citations, number checks |
| Scope is too large | **Critical** | Strict exit tests; one loop first |
| Historical evidence is thin | Medium | Curation; "not documented" |
| Children's data | High | Privacy design and legal review |
| Names, crests and likenesses | Medium | Generic teams by default; legal advice before commercial use |

**Parts of the vision I recommend adjusting**

1. **"The last 100 years."** Results can be broad; tactical depth must be selective. *Achievable:* basic coverage of many teams, deep coverage of the most important.
2. **"Upload footage and analyse it."** Reconstructing player positions from one broadcast camera is still an unsolved research problem: a recent model reported [64.1 on the main benchmark](https://arxiv.org/pdf/2512.11016), a composite score with a maximum of 100. Off-screen players can't be observed at all. *Achievable:* the user marks a key moment, the system helps place players, and they play it.
3. **"Virtually any team."** Without licensed data, this isn't possible for current teams. *Achievable:* a guided observation form that lets a coach profile any opponent, including amateur teams that no supplier covers.
4. **"Learns from previous encounters."** Per-user adaptation is realistic. Self-changing football knowledge is risky and should remain reviewed.
5. **Improvement in real football.** We can show improvement inside the app. Whether it transfers to the pitch needs a proper study, so we shouldn't claim it.

---

## 12. Additional features

In order of recommended value:

1. **Play both sides.** After a scenario, replay it as the opponent. It teaches anticipation directly and costs little.
2. **"What did you see?"** Hide the pitch and ask where the players were. This trains scanning.
3. **Explain your move.** The user picks a reason before committing. The coach can then separate good reasoning from a lucky guess.
4. **Daily Position.** One shared puzzle per day with anonymous comparison of answers.
5. **Coach assignments.** A coach builds scenarios for their own game model and sees where the squad disagrees.
6. **Time pressure.** Slowly reduce thinking time, moving from understanding toward recognition.
7. **Fog of vision.** Players see only what their body orientation allows.
8. **Team mode.** Several people each control one position and must coordinate.
9. **Disagree button.** Users and coaches challenge a verdict; reviewed cases improve the engine.
10. **Tactical openings.** A library of build-up and pressing sequences with main lines and variations, like chess openings.

I would include 1, 3 and 9 in the first release. The last one is also our best source of evaluator feedback.

---

## Decisions made

| Decision | Answer | Effect |
|---|---|---|
| Commercial? | Not now, possibly later | Non-commercial data may be used for private study once its licence is checked. It stays out of the core engine and its tuning, so a later commercial version isn't blocked |
| First audience | One user: the owner, an academy player | The AI is opponent and teacher. Accounts, sharing, community, player-versus-player and squad tools are postponed |
| Main purpose | Continuous improvement of tactical ability | Skill tracking and the coach matter more than breadth of features |
| Turn mode | Read and React (recommended default, not yet tested) | Simultaneous mode comes later |
| Reviewers | Coaches can be found; the owner also tests | See below |

### Who checks what

- **Owner:** whether situations feel real, options are missing, explanations are clear, and the opponent behaves like a real player.
- **Coaches:** whether the verdicts are correct. A learner can't reliably certify their own teacher, because a shared misconception would go unnoticed.
- **Method:** the owner and coaches answer the first 20 scenarios separately, before seeing the engine's answers. Disagreements are then discussed.

### Personal first release

This narrows Phases 0 to 2 and takes priority over the wider roadmap:

1. Scenarios for **every position**, not only the owner's (both wings, false nine and number 8). Playable engine work still starts with 1v1 and 2v2.
2. **Every catalogued formation** in `data/formations.txt`, plus a custom builder for anything missing. Positions, formations and phases are drawn at random; each role must exist in its formation.
3. An AI opponent that adapts to the owner's habits.
4. Coaching after every scenario, with playable alternatives.
5. "Explain your move" before committing, and "play both sides" afterwards.
6. A private record of recurring mistakes that chooses the next scenarios.
7. A way to recreate situations from the owner's own matches.

**Measure of success:** better decisions on scenarios not seen before, not higher scores on repeated ones.

## Phase 1 status: first playable version

Built in `game/`: 14 situations (8 one-against-one, 6 two-against-two), playable from both sides, across 10 outfield positions.

- **Works:** Read and React turns, opponent with three levels, cues and disguises, graded decisions, playable alternatives, replay, playing the other side, skill record and habit tracking.
- **Phase 1 exit test not yet met:** no coach has reviewed the verdicts, and the movement and tackling numbers are hand-set, not tuned to tracking data.
- **Not included yet:** goalkeeper as a playable position, formations (they need larger teams), "explain your move", and language-model coaching. Explanations are templates that read facts from the engine.

Build with `python3 tools/build_game.py`. Test with `node test/principles.js`, `test/run.sh` and `node test/browser.js`.

## Phase 2 status: the 11v11 game and coach

Everything runs in one page, `game/index.html`.

| Part | What it does | Files |
|---|---|---|
| Team engine | 22 players, both sides planned together, same seed gives the same result | `game/team.js` |
| Systems | 38 formations kept separate from 14 philosophies | `game/formations.js`, `data/formations.txt` |
| Scenario library | 13 positions and 24 team problem types, built from templates and checked by simulation | `game/scenarios.js`, `game/library.js` |
| Match | Team A against Team B in phases, up to three orders per move, tactics per phase of play, an opponent that adapts | `game/app.js` |
| History | 41 teams with links to sources, and a note on what the sources dispute | `game/history.js` |
| Plays | 20 animated demonstrations | `game/plays.js` |
| Ask the coach | Language model that explains the engine's facts. It never sets a grade | `game/app.js` |

**How the defence thinks, each move:** read which receiver would hurt most, send one player on a path that hides that pass, cover behind them, close exits in a trap or counter-press, mark by danger, lean into passing lanes, and move the back line together. Every defender carries a readable reason.

**How a scenario is accepted:** its options are simulated, then simulated again with different random numbers. It is kept only if the choice matters and both runs agree.

**Engine estimates are calibrated against the engine itself** (`test/calibrate.js`), not against real tracking data.

**Still open**

- No coach has checked the grades.
- Running, tackling and passing numbers are hand-set. Tracking data could calibrate them.
- Situations come from 27 templates, varied by system, zone, pressure and match state. They are not written by hand.
- History facts were read from search summaries of the linked articles, not the full texts. Thirteen formations have no checked example yet.
- On fresh simulations, the recommended answer still graded Best or Strong in 480 of 560 checks (86%).
- Of 703 formation pairs, 17 showed a clear advantage, and about 6 or 7 would be expected by chance. In this engine, formation alone rarely decides a match.
- Real footage is linked as a search, not embedded.
- Set pieces, substitutions and fatigue are not simulated.

**Build:** `node tools/build_library.js` (slow, uses every core; run again with `520 520 topup` to fill short positions), `node tools/build_matchups.js`, then `python3 tools/build_game.py`. The library must be rebuilt after any change to `team.js` or `scenarios.js`.

**Test:** `node test/team.js`, `node test/calibrate.js`, `node test/match.js`, `node test/library.js`, `node test/app.js phone`, `node test/app.js wide`, `node test/frozen.js`, `node test/legends.js data|habits|teams|situations`, `node test/legends-app.js phone|wide`, plus the duel tests above.

## Phase 3 status: playing against football history

368 real teams from 1926 to 2026 and 2,511 named players, all in `game/legends-data.js`.

| Part | What it does | Files |
|---|---|---|
| Teams | Every European Cup and Champions League top four from 1955–56 to 2025–26, plus dominant clubs from earlier decades and other continents | `data/legends/`, `tools/legends/` |
| Identity | Each team has a formation, a philosophy and its own patterns, such as an offside trap or a false nine | `data/legends/eras.txt`, `game/legends.js` |
| Players | Habits and abilities change what a player prefers, how often it works, and who they look for | `game/team.js` |
| Situations | 12 types with 40 each, so 480 for every named player, generated when opened. The same number always gives the same moment | `Legends.situation` |
| Comparison | The same problem for two teams, and a team with and without one player | `game/legends-ui.js` |

**How sure is the data**

- Names: 3,863 of 4,048 positions are named. Players drafted by hand were kept only if their Wikipedia page lists the club in that season. The rest appear unnamed.
- Before the Champions League had semi-finals every year, 1992 and 1993 use the two group runners-up.
- Habits: 1,350 players have hand-written profiles, 448 come from the "Style of play" section of their page, 139 from other facts on the page, and 574 only from their position and team. The game shows which.
- Team identities are our reading. 27 teams are marked as having thin evidence.
- Line-ups outside finals show a typical eleven, not a specific match.

**Measured** (`test/legends.js`): each tested habit changes decisions in the expected direction, and team styles differ. Barcelona 2011 play long against a press about 2% of the time and Wolves 1954 about 82%. These are results inside this engine, not statistics from real matches. In 240 random situations, all were built and 5 had no clear best answer.

**Still open:** no coach has checked the identities, habits or grades.

## Research references

- Expected threat: [socceraction documentation](https://socceraction.readthedocs.io/en/latest/documentation/valuing_actions/xT.html); [comparison with VAEP, KU Leuven](https://dtai.cs.kuleuven.be/sports/blog/valuing-on-the-ball-actions-in-soccer-a-critical-comparison-of-xt-and-vaep)
- Pitch control: [paper hosted by Simon Fraser University](https://www.sfu.ca/~tswartz/papers/pitch_control.pdf)
- TacticAI: [Nature Communications, 2024](https://www.nature.com/articles/s41467-024-45965-x)
- Game state reconstruction from video: [SoccerNet-GSR](https://arxiv.org/html/2404.11335v1)
- Existing turn-based game: [Football, Tactics & Glory](https://store.steampowered.com/app/375530/)
