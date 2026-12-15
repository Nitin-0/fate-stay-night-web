# Fate/Stay Night — Web Edition

A 2D platformer and arena fighting game built with **HTML5 Canvas**, **CSS3**, and **modular ES6 JavaScript**, featuring characters from *Fate/Stay Night*.

## Features
- **Single Player Mode**: Traverse a `1600×700` scrolling platformer map guarded by 8 patrol Assassins to claim the Holy Grail.
- **Two Player Mode**: Local 1v1 duel arena on the same keyboard.
- **4 Playable Servants**: Saber, Archer, Caster, and Assassin (unique HP, speed, jump height, and attack hitboxes).
- **Fixed 60 FPS Physics**: Smooth movement, short-hop variable jump damping, axis-separated collision resolution, and refresh-rate-independent gameplay.
- **Audio Controls**: Top-bar **Music** (`OFF` by default) and **Sound FX** toggle buttons.

## Folder Structure

```text
fate-stay-night-web/
├── index.html                   # Entry HTML page with canvas & audio controls
├── style.css                    # Arcade UI layout, pixel fonts & canvas styling
├── README.md                    # Project overview & setup guide
├── .gitignore                   # Git ignore rules
├── .nojekyll                    # Disables Jekyll processing on GitHub Pages
├── docs/
│   └── DEVELOPER_GUIDE.md       # Architecture & subsystem reference
├── assets/
│   ├── fonts/                   # Pixel TTF fonts
│   ├── music/                   # Background music tracks (WAV)
│   ├── soundfx/                 # Sound effects (WAV)
│   └── sprites/                 # Transparent RGBA PNG sprite sheets
└── js/
    ├── main.js                  # Application entry point
    ├── config.js                # Screen/level dimensions, State & Selection enums
    ├── physics.js               # Rect (AABB) & Euler physics model
    ├── assets.js                # Image preloader & Web Audio manager
    ├── engine.js                # 60 FPS fixed-timestep game loop & input router
    ├── entities/
    │   ├── player.js            # Base Player class (physics, input, animations)
    │   ├── servants.js          # Saber, Archer, Caster, Assassin classes
    │   └── ai.js                # Enemy patrol & attack AI controller
    ├── world/
    │   └── maps.js              # Tile obstacles, Holy Grail & map layouts
    └── scenes/
        ├── main_menu.js         # Title screen
        ├── character_select.js  # 1P and 2P servant selection menus
        ├── single_player.js     # Scrolling platformer gameplay & HUD
        ├── two_player.js        # Local 1v1 duel arena & dual HUD
        └── game_over.js         # Victory / defeat showcase
```

## Controls

| Action | Menu | Player 1 | Player 2 (2P Mode) |
| :--- | :--- | :--- | :--- |
| **Move** | `↑` / `↓` / `←` / `→` | `←` / `→` | `A` / `D` |
| **Jump** | — | `↑` *(tap for short-hop)* | `W` |
| **Attack** | — | `↓` | `S` |
| **Confirm / Back** | `Enter` / `Esc` | `Esc` (Menu) | `Esc` (Menu) |

## Run Locally

ES6 modules require serving over HTTP:

```bash
python -m http.server 8000
```

Then open **http://localhost:8000** in your browser.

## GitHub Pages Deployment

1. Push this repository to the `main` branch on GitHub.
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch** and select **`main`** / **`(root)`**.
4. Your game will be live at `https://nitin-0.github.io/fate-stay-night-web/`.
