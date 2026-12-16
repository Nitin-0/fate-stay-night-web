/**
 * ============================================================================
 * HUD.JS - Player Portrait HUD (Ornate Frame, Level, Name, HP) & Enemy Bars
 * ============================================================================
 */

import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../config.js';

/**
 * Draws an ornate metallic gold portrait frame at (x, y, size, size) with
 * beveled edges, corner filigree plates, and a top-center gem accent.
 */
function drawOrnateFrame(ctx, x, y, size) {
  ctx.save();

  // Outer shadow + dark backing plate
  ctx.fillStyle = 'rgba(8, 10, 20, 0.92)';
  ctx.fillRect(x - 2, y - 2, size + 4, size + 4);

  // Subtle dark radial/vertical backdrop behind portrait
  const bgGrad = ctx.createLinearGradient(x, y, x, y + size);
  bgGrad.addColorStop(0, '#18203d');
  bgGrad.addColorStop(1, '#0b0e1c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(x, y, size, size);

  // Gold metallic border layers
  const goldGrad = ctx.createLinearGradient(x, y, x + size, y + size);
  goldGrad.addColorStop(0, '#f7dc7a');
  goldGrad.addColorStop(0.5, '#d4af37');
  goldGrad.addColorStop(1, '#8c6a1b');

  ctx.strokeStyle = '#070912';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, size, size);

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, size, size);

  // Inner fine highlight border
  ctx.strokeStyle = 'rgba(255, 240, 175, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, size - 6, size - 6);

  // Ornate corner plates (four corners)
  const cornerLen = 10;
  const corners = [
    [x - 2, y - 2, 1, 1],
    [x + size + 2, y - 2, -1, 1],
    [x - 2, y + size + 2, 1, -1],
    [x + size + 2, y + size + 2, -1, -1]
  ];
  ctx.fillStyle = '#f7dc7a';
  ctx.strokeStyle = '#4a3509';
  ctx.lineWidth = 1;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.lineTo(cx + dx * 4, cy + dy * 4);
    ctx.lineTo(cx, cy + dy * cornerLen);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Top-center diamond crest gem
  const gx = x + size / 2;
  const gy = y;
  ctx.fillStyle = '#3d79f2';
  ctx.strokeStyle = '#f7dc7a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gx, gy - 5);
  ctx.lineTo(gx + 5, gy);
  ctx.lineTo(gx, gy + 5);
  ctx.lineTo(gx - 5, gy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a crisp segmented health bar above an enemy in world space.
 */
export function drawEnemyHealthBar(ctx, servant, camera) {
  if (!servant || servant.health <= 0) return;

  const camX = camera ? camera.x : 0;
  const camY = camera ? camera.y : 0;

  const barWidth = 44;
  const barHeight = 6;
  const x = Math.round(servant.rect.x - camX + servant.rect.width / 2 - barWidth / 2);
  const y = Math.round(servant.rect.y - camY - 12);

  const maxHp = Math.max(1, servant.maxHealth || servant.health);
  const hpRatio = Math.max(0, Math.min(1, servant.health / maxHp));

  ctx.save();

  // Dark backing
  ctx.fillStyle = 'rgba(10, 12, 22, 0.9)';
  ctx.fillRect(x - 1, y - 1, barWidth + 2, barHeight + 2);

  // Health fill
  const fillW = Math.round(barWidth * hpRatio);
  if (fillW > 0) {
    ctx.fillStyle = '#e63946';
    ctx.fillRect(x, y, fillW, barHeight);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(x, y, fillW, 2);
  }

  // Segment dividers per HP unit
  if (maxHp > 1) {
    ctx.fillStyle = 'rgba(10, 12, 22, 0.8)';
    for (let i = 1; i < maxHp; i++) {
      const segX = Math.round(x + (barWidth * i) / maxHp);
      ctx.fillRect(segX, y, 1, barHeight);
    }
  }

  // Border
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 0.5, y - 0.5, barWidth + 1, barHeight + 1);

  ctx.restore();
}

/**
 * Draws the Player HUD:
 * - Character portrait clipped inside an ornate gold frame
 * - Character level badge & name
 * - Segmented health bar and numeric HP indicator
 */
export function drawPlayerHUD(ctx, player, options = {}) {
  const align = options.align || 'left';
  const barColor = options.barColor || '#e63946';
  const margin = 14;
  const frameSize = 72;
  const panelWidth = 186;
  const panelHeight = 64;
  const gap = 6;

  const isRight = align === 'right';
  const frameX = isRight ? SCREEN_WIDTH - margin - frameSize : margin;
  const frameY = margin;
  const panelX = isRight ? frameX - gap - panelWidth : frameX + frameSize + gap;
  const panelY = frameY + (frameSize - panelHeight) / 2;

  ctx.save();

  // 1. Info Panel Backdrop (behind Name, Level, Health Bar)
  const panelGrad = ctx.createLinearGradient(panelX, panelY, panelX, panelY + panelHeight);
  panelGrad.addColorStop(0, 'rgba(14, 18, 36, 0.90)');
  panelGrad.addColorStop(1, 'rgba(9, 11, 22, 0.92)');
  ctx.fillStyle = panelGrad;
  ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

  ctx.strokeStyle = '#b89230';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

  // Inner top accent highlight
  ctx.fillStyle = 'rgba(247, 220, 122, 0.22)';
  ctx.fillRect(panelX + 1, panelY + 1, panelWidth - 2, 1);

  // 2. Ornate Portrait Frame + Clipped Face Image
  drawOrnateFrame(ctx, frameX, frameY, frameSize);

  if (player.faceImage) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(frameX + 3, frameY + 3, frameSize - 6, frameSize - 6);
    ctx.clip();

    const imgX = frameX + 2;
    const imgY = frameY + 2;
    const imgW = frameSize - 4;
    const imgH = Math.round(imgW * (player.faceImage.height / Math.max(1, player.faceImage.width)));

    if (!isRight) {
      // Face inward toward the right side of the HUD
      ctx.translate(imgX + imgW, imgY);
      ctx.scale(-1, 1);
      ctx.drawImage(player.faceImage, 0, 0, imgW, imgH);
    } else {
      ctx.drawImage(player.faceImage, imgX, imgY, imgW, imgH);
    }
    ctx.restore();
  }

  // Re-stroke inner highlight & corner filigree cleanly over portrait edge
  ctx.strokeStyle = 'rgba(247, 220, 122, 0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(frameX + 2.5, frameY + 2.5, frameSize - 5, frameSize - 5);

  // 3. Level Badge + Character Name
  const levelText = `LV.${player.level || 1}`;
  const nameText = (player.name || 'Servant').toUpperCase();
  const padX = 10;
  const badgeW = 42;
  const badgeH = 18;
  const headerY = panelY + 8;

  if (!isRight) {
    // Left-aligned: [LV.1] NAME
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(panelX + padX, headerY, badgeW, badgeH);
    ctx.strokeStyle = '#f7dc7a';
    ctx.lineWidth = 1;
    ctx.strokeRect(panelX + padX, headerY, badgeW, badgeH);

    ctx.fillStyle = '#0b0e1c';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(levelText, panelX + padX + badgeW / 2, headerY + badgeH / 2 + 0.5);

    ctx.fillStyle = '#f0f2ff';
    ctx.font = '18px OutlinePixelSolid, monospace, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(nameText, panelX + padX + badgeW + 8, headerY + badgeH / 2 + 1);
  } else {
    // Right-aligned: NAME [LV.1]
    const badgeX = panelX + panelWidth - padX - badgeW;
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(badgeX, headerY, badgeW, badgeH);
    ctx.strokeStyle = '#f7dc7a';
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX, headerY, badgeW, badgeH);

    ctx.fillStyle = '#0b0e1c';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(levelText, badgeX + badgeW / 2, headerY + badgeH / 2 + 0.5);

    ctx.fillStyle = '#f0f2ff';
    ctx.font = '18px OutlinePixelSolid, monospace, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(nameText, badgeX - 8, headerY + badgeH / 2 + 1);
  }

  // 4. Segmented Health Bar
  const hpBarW = panelWidth - padX * 2;
  const hpBarH = 12;
  const hpBarX = panelX + padX;
  const hpBarY = panelY + 32;
  const maxHp = Math.max(1, player.maxHealth || 1);
  const currentHp = Math.max(0, player.health);
  const hpPct = Math.min(1, currentHp / maxHp);

  ctx.fillStyle = '#15192b';
  ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);

  const fillW = Math.round(hpBarW * hpPct);
  if (fillW > 0) {
    const fillX = isRight ? hpBarX + hpBarW - fillW : hpBarX;
    ctx.fillStyle = barColor;
    ctx.fillRect(fillX, hpBarY, fillW, hpBarH);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(fillX, hpBarY, fillW, 3);
  }

  // HP Segment dividers
  if (maxHp > 1) {
    ctx.fillStyle = 'rgba(10, 12, 22, 0.75)';
    for (let i = 1; i < maxHp; i++) {
      const segX = Math.round(hpBarX + (hpBarW * i) / maxHp);
      ctx.fillRect(segX, hpBarY, 1, hpBarH);
    }
  }

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 1;
  ctx.strokeRect(hpBarX, hpBarY, hpBarW, hpBarH);

  // 5. Numeric HP label
  ctx.fillStyle = '#b4bddb';
  ctx.font = '11px monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = isRight ? 'right' : 'left';
  const hpTextX = isRight ? hpBarX + hpBarW : hpBarX;
  ctx.fillText(`HP ${currentHp} / ${maxHp}`, hpTextX, hpBarY + hpBarH + 4);

  ctx.restore();
}

/**
 * Renders the shared menu backdrop (night sky + toned-down Excalibur + dark scrim)
 * and crisp, shadowed title and menu options so text stays legible without glare.
 */
export function drawMenuScreen(ctx, assets, items, selectedIndex) {
  ctx.save();

  ctx.drawImage(assets.images['night'], 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  // Draw Excalibur at native 900x650 with reduced opacity to avoid blowing out highlights
  ctx.save();
  ctx.globalAlpha = 0.68;
  ctx.drawImage(assets.images['excalibur'], 0, 0);
  ctx.restore();

  // Subtle dark atmospheric overlay + center contrast scrim behind menu text
  ctx.fillStyle = 'rgba(7, 9, 20, 0.35)';
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  const centerScrim = ctx.createRadialGradient(
    SCREEN_WIDTH / 2,
    SCREEN_HEIGHT / 2 + 25,
    40,
    SCREEN_WIDTH / 2,
    SCREEN_HEIGHT / 2 + 25,
    300
  );
  centerScrim.addColorStop(0, 'rgba(6, 8, 18, 0.56)');
  centerScrim.addColorStop(1, 'rgba(6, 8, 18, 0)');
  ctx.fillStyle = centerScrim;
  ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

  // Title & menu options with crisp drop shadow
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 2;

  ctx.fillStyle = '#a4a8ff';
  ctx.font = '48px OutlinePixel, monospace, sans-serif';
  ctx.fillText('Fate/Stay Night Game', SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 - 30);

  ctx.font = '24px OutlinePixelSolid, monospace, sans-serif';
  items.forEach((label, idx) => {
    ctx.fillStyle = selectedIndex === idx ? '#e056fd' : '#dce0f2';
    ctx.fillText(label, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2 + 30 + idx * 35);
  });

  ctx.restore();
}
