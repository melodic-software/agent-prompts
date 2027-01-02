# Game Navigation

## Navigation Pathfinding

- Pathfinding (a search for the shortest or cheapest way through a map of places and connections; not path tracing, which draws light)
- Navigation mesh / NavMesh (a simplified map of the surfaces that characters can walk on)
- Off-mesh links
- Traversal nav-links (vault, climb, drop)
- Dynamic carving / obstacle cutting vs. local avoidance (cuts a hole in the NavMesh, so paths lead around a thing at rest, vs. steers around a moving thing nearby; the path stays the same)
- Nav-tile streaming and rebuilds
- `A*` search (finds the cheapest way between two places and looks toward the goal first)
- Jump Point Search / JPS for uniform-cost grids
- Hierarchical pathfinding (`HPA*`)
- Any-angle pathfinding (`Theta*`)
- Dijkstra maps / distance fields (how far every place is from a goal)
- Flow fields / vector fields (the direction to one goal from every place, shared by a whole crowd)
- Potential fields
- Path smoothing / funnel algorithm (string pulling)

## Steering

- Action selection vs. steering vs. locomotion (what to do vs. which way to move right now vs. how legs or wheels carry it out)
- Seek / flee / arrive steering
- Pursue / evade / wander steering
- Obstacle avoidance / wall following
- Path following

## Crowd Simulation

- Crowd simulation (many figures move and choose ready-made animation clips by rules, so nobody animates each one; vary looks and timing, or they seem cloned)
- Flocking / boids (separation, alignment, cohesion)
- Formation movement (a group keeps its shape while it follows a path)
- Reciprocal velocity obstacles / RVO
- Optimal reciprocal collision avoidance / ORCA (each of two characters takes half of the duty to swerve)
- Dynamic local avoidance layers (steer around things that move, which a planned path does not foresee)
- Influence maps (a grid whose values show, for example, how dangerous or crowded each place is)
- Spatial heat / desirability grids
- Crowd density management
- AI level of detail (characters far away or out of view are updated less often or by simpler rules)
