
import { assets } from '../assets.js';
import { LEVEL_WIDTH, SCREEN_HEIGHT } from '../config.js';

export function drawCastleParallax(ctx, camera) {
    const img = assets.images.castle_background;

    // Fallback if the image has not loaded
    ctx.fillStyle = '#07152f';
    ctx.fillRect(0, 0, 900, SCREEN_HEIGHT);

    if (!img) return;

    const cameraX = camera ? camera.x : 0;

    // LAYER 1: Distant castle and sky
    const farSpeed = 0.18;
    const farX = -cameraX * farSpeed;

    ctx.drawImage(
        img,
        farX,
        -100,
        LEVEL_WIDTH,
        900
    );

    // LAYER 2: Near castle structures and foliage
    const nearSpeed = 0.42;
    const nearX = -cameraX * nearSpeed;

    ctx.save();

    ctx.globalAlpha = 0.65;

    ctx.drawImage(
        img,
        0, 600,
        img.width, img.height - 600,
        nearX, 420,
        1800, 280
    );

    ctx.restore();

    // Subtle darkening to maintain sprite visibility
    ctx.fillStyle = 'rgba(3, 10, 28, 0.18)';
    ctx.fillRect(0, 0, 900, SCREEN_HEIGHT);
}
