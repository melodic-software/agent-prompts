# Game AI

## Decision Architectures

- Finite state machines (FSM)
- Hierarchical state machines (HFSM)
- Behavior trees (selector, sequence, parallel, decorator)
- Blackboard memory
- Utility AI (response curves, consideration scoring)
- Dual-utility and bucketed Utility AI selection
- Utility hysteresis / inertia
- Goal-oriented action planning (GOAP)
- Hierarchical task networks (HTN)
- Rule-based systems
- Monte Carlo tree search (MCTS)
- Minimax / alpha-beta pruning
- Smart objects / interaction slots
- NPC daily schedules / routine cycles
- Scripted encounter triggers

## Perception, Memory, and Group Tactics

- Sight cones / peripheral detection
- Line-of-sight checks
- Sound propagation sensing
- Awareness states (unaware, suspicious, alerted)
- Memory decay / last-known position
- Difficulty-scaled reaction latency
- AI director / pacing manager
- Combat tokens / attack slots
- Squad coordination
- Squad shared blackboards and tactical intel propagation
- Flanking / suppression
- Tactical position queries
- Cover evaluation
- Tactical cover-node generation and dynamic validity scoring
- Threat assessment / aggro tables

## Navigation and Pathfinding

- Navigation mesh (NavMesh)
- Off-mesh links
- Traversal nav-links (vault, climb, drop)
- Dynamic carving / obstacle cutting
- Nav-tile streaming and rebuilds
- `A*` search
- Jump Point Search (JPS) for uniform-cost grids
- Hierarchical pathfinding (`HPA*`)
- Any-angle pathfinding (`Theta*`)
- Dijkstra maps
- Flow fields / vector fields
- Potential fields
- Path smoothing / funnel algorithm (string pulling)

## Steering and Crowd Simulation

- Seek / flee / arrive steering
- Pursue / evade / wander steering
- Obstacle avoidance / wall following
- Path following
- Flocking / boids (separation, alignment, cohesion)
- Reciprocal velocity obstacles (RVO)
- Optimal reciprocal collision avoidance (ORCA)
- Dynamic local avoidance layers
- Influence maps
- Spatial heat / desirability grids
- Crowd density management
