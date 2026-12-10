# WORLD OF ATC

A browser-based airport operations and air traffic management simulation built with Three.js.

## Play on GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select `main` and `/(root)`, then Save.
4. Wait for GitHub Pages to finish publishing.

The game uses native browser JavaScript modules and a CDN import map. No VS Code or build step is required.

## Current prototype — v0.2

- Three-dimensional airport scene with a terminal, control tower, runway, taxiway and apron.
- KIN / MKJP is the initial airport scenario.
- Aircraft specification data and five passenger stands with different size limits.
- Explicit landing clearance and single-runway occupancy lock.
- Eight-stage flight lifecycle: APPROACHING → LANDING → TAXI_TO_STAND → PARKED_IDLE → SERVICING → READY_FOR_PUSHBACK → PUSHBACK_AND_TAXI → TAKEOFF → COMPLETE.
- Taxiway node reservations to prevent two aircraft from occupying the same reserved node.
- Turnaround tasks in three phases: deboarding and baggage unloading; concurrent refueling, catering, cleaning and technical inspection; baggage loading and passenger boarding.
- Shared pools of service vehicles, so tasks can wait when the relevant vehicle fleet is busy.
- Turnaround timer starts only after the player assigns the ramp crew.
- Pushback route, departure runway lock, and basic Wollars rewards.
- Automated regression tests for runway reservation, lifecycle completion and invalid state transitions.

## Run tests

With Node.js 22 or newer:

```bash
npm test
```

## Next development milestones

- Build accurate KIN geometry from verified airport references and expand the airport layout graph.
- Replace placeholder aircraft with detailed licensed models and standardized service socket anchors.
- Add moving service trucks, jetbridges, stairs, buses, baggage carts and pushback tugs.
- Add contracts, airline satisfaction, Airport Pass progression and the three currencies.
- Add Approach, Ground, Delivery and Departure automation managers.
- Add weather, METAR options, day/night cycle, airport lighting and camera modes.
- Expand the aircraft and livery databases and add the remaining playable airports.

## Accuracy note

This is an evolving gameplay prototype. The current airport scene and stand coordinates are simplified placeholders, not a surveyed or geographically exact reconstruction of Norman Manley International Airport. Aircraft specifications and real-world airport layouts will be expanded and verified as the project grows.
