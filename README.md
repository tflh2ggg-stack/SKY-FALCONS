# SKY FALCONS — Flight Operations

A dependency-free, browser-playable flight-simulation vertical slice. Its flight scene and hangar are rendered in WebGL with procedurally built 3D fighter airframes, cockpits, runway, hangar structure, terrain, and cloud volumes. The project is a transparent foundation—not a claim of AAA production content, photorealistic assets, or an Unreal Engine renderer.

## Run

Open `index.html` in a current desktop browser, or serve this directory with:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then visit `http://localhost:8000`. Audio is synthesized locally with the Web Audio API after a player gesture. Settings and saved aircraft liveries persist in the browser's local storage.

## iPhone and GitHub Pages

The interface supports narrow screens and iPhone safe areas. On touchscreens, use the on-screen pitch/roll pad and throttle slider; aircraft systems remain accessible through the flight controls. Open the published HTTPS Pages URL in Safari. The `Deploy SKY FALCONS to GitHub Pages` workflow publishes the project root whenever a commit is pushed to `main`.

## Playable systems in this build

- Eleven distinct 3D airframe profiles with individual fuselage/wing/tail geometry, engine count, speed, thrust, mass, range, control response, and compatible training-store configurations.
- Free flight and four fictional training sorties: desert route, altitude gate, carrier-approach practice, and a moving unarmed AI intercept contact.
- A modeled cockpit with a dashboard, multi-function displays, HUD combiner, control stick, system indicators, canopy frame, and flight instruments connected to live state.
- Engine start/stop, throttle, afterburner, flight controls, landing gear, flaps, airbrake, lights, canopy, and cockpit/external/wing/nose camera modes.
- A continuously updated flight HUD, runway, mission markers, touchdown scoring, fuel use, aircraft-specific stall speeds, loadout/fuel mass, altitude-sensitive thrust, G-load, engine temperature and health, and condition-based stall, overspeed, terrain-proximity, fuel, gear, engine and G-limit warnings.
- A maneuvering AI aircraft in the intercept exercise; contact range, relative altitude, visual identification and return-to-base progress are driven by world/flight state.
- Custom HEX/RGB paint, paint finish selection, loadouts and device-local saved aircraft configuration.
- Live settings for weather, world-light phase, difficulty, assistance, warning audio, master volume and engine volume.
- Procedural day/night sky and 3D terrain, moving cloud volumes, weather haze and precipitation, synthesized engine/system audio, and a five-minute-per-phase in-sortie lighting progression.

## Controls

`W/S` pitch · `A/D` roll · `Q/E` yaw · `Shift/Ctrl` throttle · hold `F` afterburner · `G` gear · `H` canopy · `R` flaps · `B` airbrake · `C` camera · `V` wing view · `Space` mark route point · `Esc` pause. Touchscreens use the on-screen pitch/roll pad, throttle slider, and afterburner hold button.

## Scope and next production step

This is a playable WebGL prototype, not an Unreal Engine project or a photoreal flight simulator. Aircraft are original procedural low-poly geometry, the flight model is a simplified training approximation, and engine/audio behavior is synthesized rather than recorded. It has no imported aircraft/terrain assets, production PBR materials, advanced 3D aerodynamic/engine systems, modeled carrier deck, voiced radio, armed AI combat, multiplayer, or console/HOTAS input. The inspected environment had no Unreal Engine installation or existing project. No external asset downloads or runtime dependencies are used.
