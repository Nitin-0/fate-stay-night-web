/**
 * ============================================================================
 * EFFECTS.JS - Hit Flash Animation, Crescent Slash Arcs & Impact Sparks
 * ============================================================================
 */

const SERVANT_FLASH_COLORS = {
  Saber: { glow: '#38b6ff', core: '#eefcff' },
  Archer: { glow: '#ff6b6b', core: '#fff1f1' },
  Caster: { glow: '#c77dff', core: '#f9f0ff' },
  Assassin: { glow: '#9d4edd', core: '#f5ebff' }
};

export class HitEffectManager {
  constructor() {
    this.flashes = [];
    this.sparks = [];
  }

  /**
   * Spawns a hit flash burst (glowing crescent arc, radial flash, and diamond sparks)
   * at the struck target's center.
   */
  spawnHit(targetRect, attackerDir = 'right', servantName = 'Saber') {
    const palette = SERVANT_FLASH_COLORS[servantName] || SERVANT_FLASH_COLORS.Saber;
    const cx = targetRect.x + targetRect.width / 2;
    const cy = targetRect.y + targetRect.height / 2;
    const dirSign = attackerDir === 'right' ? 1 : -1;

    this.flashes.push({
      x: cx,
      y: cy,
      dirSign,
      age: 0,
      maxAge: 12,
      glow: palette.glow,
      core: palette.core
    });

    // Spawn 12 crisp diamond sparks flying outward
    for (let i = 0; i < 12; i++) {
      const spreadAngle = (Math.random() - 0.5) * Math.PI * 1.4;
      const baseAngle = dirSign > 0 ? 0 : Math.PI;
      const angle = i < 8 ? baseAngle + spreadAngle : Math.random() * Math.PI * 2;
      const speed = 2.4 + Math.random() * 4.5;

      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: 3 + Math.random() * 4,
        age: 0,
        maxAge: 14 + Math.floor(Math.random() * 8),
        color: i % 3 === 0 ? '#ffffff' : palette.glow
      });
    }
  }

  update() {
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].age++;
      if (this.flashes[i].age >= this.flashes[i].maxAge) {
        this.flashes.splice(i, 1);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.9;
      s.vy = s.vy * 0.9 + 0.12;
      s.age++;
      if (s.age >= s.maxAge) {
        this.sparks.splice(i, 1);
      }
    }
  }

  draw(ctx, camera) {
    const camX = camera ? camera.x : 0;
    const camY = camera ? camera.y : 0;

    // 1. Draw Hit Flashes (starburst + glowing crescent slash arc)
    for (const f of this.flashes) {
      const t = f.age / f.maxAge;
      const alpha = 1 - t;
      const x = f.x - camX;
      const y = f.y - camY;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Bright radial core flash in the first few frames
      if (f.age < 5) {
        const radius = 26 + f.age * 5;
        const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.45, f.glow);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing crescent slash arc
      const arcRadius = 26 + t * 14;
      const startAngle = f.dirSign > 0 ? -Math.PI * 0.48 : Math.PI * 0.52;
      const endAngle = f.dirSign > 0 ? Math.PI * 0.48 : Math.PI * 1.48;

      ctx.lineCap = 'round';
      ctx.shadowColor = f.glow;
      ctx.shadowBlur = 14;

      ctx.strokeStyle = f.glow;
      ctx.lineWidth = Math.max(2, (1 - t) * 10);
      ctx.beginPath();
      ctx.arc(x - f.dirSign * 10, y, arcRadius, startAngle, endAngle);
      ctx.stroke();

      ctx.strokeStyle = f.core;
      ctx.lineWidth = Math.max(1, (1 - t) * 4.5);
      ctx.beginPath();
      ctx.arc(x - f.dirSign * 10, y, arcRadius, startAngle + 0.08, endAngle - 0.08);
      ctx.stroke();

      ctx.restore();
    }

    // 2. Draw Diamond Impact Sparks
    for (const s of this.sparks) {
      const alpha = 1 - s.age / s.maxAge;
      const x = s.x - camX;
      const y = s.y - camY;
      const r = s.size * (0.5 + 0.5 * alpha);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r * 0.7, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r * 0.7, y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}
