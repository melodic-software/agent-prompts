# Game AI

## Decision Architectures

- Finite state machine / FSM (one active state at a time, such as patrol or flee, with a rule for every switch)
- Hierarchical state machine / HFSM (a state can hold a whole state machine, so that a group of states shares its switches)
- Behavior tree (tasks run from the root down and report success, failure, or still running; a selector tries its children in order until one works, a sequence runs them until one fails; also parallel and decorator nodes)
- Blackboard memory (named facts that the decision logic reads, kept apart from that logic)
- Utility AI (scores every possible action from many considerations and picks among the best; response curves, consideration scoring)
- Dual-utility and bucketed Utility AI selection
- Utility hysteresis / inertia
- Goal-oriented action planning / GOAP (knows what each action needs and changes, and works out its own sequence to a goal)
- Hierarchical task network / HTN (splits a big task into smaller ones by methods that designers wrote, until single steps remain)
- Rule-based systems
- Monte Carlo tree search (MCTS)
- Minimax / alpha-beta pruning
- Smart objects / interaction slots (things in the level that offer an activity, and a place that a character reserves for it)
- NPC daily schedules / routine cycles
- Scripted encounter triggers

## Characters, Bots, and Believability

- Non-player character (NPC) vs. bot (an inhabitant of the game world, such as an enemy, an ally, or a merchant vs. a stand-in that plays a human player's part)
- Playtesting agent (a computer player that tries the game out for its makers, to find faults or measure balance)
- Companion AI / buddy AI (an ally that should stay near and help without getting in the way)
- Good AI vs. fun AI (an opponent that tries to win vs. a part of the design that serves the experience)
- Illusion of intelligence (players see a mind behind clear reactions, speech, and movement, even when the rules are simple)
- AI cheating (knowledge or bonuses that a human player in its position would not get)

## Perception, Memory, and Group Tactics

- Sight cones / peripheral detection
- Line-of-sight checks (a ray cast from the eyes toward the target; if it hits a wall first, the view is blocked)
- Sound propagation sensing
- Perception vs. awareness states (what the senses pick up vs. how sure the character is of it, rising from unaware through suspicious to alerted)
- Memory decay / last-known position (a character searches where it last noticed the target, and forgets after a while)
- Limited knowledge model (each character acts on its own picture of a target, which can be wrong, so that the player can surprise it)
- Difficulty-scaled reaction latency
- AI director / pacing manager vs. character AI (watches the whole game and decides when pressure rises or rests vs. moves one creature by what it senses itself)
- Combat tokens / attack slots (only so many enemies may attack one target at once; the others wait)
- Squad coordination
- Squad shared blackboards and tactical intel propagation
- Flanking / suppression
- Tactical position queries (test many spots around a character and return the one that fits best, such as cover with a clear shot)
- Cover evaluation
- Tactical cover-node generation and dynamic validity scoring
- Threat assessment / aggro tables

## Learning and Adaptation

- Offline vs. online learning (happens while nobody plays, as a rule before release, vs. goes on while a person plays; a prepared trick that opens after a counted event is neither)
- Reinforcement learning vs. imitation learning (improves by trial and error toward a reward vs. copies recorded play)
- Self-play (a learner trains against copies of itself, the current one or earlier ones)
- Policy (the rule, often a trained network, that decides the next action from what the character observes)
- Player modeling (a computed picture of how one person plays, feels, or will act next, by which a game can adapt)
- Language-model character (a language model supplies speech and intent, while faster ordinary rules handle movement and reflexes)

## Navigation and Pathfinding

- Pathfinding (a search for the shortest or cheapest way through a map of places and connections; not path tracing, which draws light)
- Navigation mesh / NavMesh (a simplified map of the surfaces that characters can walk on)
- Off-mesh links
- Traversal nav-links (vault, climb, drop)
- Dynamic carving / obstacle cutting
- Nav-tile streaming and rebuilds
- `A*` search (finds the cheapest way between two places and looks toward the goal first)
- Jump Point Search (JPS) for uniform-cost grids
- Hierarchical pathfinding (`HPA*`)
- Any-angle pathfinding (`Theta*`)
- Dijkstra maps / distance fields (how far every place is from a goal)
- Flow fields / vector fields (the direction to one goal from every place, shared by a whole crowd)
- Potential fields
- Path smoothing / funnel algorithm (string pulling)

## Steering and Crowd Simulation

- Action selection vs. steering vs. locomotion (what to do vs. which way to move right now vs. how legs or wheels carry it out)
- Seek / flee / arrive steering
- Pursue / evade / wander steering
- Obstacle avoidance / wall following
- Path following
- Flocking / boids (separation, alignment, cohesion)
- Formation movement (a group keeps its shape while it follows a path)
- Reciprocal velocity obstacles (RVO)
- Optimal reciprocal collision avoidance / ORCA (each of two characters takes half of the duty to swerve)
- Dynamic local avoidance layers (steer around things that move, which a planned path does not foresee)
- Influence maps (a grid whose values show, for example, how dangerous or crowded each place is)
- Spatial heat / desirability grids
- Crowd density management
- AI level of detail (characters far away or out of view are updated less often or by simpler rules)
