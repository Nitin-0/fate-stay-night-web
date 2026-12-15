# Fate/Stay Night Web Edition: Developer Architecture & Self-Build Guide

This document is your complete blueprint for building, modifying, or extending this 2D platformer fighter entirely in **HTML5, CSS3, and modern JavaScript (ES6 Modules)**.

---

## 1. Project Directory & File Tree

This standalone folder (`fate-web-edition/`) is 100% self-contained and independent of any Python runtime:

```
fate-web-edition/
├── index.html                   # Game viewport, audio overlay & controller cheat-sheets
├── style.css                    # Dark arcade UI, pixel fonts & canvas scaling
├── DEVELOPER_GUIDE.md           # This architecture & build guide
├── assets/
│   ├── fonts/                   # Retro pixel TTF fonts
│   │   ├── outline_pixel-7.ttf
│   │   └── outline_pixel-7_solid.ttf
│   ├── music/                   # Looping background tracks (WAV)
│   │   ├── kodoku-na-junrei.wav
│   │   └── oath-sign-orchestra.wav
│   ├── soundfx/                 # Low-latency SFX (WAV)
│   │   ├── beam.wav, hit.wav, menu_select.wav, menu_switch.wav, thud.wav, woosh.wav
│   └── sprites/                 # True 32-bit RGBA PNG sprite sheets
│       ├── saber_*.png, archer_*.png, caster_*.png, assassin_*.png
│       └── brick.png, pillar.png, night.png, blue.png, ubw.png, excalibur.png, holy_grail.png
└── js/
    ├── config.js                # Screen sizes, Level boundaries, State & Character enums
    ├── physics.js               # 2D Axis-Aligned Bounding Box (Rect) & Euler Physics
    ├── assets.js                # Async preloader for images & Web Audio manager
    ├── engine.js                # Game loop (requestAnimationFrame) & Event dispatcher
    ├── main.js                  # Entry point bootstrapping the game on DOMContentLoaded
    ├── entities/
    │   ├── player.js            # Base Player class (movement, jump cut, hurtbox, animations)
    │   ├── servants.js          # Saber, Archer, Caster, Assassin implementations
    │   └── ai.js                # Enemy AI patrol heuristics (wall/edge lookahead)
    ├── world/
    │   └── maps.js              # Obstacle block blitting, 1v1 Arena & 1P Adventure maps
    └── scenes/
        ├── main_menu.js         # Title screen & Sound/Mode options
        ├── character_select.js  # 1-Player and 2-Player character select screens
        ├── single_player.js     # 1600x700 scrolling platformer with camera clamping
        ├── two_player.js        # 1v1 local duel arena
        └── game_over.js         # Animated victory / defeat showcase
```

---

## 2. Core Subsystems & How to Build Them

### A. The Game Loop (`js/engine.js`)
Instead of blocking `while True:` and `clock.tick(60)` from desktop Pygame, the browser uses `window.requestAnimationFrame()`:

```javascript
loop() {
  if (this.currentScene.update) {
    this.currentScene.update();
  }
  this.ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
  if (this.currentScene.draw) {
    this.currentScene.draw(this.ctx);
  }
  requestAnimationFrame(this.loop.bind(this));
}
```

### B. Crisp Pixel Art Rendering (`js/engine.js` & `style.css`)
To prevent the browser from blurring retro pixel sprites during scaling:
1. In JS: Set `ctx.imageSmoothingEnabled = false;`.
2. In CSS: Set `image-rendering: pixelated; image-rendering: crisp-edges;`.

### C. Sprite Sheet Slicing & Horizontal Flipping (`js/entities/player.js`)
Instead of duplicating flipped sprite images on disk:
```javascript
// Render facing left
ctx.save();
ctx.translate(rx + targetRect.width, ry);
ctx.scale(-1, 1);
ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, 0, 0, targetRect.width, targetRect.height);
ctx.restore();
```

### D. Kinematics & Euler Physics (`js/physics.js`)
Physics calculations integrate every tick:
1. **Vertical**:
   $$v_y \gets v_y + g \quad (g = 0.5)$$
2. **Horizontal Friction**:
   $$v_x \gets v_x - \text{sign}(v_x) \cdot a_{\text{drag}} \quad (a_{\text{drag}} = 0.5)$$
3. **Variable Jump Damping**:
   When the player releases the Jump key (`UP_KEY`) while moving upwards ($v_y < -3.0$), clamp $v_y = -3.0$. This allows both tap short-hops and held full jumps.

### E. Axis-Separated AABB Collision Resolution (`js/entities/player.js`)
Avoid resolving X and Y simultaneously:
1. Move along the Y axis by $v_y$. If colliding with any obstacle, step back pixel-by-pixel until free, and zero out $v_y$ if hitting a ceiling or floor.
2. Move along the X axis by $v_x$. If colliding, step back pixel-by-pixel until free. This enables buttery-smooth wall sliding.

### F. Camera Clamping (`js/scenes/single_player.js`)
The level is $1600 \times 700$ while the screen is $900 \times 700$:
```javascript
this.camera.centerx = this.player.rect.centerx;
this.camera.centery = this.player.rect.centery;
this.camera.clamp(new Rect(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT));

// When rendering any game entity:
const screenX = entity.x - this.camera.x;
const screenY = entity.y - this.camera.y;
```

---

## 3. How to Run & Test Your Web Game

Because ES6 modules (`import`/`export`) require a local web server (to comply with browser CORS policies):

1. **Using Python (Already installed)**:
   ```powershell
   cd fate-web-edition
   python -m http.server 8080
   ```
2. **Using Node.js**:
   ```powershell
   npx serve fate-web-edition
   ```
3. Open your browser at:
   ```
   http://localhost:8080
   ```
