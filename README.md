# WORLD OF ATC

A browser-based airport operations and air traffic management simulation built with Three.js.

## Play locally or on GitHub Pages

This project uses native JavaScript modules and a CDN import map; no build tools are required.

1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then Save.
4. Open the published Pages URL after deployment completes.

You can also run it with any static web server. Opening `index.html` directly as a local file may be blocked by browser module security rules.

## Current prototype

- Original main menu and 3D airport scene.
- Kingston / Norman Manley International (KIN / MKJP) as the starting airport concept.
- Orbit camera controls.
- Flight arrival, landing, taxi-to-stand, parked, servicing, ready, and departure states.
- Basic turnaround and departure rewards.

## Planned simulation systems

The uploaded design specification is the product direction. The prototype will be expanded in layers:

- Accurate airport layout data: runway, taxiway graph, hold-short nodes, passenger and cargo stands.
- Aircraft size classes A–G, aircraft specifications, and a scalable aircraft model library.
- Sequential aircraft finite-state machine with runway and taxiway reservations.
- Turnaround phases: deboarding, concurrent refuel/catering/cleaning/technical checks, boarding, and optional de-icing.
- Shared ground-service fleets and ramp-agent allocation.
- Approach, Ground, Delivery, and Departure automation managers.
- Airline contracts, satisfaction, Wollars, Silver/Gold currencies, XP roads, and airport unlocks.
- Dynamic weather, METAR integration, day/night cycle, and airport lighting.
- Additional real-world airports and player-owned airline operations.

## Development notes

The first release is a playable systems prototype, not a finished or geographically verified replica of KIN. Real-world airport geometry, aircraft assets, and airline liveries will be added through appropriately licensed data and models.