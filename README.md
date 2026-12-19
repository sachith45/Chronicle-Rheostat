# Chronicle Rheostat

Chronicle Rheostat is a canvas platform-puzzle game set in an illuminated manuscript. Guide the scribe through five levels by operating rheostats, gears, rings, conveyors, moving platforms, and fading marginalia.

## Controls

- Move: `A`/`D` or Left/Right arrows
- Jump: `W`, Up, or Space
- Near a rheostat: `E` to select
- Adjust selected rheostat: `Q`/`R` by 5%
- Pause/resume: `Escape`
- Game-over restart: `R`
- Mouse: click controls and rheostats; drag rheostat sliders

## Run locally

Use a local static server so browser storage and modules behave consistently:

```sh
cd "Chronicle Rheostat"
python3 -m http.server 8765
```

Open `http://localhost:8765`.

## File structure

- `index.html` - page and script loading order
- `css/style.css` - full-screen canvas presentation
- `js/` - game systems, levels, UI, physics, mechanisms, and effects
- `assets/` - optional project assets

## Level guide

1. **The Forgotten Manuscript** - learn movement, jumping, rheostats, and conveyor speed.
2. **The Divided Parchment** - synchronize connected lanes and moving hazards.
3. **The Gilded Contraption** - combine three rheostat ranges to open the final gate.
4. **The Fading Margins** - track changing conveyor speeds and fading ink platforms.
5. **Final Illuminations** - complete the final illuminated challenge.

## GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings > Pages**.
3. Choose **Deploy from a branch**, select your default branch and `/ (root)`.
4. Save and wait for GitHub Pages to publish.
5. Open the Pages URL shown in repository settings.

The project is static and requires no build step.
