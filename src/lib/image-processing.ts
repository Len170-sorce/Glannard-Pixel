export interface FrameConfig {
  backgroundColor: string;
  textColor: string;
  borderWidth: number;
  gap: number;
  logoText: string;
  tagline: string;
  decoration?: 'hearts' | 'stars' | 'party' | 'none';
  layout?: 'vertical-4' | 'horizontal-2x2' | 'horizontal-3' | 'staggered-horizontal-2x2' | 'staggered-vertical-4';
  backgroundTheme?: 'classic' | 'picnic' | 'beach' | 'cotton-candy' | 'polka-dot' | 'film-dark' | 'film-light';
}

export type PhotoFilter = 'normal' | 'grayscale' | 'sepia' | 'vintage' | 'bright' | 'warm';
export type StickerType = 'none' | 'shades' | 'dog' | 'cat' | 'heart-crown' | 'rabbit' | 'angel' | 'devil' | 'mustache' | 'blushing-star';

/**
 * Loads an image from a URL or base64 string
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
  });
}

/**
 * Composes 4 photos and a frame config into a single photo strip PNG (data URL)
 * Runs entirely on the client side in the browser.
 */
export async function composePhotoStrip(
  photos: string[], // Array of 3 or 4 base64 images
  config: FrameConfig,
  filter: PhotoFilter = 'normal',
  qrCodeUrl?: string, // Optional base64 QR code image to draw on the footer
  stickers?: string[], // Optional array of stickers for each photo
  detections?: (any | null)[], // Optional face detection results
  smoothSkin: boolean = true,
  applyMakeup: boolean = true
): Promise<string> {
  const layout = config.layout || 'vertical-4';
  const numberOfPhotos = layout === 'horizontal-3' ? 3 : 4;
  if (photos.length !== numberOfPhotos) {
    throw new Error(`Composed photo strip requires exactly ${numberOfPhotos} photos for ${layout} layout`);
  }

  // Base configurations
  let width = 800;
  let height = 2300;
  const borderWidth = config.borderWidth || 24;
  const gap = config.gap || 16;
  const footerHeight = 160;

  let imageWidth = 0;
  let imageHeight = 0;

  if (layout === 'vertical-4') {
    width = 800;
    imageWidth = width - borderWidth * 2;
    imageHeight = Math.round(imageWidth * (2 / 3)); // 3:2 landscape aspect ratio
    height = borderWidth + (imageHeight * 4) + (gap * 3) + footerHeight + borderWidth;
  } else if (layout === 'horizontal-3') {
    width = 1200;
    height = 800;
    // 3 side-by-side vertical/portrait photos.
    imageWidth = Math.round((width - borderWidth * 2 - gap * 2) / 3);
    imageHeight = height - borderWidth * 2 - footerHeight;
  } else if (layout === 'horizontal-2x2') {
    width = 1200;
    height = 800;
    const rightBarWidth = 260; // wider bar on the right side for vertical logo/otters
    imageWidth = Math.round((width - borderWidth - rightBarWidth - gap) / 2);
    imageHeight = Math.round((height - borderWidth * 2 - gap) / 2);
  } else if (layout === 'staggered-horizontal-2x2') {
    width = 1200;
    height = 800;
    imageWidth = 464;
    imageHeight = 348; // 4:3 landscape aspect ratio
  } else if (layout === 'staggered-vertical-4') {
    width = 800;
    height = 1200;
    imageWidth = 330;
    imageHeight = 440; // 3:4 portrait aspect ratio
  }

  // Create offscreen canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Could not get 2D context from canvas');
  }

  // 1. Draw frame background (procedural themes or solid color)
  if (config.backgroundTheme === 'picnic') {
    drawPicnicTheme(ctx, width, height, layout);
  } else if (config.backgroundTheme === 'beach') {
    drawBeachTheme(ctx, width, height, layout);
  } else if (config.backgroundTheme === 'cotton-candy') {
    drawCottonCandyCheck(ctx, width, height);
  } else if (config.backgroundTheme === 'polka-dot') {
    drawPolkaDotTheme(ctx, width, height, config.textColor);
  } else if (config.backgroundTheme === 'film-dark') {
    ctx.fillStyle = '#18181B';
    ctx.fillRect(0, 0, width, height);
    drawFilmMarkings(ctx, width, height, true);
  } else if (config.backgroundTheme === 'film-light') {
    ctx.fillStyle = '#FDFDFD';
    ctx.fillRect(0, 0, width, height);
    drawFilmMarkings(ctx, width, height, false);
  } else {
    ctx.fillStyle = config.backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  // 1.5 Draw borders decorations (hearts, stars, party emojis) if set (only for standard vertical-4 strip)
  if (layout === 'vertical-4' && config.decoration && config.decoration !== 'none') {
    drawFrameDecorations(ctx, config.decoration, width, height, borderWidth);
  }

  // 2. Load photos
  const loadedImages = await Promise.all(photos.map(p => loadImage(p)));

  // 3. Draw photos with selected filter
  for (let i = 0; i < numberOfPhotos; i++) {
    const img = loadedImages[i];
    let x = borderWidth;
    let y = borderWidth;

    if (layout === 'vertical-4') {
      x = borderWidth;
      y = borderWidth + i * (imageHeight + gap);
    } else if (layout === 'horizontal-3') {
      x = borderWidth + i * (imageWidth + gap);
      y = borderWidth;
    } else if (layout === 'horizontal-2x2') {
      const col = i % 2;
      const row = Math.floor(i / 2);
      x = borderWidth + col * (imageWidth + gap);
      y = borderWidth + row * (imageHeight + gap);
    } else if (layout === 'staggered-horizontal-2x2') {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const shiftOffset = 100; // shift bottom row rightwards
      const rowShift = row * shiftOffset;
      x = borderWidth + col * (imageWidth + gap) + rowShift;
      y = borderWidth + row * (imageHeight + gap);
    } else if (layout === 'staggered-vertical-4') {
      if (i === 0) {
        x = 50; y = 100;
      } else if (i === 1) {
        x = 420; y = 220;
      } else if (i === 2) {
        x = 50; y = 580;
      } else if (i === 3) {
        x = 420; y = 700;
      }
    }

    // White outline border for beach theme wavy frames
    ctx.save();
    if (config.backgroundTheme === 'beach') {
      drawWavyRect(ctx, x, y, imageWidth, imageHeight, 8, 4);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    
    // Create clipping path
    if (config.backgroundTheme === 'beach') {
      drawWavyRect(ctx, x, y, imageWidth, imageHeight, 8, 4);
    } else {
      // Create a path for rounded corners on the photos to look sleek
      const radius = 8;
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + imageWidth - radius, y);
      ctx.quadraticCurveTo(x + imageWidth, y, x + imageWidth, y + radius);
      ctx.lineTo(x + imageWidth, y + imageHeight - radius);
      ctx.quadraticCurveTo(x + imageWidth, y + imageHeight, x + imageWidth - radius, y + imageHeight);
      ctx.lineTo(x + radius, y + imageHeight);
      ctx.quadraticCurveTo(x, y + imageHeight, x, y + imageHeight - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }
    ctx.clip();

    // Apply Filter
    applyCanvasFilter(ctx, filter);

    // Draw the image. Crop it center-proportionally.
    const imgRatio = img.width / img.height;
    const targetRatio = imageWidth / imageHeight;
    
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    
    if (imgRatio > targetRatio) {
      // Image is wider than target ratio: crop sides
      sw = img.height * targetRatio;
      sx = (img.width - sw) / 2;
    } else if (imgRatio < targetRatio) {
      // Image is taller than target ratio: crop top/bottom
      sh = img.width / targetRatio;
      sy = (img.height - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, x, y, imageWidth, imageHeight);

    const detection = detections ? detections[i] : null;

    // Apply Skin Smoothing (Beauty Blur)
    if (smoothSkin && detection && detection.length > 0) {
      applySkinSmoothing(ctx, x, y, imageWidth, imageHeight, detection, img, sx, sy, sw, sh);
    }



    ctx.restore();

    // Draw overlay sticker on top of this photo if chosen
    if (stickers && stickers[i] && stickers[i] !== 'none') {
      if (detection && detection.length > 0) {
        drawFaceSticker(ctx, stickers[i] as StickerType, x, y, imageWidth, imageHeight, detection);
      } else {
        drawSticker(ctx, stickers[i] as StickerType, x, y, imageWidth, imageHeight);
      }
    }
  }

  // 4. Draw Footer Branding & Texts
  if (layout === 'horizontal-2x2') {
    const rightBarWidth = 260;
    const cx = width - rightBarWidth / 2;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.textColor;

    // Draw Logo: "Glannard" and "Pixel" stacked
    ctx.font = 'bold 28px "Outfit", "Inter", sans-serif';
    ctx.fillText('Glannard', cx, 170);
    ctx.fillText('Pixel', cx, 215);

    ctx.font = 'normal 14px "Inter", sans-serif';
    ctx.fillStyle = config.textColor + 'CC';
    ctx.fillText('STUDIO BOOTH', cx, 255);

    // Draw QR code if available
    if (qrCodeUrl) {
      try {
        const qrImg = await loadImage(qrCodeUrl);
        const qrSize = 100;
        const qrX = cx - qrSize / 2;
        const qrY = height - borderWidth - qrSize;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#E2E8F0';
        ctx.strokeRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);

        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      } catch (e) {
        console.error('Failed to draw QR in horizontal-2x2:', e);
      }
    }
    ctx.restore();

    // Small subtext under photos
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = config.textColor + 'B3'; // 70% opacity
    ctx.font = 'normal 14px "Inter", sans-serif';
    ctx.fillText('네컷에 담긴 특별한 하루', width - rightBarWidth - gap, height - borderWidth / 2);
    ctx.restore();

  } else if (layout === 'staggered-horizontal-2x2') {
    // Bottom center branding bar for the staggered 2x2 layout
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.textColor;
    ctx.font = 'bold 30px "Outfit", "Inter", sans-serif';
    ctx.fillText(config.logoText, width / 2, height - 44);
    ctx.font = 'normal 16px "Inter", sans-serif';
    ctx.fillStyle = config.textColor + 'CC';
    ctx.fillText(config.tagline, width / 2, height - 18);

    if (qrCodeUrl) {
      try {
        const qrImg = await loadImage(qrCodeUrl);
        const qrSize = 60;
        const qrX = width - borderWidth - qrSize;
        const qrY = height - borderWidth - qrSize;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(qrX - 4, qrY - 4, qrSize + 8, qrSize + 8);
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      } catch (e) {
        console.error('Failed to draw QR in staggered-horizontal-2x2:', e);
      }
    }
    ctx.restore();

  } else if (layout === 'staggered-vertical-4') {
    // Bottom center branding for the staggered vertical 4-shot layout
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.textColor;
    ctx.font = 'bold 30px "Outfit", "Inter", sans-serif';
    ctx.fillText(config.logoText, width / 2, height - 66);
    ctx.font = 'normal 16px "Inter", sans-serif';
    ctx.fillStyle = config.textColor + 'CC';
    ctx.fillText(config.tagline, width / 2, height - 38);

    if (qrCodeUrl) {
      try {
        const qrImg = await loadImage(qrCodeUrl);
        const qrSize = 60;
        const qrX = width - borderWidth - qrSize;
        const qrY = height - borderWidth - qrSize;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(qrX - 4, qrY - 4, qrSize + 8, qrSize + 8);
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      } catch (e) {
        console.error('Failed to draw QR in staggered-vertical-4:', e);
      }
    }
    ctx.restore();

  } else {
    // vertical-4 or horizontal-3 bottom horizontal footer
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = config.textColor;

    let footerCenterY = height - footerHeight / 2;
    if (layout === 'vertical-4') {
      const footerStartY = borderWidth + (imageHeight * 4) + (gap * 3);
      footerCenterY = footerStartY + (footerHeight / 2);
    } else {
      const footerStartY = borderWidth + imageHeight + gap;
      footerCenterY = footerStartY + (footerHeight / 2);

      // Top text centered above middle slot for horizontal-3 layout
      ctx.save();
      ctx.font = 'normal 14px "Inter", sans-serif';
      ctx.fillStyle = config.textColor + 'B3'; // 70% opacity
      ctx.fillText('네컷에 담긴 특별한 하루', width / 2, borderWidth / 2);
      ctx.restore();
    }

    if (qrCodeUrl) {
      try {
        const qrImg = await loadImage(qrCodeUrl);
        const qrSize = 100;
        const qrX = width - borderWidth - qrSize;
        const qrY = (layout === 'vertical-4' ? borderWidth + (imageHeight * 4) + (gap * 3) : borderWidth + imageHeight + gap) + (footerHeight - qrSize) / 2;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#E2E8F0';
        ctx.strokeRect(qrX - 6, qrY - 6, qrSize + 12, qrSize + 12);

        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

        // Align text left of QR
        ctx.textAlign = 'left';
        const textX = borderWidth + 20;
        ctx.font = 'bold 36px "Outfit", "Inter", sans-serif';
        ctx.fillText(config.logoText, textX, footerCenterY - 20);

        ctx.font = 'normal 18px "Inter", sans-serif';
        ctx.fillStyle = config.textColor + 'CC';
        ctx.fillText(config.tagline, textX, footerCenterY + 20);
      } catch (e) {
        console.error('Failed to draw QR code on canvas:', e);
        drawCenteredFooter(ctx, config, width, footerCenterY);
      }
    } else {
      drawCenteredFooter(ctx, config, width, footerCenterY);
    }
    ctx.restore();
  }

  // Return base64 png
  return canvas.toDataURL('image/png');
}

function drawCenteredFooter(ctx: CanvasRenderingContext2D, config: FrameConfig, width: number, centerY: number) {
  // Draw Logo Text
  ctx.font = 'bold 38px "Outfit", "Inter", sans-serif';
  ctx.fillText(config.logoText, width / 2, centerY - 22);

  // Draw Tagline
  ctx.font = 'normal 18px "Inter", sans-serif';
  ctx.fillStyle = config.textColor + 'CC'; // 80% opacity
  ctx.fillText(config.tagline, width / 2, centerY + 22);
}

function applyCanvasFilter(ctx: CanvasRenderingContext2D, filter: PhotoFilter) {
  switch (filter) {
    case 'grayscale':
      ctx.filter = 'grayscale(100%) contrast(110%)';
      break;
    case 'sepia':
      ctx.filter = 'sepia(100%) contrast(95%) brightness(95%)';
      break;
    case 'vintage':
      ctx.filter = 'sepia(40%) contrast(120%) saturate(80%) hue-rotate(-10deg)';
      break;
    case 'bright':
      ctx.filter = 'brightness(110%) contrast(105%) saturate(105%)';
      break;
    case 'warm':
      ctx.filter = 'saturate(110%) sepia(20%) hue-rotate(5deg) brightness(102%)';
      break;
    case 'normal':
    default:
      ctx.filter = 'none';
      break;
  }
}

/**
 * Draws decorative elements down the left and right border tracks
 */
export function drawFrameDecorations(
  ctx: CanvasRenderingContext2D,
  type: 'hearts' | 'stars' | 'party' | 'none',
  width: number,
  height: number,
  borderWidth: number
) {
  ctx.save();
  ctx.font = '24px "Outfit", "Inter", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const leftX = borderWidth / 2;
  const rightX = width - borderWidth / 2;
  const spacing = 180;
  
  if (type === 'hearts') {
    for (let y = borderWidth * 2; y < height - 140; y += spacing) {
      const emoji = (Math.floor(y / spacing) % 2 === 0) ? '❤️' : '💖';
      ctx.fillText(emoji, leftX, y);
      ctx.fillText(emoji, rightX, y);
    }
  } else if (type === 'stars') {
    for (let y = borderWidth * 2; y < height - 140; y += spacing) {
      const emoji = (Math.floor(y / spacing) % 2 === 0) ? '⭐' : '✨';
      ctx.fillText(emoji, leftX, y);
      ctx.fillText(emoji, rightX, y);
    }
  } else if (type === 'party') {
    for (let y = borderWidth * 2; y < height - 140; y += spacing) {
      const emoji = (Math.floor(y / spacing) % 2 === 0) ? '🎉' : '🎈';
      ctx.fillText(emoji, leftX, y);
      ctx.fillText(emoji, rightX, y);
    }
  }

  ctx.restore();
}

// Landmark Indices for FaceMesh
const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377,
  152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109
];

const LEFT_EYE_INDICES = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
const RIGHT_EYE_INDICES = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];

const LIPS_OUTER_INDICES = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 
  308, 324, 318, 402, 317, 14, 87, 178, 88, 95, 185, 
  40, 39, 37, 0, 267, 269, 270, 291
];

const LIPS_INNER_INDICES = [
  78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 
  308, 415, 310, 311, 312, 13, 82, 81, 80, 191
];

function drawBeautyMaskPath(ctx: CanvasRenderingContext2D, xStart: number, yStart: number, w: number, h: number, landmarks: any[]) {
  ctx.beginPath();
  
  // 1. Face Oval outline
  const p0 = landmarks[FACE_OVAL_INDICES[0]];
  ctx.moveTo(xStart + p0.x * w, yStart + p0.y * h);
  for (let j = 1; j < FACE_OVAL_INDICES.length; j++) {
    const p = landmarks[FACE_OVAL_INDICES[j]];
    ctx.lineTo(xStart + p.x * w, yStart + p.y * h);
  }
  ctx.closePath();

  // 2. Left Eye hole (creates mask cut-outs)
  const le0 = landmarks[LEFT_EYE_INDICES[0]];
  ctx.moveTo(xStart + le0.x * w, yStart + le0.y * h);
  for (let j = 1; j < LEFT_EYE_INDICES.length; j++) {
    const p = landmarks[LEFT_EYE_INDICES[j]];
    ctx.lineTo(xStart + p.x * w, yStart + p.y * h);
  }
  ctx.closePath();

  // 3. Right Eye hole
  const re0 = landmarks[RIGHT_EYE_INDICES[0]];
  ctx.moveTo(xStart + re0.x * w, yStart + re0.y * h);
  for (let j = 1; j < RIGHT_EYE_INDICES.length; j++) {
    const p = landmarks[RIGHT_EYE_INDICES[j]];
    ctx.lineTo(xStart + p.x * w, yStart + p.y * h);
  }
  ctx.closePath();

  // 4. Lips hole
  const li0 = landmarks[LIPS_OUTER_INDICES[0]];
  ctx.moveTo(xStart + li0.x * w, yStart + li0.y * h);
  for (let j = 1; j < LIPS_OUTER_INDICES.length; j++) {
    const p = landmarks[LIPS_OUTER_INDICES[j]];
    ctx.lineTo(xStart + p.x * w, yStart + p.y * h);
  }
  ctx.closePath();
}

function applySkinSmoothing(
  ctx: CanvasRenderingContext2D,
  xStart: number,
  yStart: number,
  w: number,
  h: number,
  landmarks: any[],
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number
) {
  ctx.save();
  drawBeautyMaskPath(ctx, xStart, yStart, w, h, landmarks);
  ctx.clip('evenodd');
  
  // Overlay slightly blurred, slightly brightened skin to soften details
  ctx.filter = 'blur(6px) brightness(101.5%) contrast(98.5%)';
  ctx.globalAlpha = 0.55; // 55% blend for natural smoothing
  ctx.drawImage(img, sx, sy, sw, sh, xStart, yStart, w, h);
  ctx.restore();
}

function applyMakeupOverlay(
  ctx: CanvasRenderingContext2D,
  xStart: number,
  yStart: number,
  w: number,
  h: number,
  landmarks: any[]
) {
  // 1. Blush
  const leftCheek = landmarks[280];
  const rightCheek = landmarks[50];
  
  // Calculate eye distance to determine blush scale
  const rx = landmarks[33].x * w;
  const ry = landmarks[33].y * h;
  const lx = landmarks[263].x * w;
  const ly = landmarks[263].y * h;
  const dx = lx - rx;
  const dy = ly - ry;
  const eyeDistance = Math.sqrt(dx * dx + dy * dy);
  const blushRadius = eyeDistance * 0.35;

  ctx.save();
  
  // Left cheek blush
  const lcx = xStart + leftCheek.x * w;
  const lcy = yStart + leftCheek.y * h;
  let gradL = ctx.createRadialGradient(lcx, lcy, 0, lcx, lcy, blushRadius);
  gradL.addColorStop(0, 'rgba(251, 113, 133, 0.35)'); // Cute rose pink blush
  gradL.addColorStop(1, 'rgba(251, 113, 133, 0)');
  ctx.fillStyle = gradL;
  ctx.beginPath();
  ctx.arc(lcx, lcy, blushRadius, 0, Math.PI * 2);
  ctx.fill();

  // Right cheek blush
  const rcx = xStart + rightCheek.x * w;
  const rcy = yStart + rightCheek.y * h;
  let gradR = ctx.createRadialGradient(rcx, rcy, 0, rcx, rcy, blushRadius);
  gradR.addColorStop(0, 'rgba(251, 113, 133, 0.35)');
  gradR.addColorStop(1, 'rgba(251, 113, 133, 0)');
  ctx.fillStyle = gradR;
  ctx.beginPath();
  ctx.arc(rcx, rcy, blushRadius, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();

  // 2. Lipstick (pink/red gloss overlay)
  ctx.save();
  ctx.beginPath();
  const li0 = landmarks[LIPS_OUTER_INDICES[0]];
  ctx.moveTo(xStart + li0.x * w, yStart + li0.y * h);
  for (let j = 1; j < LIPS_OUTER_INDICES.length; j++) {
    const p = landmarks[LIPS_OUTER_INDICES[j]];
    ctx.lineTo(xStart + p.x * w, yStart + p.y * h);
  }
  ctx.closePath();

  const lii0 = landmarks[LIPS_INNER_INDICES[0]];
  ctx.moveTo(xStart + lii0.x * w, yStart + lii0.y * h);
  for (let j = 1; j < LIPS_INNER_INDICES.length; j++) {
    const p = landmarks[LIPS_INNER_INDICES[j]];
    ctx.lineTo(xStart + p.x * w, yStart + p.y * h);
  }
  ctx.closePath();

  ctx.clip('evenodd');
  
  ctx.fillStyle = 'rgba(236, 72, 153, 0.35)'; // Hot pink lipstick
  ctx.fillRect(xStart, yStart, w, h);
  ctx.restore();
}

/**
 * Draws a static fallback sticker overlay (centered in bounding box)
 */
export function drawSticker(
  ctx: CanvasRenderingContext2D,
  type: StickerType,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (type === 'shades') {
    ctx.font = `${Math.round(w * 0.2)}px Arial`;
    ctx.fillText('🕶️', cx, cy - h * 0.05);
  } 
  else if (type === 'dog') {
    ctx.font = `${Math.round(w * 0.25)}px Arial`;
    ctx.fillText('🐶', cx, cy);
  }
  else if (type === 'cat') {
    ctx.font = `${Math.round(w * 0.25)}px Arial`;
    ctx.fillText('🐱', cx, cy);
  }
  else if (type === 'heart-crown') {
    ctx.font = `${Math.round(w * 0.22)}px Arial`;
    ctx.fillText('👑', cx, cy - h * 0.25);
    ctx.font = `${Math.round(w * 0.14)}px Arial`;
    ctx.fillText('💖', cx, cy - h * 0.12);
  }
  else if (type === 'rabbit') {
    ctx.font = `${Math.round(w * 0.25)}px Arial`;
    ctx.fillText('🐰', cx, cy);
  }
  else if (type === 'angel') {
    ctx.font = `${Math.round(w * 0.22)}px Arial`;
    ctx.fillText('😇', cx, cy);
  }
  else if (type === 'devil') {
    ctx.font = `${Math.round(w * 0.22)}px Arial`;
    ctx.fillText('😈', cx, cy);
  }
  else if (type === 'mustache') {
    ctx.font = `${Math.round(w * 0.18)}px Arial`;
    ctx.fillText('👨', cx, cy);
  }
  else if (type === 'blushing-star') {
    ctx.font = `${Math.round(w * 0.18)}px Arial`;
    ctx.fillText('✨', cx, cy);
  }

  ctx.restore();
}

/**
 * Draws a sticker overlay dynamically fitted to 468 face landmarks
 */
export function drawFaceSticker(
  ctx: CanvasRenderingContext2D,
  type: StickerType,
  xStart: number,
  yStart: number,
  w: number,
  h: number,
  landmarks: any[]
) {
  if (!landmarks || landmarks.length < 150) {
    drawSticker(ctx, type, xStart, yStart, w, h);
    return;
  }

  // Calculate eye distance and midpoint for scaling and rotation
  const px0 = xStart + landmarks[33].x * w;
  const py0 = yStart + landmarks[33].y * h;
  const px1 = xStart + landmarks[263].x * w;
  const py1 = yStart + landmarks[263].y * h;
  
  const cx = (px0 + px1) / 2;
  const cy = (py0 + py1) / 2;

  const dx = px1 - px0;
  const dy = py1 - py0;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const ang = Math.atan2(dy, dx);

  const noseX = xStart + landmarks[4].x * w;
  const noseY = yStart + landmarks[4].y * h;
  const foreheadX = xStart + landmarks[10].x * w;
  const foreheadY = yStart + landmarks[10].y * h;

  ctx.save();

  if (type === 'shades') {
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    
    // Draw designer sunglasses with realistic reflections
    const lensW = dist * 0.95;
    const lensH = dist * 0.55;
    const bridgeGap = dist * 0.2;

    // Lens shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = dist * 0.1;
    ctx.shadowOffsetY = dist * 0.05;

    // Sunglasses frame
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2.5, dist * 0.06);

    // Draw Left Lens
    ctx.beginPath();
    ctx.roundRect(-lensW - bridgeGap/2, -lensH/2, lensW, lensH, [4, 4, 15, 15]);
    ctx.fill();
    ctx.stroke();

    // Draw Right Lens
    ctx.beginPath();
    ctx.roundRect(bridgeGap/2, -lensH/2, lensW, lensH, [4, 4, 15, 15]);
    ctx.fill();
    ctx.stroke();

    // Bridge connection
    ctx.beginPath();
    ctx.moveTo(-bridgeGap/2 - 2, 0);
    ctx.lineTo(bridgeGap/2 + 2, 0);
    ctx.lineWidth = dist * 0.16;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();

    // Glare reflections
    ctx.shadowColor = 'transparent'; // Reset shadow for gloss
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.ellipse(-lensW/2 - bridgeGap/2, -lensH/6, dist * 0.16, dist * 0.08, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(lensW/2 + bridgeGap/2, -lensH/6, dist * 0.16, dist * 0.08, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  }
  else if (type === 'dog') {
    // 1. Snout centered on Nose Tip
    ctx.restore();
    ctx.save();
    ctx.translate(noseX, noseY);
    ctx.rotate(ang);

    const size = dist * 0.5;

    // Draw Snout Mound
    ctx.fillStyle = '#FAFAFA';
    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, size * 0.05, size, size * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw Snout Nose (Black Dog Nose)
    ctx.fillStyle = '#18181B';
    ctx.beginPath();
    ctx.roundRect(-size * 0.45, -size * 0.38, size * 0.9, size * 0.58, [6, 6, 12, 12]);
    ctx.fill();

    // Snout highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-size * 0.12, -size * 0.2, size * 0.15, size * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tongue sticking out
    ctx.fillStyle = '#FB7185'; // bright pink
    ctx.beginPath();
    ctx.roundRect(-size * 0.22, size * 0.22, size * 0.44, size * 0.52, [0, 0, 12, 12]);
    ctx.fill();
    ctx.strokeStyle = '#E11D48';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Tongue center line
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.moveTo(0, size * 0.22);
    ctx.lineTo(0, size * 0.58);
    ctx.stroke();

    ctx.restore();
    ctx.save();

    // 2. Ears positioned above eyes midpoint
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    // Left floppy ear
    ctx.fillStyle = '#854D0E'; // brown
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-dist * 1.45, -dist * 1.55, dist * 0.52, dist * 1.35, [16, 16, 24, 24]);
    ctx.fill();
    ctx.stroke();
    // Inner left pink ear
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.roundRect(-dist * 1.35, -dist * 1.35, dist * 0.32, dist * 0.95, [10, 10, 16, 16]);
    ctx.fill();

    // Right floppy ear
    ctx.fillStyle = '#854D0E';
    ctx.beginPath();
    ctx.roundRect(dist * 0.93, -dist * 1.55, dist * 0.52, dist * 1.35, [16, 16, 24, 24]);
    ctx.fill();
    ctx.stroke();
    // Inner right pink ear
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.roundRect(dist * 1.03, -dist * 1.35, dist * 0.32, dist * 0.95, [10, 10, 16, 16]);
    ctx.fill();
  }
  else if (type === 'cat') {
    // 1. Ears centered on eyes midpoint
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    const earW = dist * 0.55;
    const earH = dist * 0.75;

    // Left pointed ear
    ctx.fillStyle = '#475569'; // slate
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-dist * 0.95, -dist * 1.15);
    ctx.lineTo(-dist * 0.95 - earW/2, -dist * 1.15 - earH);
    ctx.lineTo(-dist * 0.95 + earW/2, -dist * 1.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left inner ear (pink)
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.moveTo(-dist * 0.95, -dist * 1.15);
    ctx.lineTo(-dist * 0.95 - earW * 0.28, -dist * 1.15 - earH * 0.68);
    ctx.lineTo(-dist * 0.95 + earW * 0.28, -dist * 1.15);
    ctx.closePath();
    ctx.fill();

    // Right pointed ear
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(dist * 0.95, -dist * 1.15);
    ctx.lineTo(dist * 0.95 - earW/2, -dist * 1.15);
    ctx.lineTo(dist * 0.95 + earW/2, -dist * 1.15 - earH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right inner ear (pink)
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.moveTo(dist * 0.95, -dist * 1.15);
    ctx.lineTo(dist * 0.95 - earW * 0.28, -dist * 1.15);
    ctx.lineTo(dist * 0.95 + earW * 0.28, -dist * 1.15 - earH * 0.68);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.save();

    // 2. Whiskers centered on nose tip
    ctx.translate(noseX, noseY);
    ctx.rotate(ang);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = Math.max(2.5, dist * 0.05);
    ctx.lineCap = 'round';

    // Left whiskers
    ctx.beginPath();
    ctx.moveTo(-dist * 0.2, -dist * 0.05);
    ctx.lineTo(-dist * 1.15, -dist * 0.25);
    ctx.moveTo(-dist * 0.2, 0);
    ctx.lineTo(-dist * 1.3, 0);
    ctx.moveTo(-dist * 0.2, dist * 0.05);
    ctx.lineTo(-dist * 1.15, dist * 0.25);
    ctx.stroke();

    // Right whiskers
    ctx.beginPath();
    ctx.moveTo(dist * 0.2, -dist * 0.05);
    ctx.lineTo(dist * 1.15, -dist * 0.25);
    ctx.moveTo(dist * 0.2, 0);
    ctx.lineTo(dist * 1.3, 0);
    ctx.moveTo(dist * 0.2, dist * 0.05);
    ctx.lineTo(dist * 1.15, dist * 0.25);
    ctx.stroke();
  }
  else if (type === 'heart-crown') {
    ctx.translate(foreheadX, foreheadY);
    ctx.rotate(ang);

    // Floating Crown emojis + Hearts
    ctx.font = `${Math.round(dist * 0.82)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw Crown
    ctx.fillText('👑', 0, -dist * 0.7);

    // Hearts around
    ctx.font = `${Math.round(dist * 0.55)}px Arial`;
    ctx.fillText('💖', -dist * 0.75, -dist * 0.45);
    ctx.fillText('❤️', 0, -dist * 0.1);
    ctx.fillText('💖', dist * 0.75, -dist * 0.45);
  }
  else if (type === 'rabbit') {
    // 1. Long Bunny Ears above forehead
    ctx.translate(foreheadX, foreheadY);
    ctx.rotate(ang);

    const earW = dist * 0.5;
    const earH = dist * 1.7; // Long ears

    // Left Ear shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
    ctx.shadowBlur = dist * 0.1;

    // Draw Left Ear
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-dist * 0.65, -dist * 0.6 - earH, earW, earH, [30, 30, 10, 10]);
    ctx.fill();
    ctx.stroke();

    // Left Inner Ear (Pink)
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.roundRect(-dist * 0.55, -dist * 0.5 - earH * 0.9, earW * 0.6, earH * 0.8, [20, 20, 8, 8]);
    ctx.fill();

    // Draw Right Ear (Slightly folded for cuteness!)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(dist * 0.15, -dist * 0.6 - earH, earW, earH, [30, 30, 10, 10]);
    ctx.fill();
    ctx.stroke();

    // Right Inner Ear (Pink)
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.roundRect(dist * 0.25, -dist * 0.5 - earH * 0.9, earW * 0.6, earH * 0.8, [20, 20, 8, 8]);
    ctx.fill();

    ctx.restore();
    ctx.save();

    // 2. Bunny Pink Heart Nose centered at Nose Tip
    ctx.translate(noseX, noseY);
    ctx.rotate(ang);
    ctx.fillStyle = '#FB7185';
    ctx.shadowColor = 'rgba(251, 113, 133, 0.4)';
    ctx.shadowBlur = 4;
    
    // Draw heart nose
    const heartSize = dist * 0.22;
    ctx.beginPath();
    ctx.moveTo(0, heartSize * 0.2);
    ctx.bezierCurveTo(-heartSize/2, -heartSize/2, -heartSize, -heartSize/3, 0, heartSize);
    ctx.bezierCurveTo(heartSize, -heartSize/3, heartSize/2, -heartSize/2, 0, heartSize * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  else if (type === 'angel') {
    ctx.translate(foreheadX, foreheadY - dist * 0.8);
    ctx.rotate(ang);

    // Glowing Halo Ring (glowing yellow ellipse)
    ctx.shadowColor = '#FDE047'; // bright yellow neon
    ctx.shadowBlur = dist * 0.4;
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = Math.max(3, dist * 0.09);

    ctx.beginPath();
    ctx.ellipse(0, 0, dist * 0.8, dist * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Draw some little sparkles floating
    ctx.shadowBlur = 0; // reset shadow
    ctx.font = `${Math.round(dist * 0.38)}px Arial`;
    ctx.fillText('✨', -dist * 0.9, -dist * 0.3);
    ctx.fillText('✨', dist * 0.9, -dist * 0.3);
  }
  else if (type === 'devil') {
    // Draw two glowing red horns anchored at forehead boundaries
    const templeR = landmarks[67];
    const templeL = landmarks[297];

    const rxPoint = xStart + templeR.x * w;
    const ryPoint = yStart + templeR.y * h;
    const lxPoint = xStart + templeL.x * w;
    const lyPoint = yStart + templeL.y * h;

    ctx.restore();
    ctx.save();

    // Glowing Red Shadow
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = dist * 0.35;
    ctx.fillStyle = '#DC2626'; // Red horns
    ctx.strokeStyle = '#FEE2E2';
    ctx.lineWidth = 1.5;

    // Draw Left Horn
    ctx.save();
    ctx.translate(lxPoint, lyPoint);
    ctx.rotate(ang - 0.2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-dist * 0.3, -dist * 0.4, -dist * 0.3, -dist * 0.9, -dist * 0.1, -dist * 0.95);
    ctx.bezierCurveTo(0, -dist * 0.8, dist * 0.1, -dist * 0.3, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw Right Horn
    ctx.save();
    ctx.translate(rxPoint, ryPoint);
    ctx.rotate(ang + 0.2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dist * 0.3, -dist * 0.4, dist * 0.3, -dist * 0.9, dist * 0.1, -dist * 0.95);
    ctx.bezierCurveTo(0, -dist * 0.8, -dist * 0.1, -dist * 0.3, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  else if (type === 'mustache') {
    // Mustache centered at septum point (around index 164 / under nose)
    const mouthUpper = landmarks[164] || landmarks[4];
    const mx = xStart + mouthUpper.x * w;
    const my = yStart + mouthUpper.y * h;

    ctx.translate(mx, my + dist * 0.1);
    ctx.rotate(ang);

    const mustW = dist * 0.9;
    const mustH = dist * 0.26;

    // Draw classic retro mustache path
    ctx.fillStyle = '#18181B'; // Charcoal black
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 4;
    ctx.beginPath();
    
    // Left curl
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-mustW * 0.3, -mustH * 0.5, -mustW * 0.8, mustH * 0.1, -mustW, -mustH * 0.2);
    ctx.bezierCurveTo(-mustW * 0.9, mustH * 0.8, -mustW * 0.3, mustH * 0.9, 0, mustH * 0.2);
    
    // Right curl
    ctx.bezierCurveTo(mustW * 0.3, mustH * 0.9, mustW * 0.9, mustH * 0.8, mustW, -mustH * 0.2);
    ctx.bezierCurveTo(mustW * 0.8, mustH * 0.1, mustW * 0.3, -mustH * 0.5, 0, 0);
    
    ctx.closePath();
    ctx.fill();
  }
  else if (type === 'blushing-star') {
    // 1. Draw glowing blush under eyes
    const blushR = landmarks[50];
    const blushL = landmarks[280];

    const blushRadius = dist * 0.3;

    ctx.fillStyle = 'rgba(251, 113, 133, 0.4)';
    ctx.beginPath();
    ctx.arc(xStart + blushL.x * w, yStart + (blushL.y + 0.05) * h, blushRadius, 0, Math.PI * 2);
    ctx.arc(xStart + blushR.x * w, yStart + (blushR.y + 0.05) * h, blushRadius, 0, Math.PI * 2);
    ctx.fill();

    // 2. Draw yellow sparkles/stars on cheeks
    ctx.font = `${Math.round(dist * 0.38)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⭐', xStart + blushL.x * w, yStart + (blushL.y + 0.03) * h);
    ctx.fillText('⭐', xStart + blushR.x * w, yStart + (blushR.y + 0.03) * h);
  }

  ctx.restore();
}

/**
 * Draws a cute rectangle with wavy boundaries for the beach photo frames
 */
export function drawWavyRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  waveCount: number = 8,
  amplitude: number = 4
) {
  ctx.beginPath();
  
  // Top edge
  ctx.moveTo(x, y);
  for (let i = 0; i <= waveCount; i++) {
    const targetX = x + (w * i) / waveCount;
    const midX = x + (w * (i - 0.5)) / waveCount;
    const waveY = y + Math.sin((i - 0.5) * Math.PI) * amplitude;
    ctx.quadraticCurveTo(midX, waveY, targetX, y);
  }

  // Right edge
  for (let i = 0; i <= waveCount; i++) {
    const targetY = y + (h * i) / waveCount;
    const midY = y + (h * (i - 0.5)) / waveCount;
    const waveX = x + w + Math.sin((i - 0.5) * Math.PI) * amplitude;
    ctx.quadraticCurveTo(waveX, midY, x + w, targetY);
  }

  // Bottom edge (right to left)
  for (let i = waveCount; i >= 0; i--) {
    const targetX = x + (w * i) / waveCount;
    const midX = x + (w * (i + 0.5)) / waveCount;
    const waveY = y + h + Math.sin((i + 0.5) * Math.PI) * amplitude;
    ctx.quadraticCurveTo(midX, waveY, targetX, y + h);
  }

  // Left edge (bottom to top)
  for (let i = waveCount; i >= 0; i--) {
    const targetY = y + (h * i) / waveCount;
    const midY = y + (h * (i + 0.5)) / waveCount;
    const waveX = x + Math.sin((i + 0.5) * Math.PI) * amplitude;
    ctx.quadraticCurveTo(waveX, midY, x, targetY);
  }
  
  ctx.closePath();
}

/**
 * Draws a cute speech bubble with rounded corners and pointer
 */
export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  pointerDirection: 'left' | 'right' | 'bottom'
) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2.5;

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Draw bubble pointer
  ctx.beginPath();
  if (pointerDirection === 'left') {
    ctx.moveTo(x, y + h * 0.4);
    ctx.lineTo(x - 12, y + h * 0.5);
    ctx.lineTo(x, y + h * 0.6);
  } else if (pointerDirection === 'right') {
    ctx.moveTo(x + w, y + h * 0.4);
    ctx.lineTo(x + w + 12, y + h * 0.5);
    ctx.lineTo(x + w, y + h * 0.6);
  } else {
    ctx.moveTo(x + w * 0.45, y + h);
    ctx.lineTo(x + w * 0.5, y + h + 12);
    ctx.lineTo(x + w * 0.55, y + h);
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 14px "Outfit", "Inter", sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

/**
 * Draws a cute vector otter based on the selected pose option
 */
export function drawOtter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  rotation: number,
  pose: 'standing' | 'lying' | 'swimming' | 'tube' | 'hugging'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.scale(scale, scale);

  const bodyColor = '#C8B097';
  const lighterBodyColor = '#EFE6DD';
  const cheekColor = 'rgba(251, 113, 133, 0.65)';
  const strokeColor = '#3A2718';
  
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pose === 'standing') {
    // Tail
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-15, 30, 9, 20, Math.PI / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 10, 22, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly
    ctx.fillStyle = lighterBodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 12, 14, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Feet
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-12, 40, 8, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(12, 40, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Arms
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-17, 4, 7, 11, Math.PI / 4, 0, Math.PI * 2);
    ctx.ellipse(17, 4, 7, 11, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flower Stem & Tulip
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(9, 2);
    ctx.lineTo(9, -8);
    ctx.stroke();
    
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.arc(9, -11, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#FAFAFA';
    ctx.beginPath();
    ctx.arc(0, -22, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-15, -34, 5, 0, Math.PI * 2);
    ctx.arc(15, -34, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(-6, -24, 2.2, 0, Math.PI * 2);
    ctx.arc(6, -24, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.beginPath();
    ctx.ellipse(0, -20, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-3, -16.5);
    ctx.quadraticCurveTo(0, -14.5, 3, -16.5);
    ctx.stroke();

    // Blush
    ctx.fillStyle = cheekColor;
    ctx.beginPath();
    ctx.arc(-11, -20, 3.2, 0, Math.PI * 2);
    ctx.arc(11, -20, 3.2, 0, Math.PI * 2);
    ctx.fill();

  } else if (pose === 'lying') {
    // Tail
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(32, 12, 6, 18, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 6, 33, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Feet
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-26, 13, 6, 8, Math.PI / 4, 0, Math.PI * 2);
    ctx.ellipse(-22, 17, 6, 8, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#FAFAFA';
    ctx.beginPath();
    ctx.arc(20, -5, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(16, -18, 4.5, 0, Math.PI * 2);
    ctx.arc(28, -15, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleeping Eyes
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(12, -7, 2.5, Math.PI, 0, false);
    ctx.arc(22, -7, 2.5, Math.PI, 0, false);
    ctx.stroke();

    // Nose
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.ellipse(17, -4, 2.8, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blush
    ctx.fillStyle = cheekColor;
    ctx.beginPath();
    ctx.arc(9, -3, 2.8, 0, Math.PI * 2);
    ctx.arc(24, -3, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Paws folded
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-4, -5, 5, 8, -Math.PI / 6, 0, Math.PI * 2);
    ctx.ellipse(5, -5, 5, 8, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

  } else if (pose === 'swimming') {
    // Water ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-22, 10, 16, 0, Math.PI * 2);
    ctx.stroke();

    // Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 31, 17, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#FAFAFA';
    ctx.beginPath();
    ctx.arc(-22, -6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-26, -18, 4.5, 0, Math.PI * 2);
    ctx.arc(-16, -18, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Paws with Starfish
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -4, 4.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Starfish
    ctx.fillStyle = '#FF7A5C';
    ctx.beginPath();
    ctx.arc(6, -7, 5, 0, Math.PI * 2);
    ctx.fill();

    // Tail
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(28, 8, 5.5, 16, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes & Nose
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(-26, -8, 2, 0, Math.PI * 2);
    ctx.arc(-18, -8, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(-22, -5, 2.5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cheekColor;
    ctx.beginPath();
    ctx.arc(-29, -5, 2.5, 0, Math.PI * 2);
    ctx.arc(-15, -5, 2.5, 0, Math.PI * 2);
    ctx.fill();

  } else if (pose === 'tube') {
    // Back half of float tube
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.ellipse(0, 10, 30, 16, 0, 0, Math.PI, true);
    ctx.fill();
    ctx.stroke();

    // Otter Head popping out
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -6, 19, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FAFAFA';
    ctx.beginPath();
    ctx.arc(0, -12, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ears
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-11, -22, 4.5, 0, Math.PI * 2);
    ctx.arc(11, -22, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face details
    ctx.fillStyle = strokeColor;
    ctx.beginPath();
    ctx.arc(-5, -13, 2, 0, Math.PI * 2);
    ctx.arc(5, -13, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -10, 2.5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blush
    ctx.fillStyle = cheekColor;
    ctx.beginPath();
    ctx.arc(-9, -10, 2.5, 0, Math.PI * 2);
    ctx.arc(9, -10, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Front half of float tube
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, 10, 30, 16, 0, 0, Math.PI, false);
    ctx.fill();
    ctx.stroke();

    // White stripes
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0, 10, 30, 16, 0, Math.PI * 0.1, Math.PI * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 10, 30, 16, 0, Math.PI * 0.6, Math.PI * 0.9);
    ctx.stroke();

    // Paws
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(-14, 5, 5, 8, Math.PI / 6, 0, Math.PI * 2);
    ctx.ellipse(14, 5, 5, 8, -Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

  } else if (pose === 'hugging') {
    ctx.save();
    ctx.translate(-16, 6);
    drawOtter(ctx, 0, 0, 0.78, -0.12, 'standing');
    ctx.restore();

    ctx.save();
    ctx.translate(16, 6);
    ctx.scale(-1, 1);
    drawOtter(ctx, 0, 0, 0.78, -0.12, 'standing');
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders the vector elements of the Picnic theme
 */
export function drawPicnicTheme(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layout: string
) {
  // Warm background
  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(0, 0, width, height);

  // Draw Checkers
  ctx.fillStyle = '#FDF0CD';
  const size = 32;
  for (let x = 0; x < width; x += size * 2) {
    for (let y = 0; y < height; y += size * 2) {
      ctx.fillRect(x, y, size, size);
      ctx.fillRect(x + size, y + size, size, size);
    }
  }

  // Draw Picnic Ornaments
  if (layout === 'vertical-4') {
    // Speech Bubble Top
    drawSpeechBubble(ctx, width / 2 - 100, 10, 200, 34, '너랑 노는게 제일 재미있어', 'bottom');

    // Speech Bubble Bottom
    drawSpeechBubble(ctx, width / 2 - 105, height - 190, 210, 34, '내일도 우리 또 같이 놀자!', 'bottom');

    // Paws / Otters on margins
    drawOtter(ctx, 36, 120, 0.62, 0.1, 'standing');
    drawOtter(ctx, width - 36, height - 600, 0.62, -0.1, 'standing');

    // Hugging otters at the bottom
    drawOtter(ctx, width / 2, height - 90, 0.9, 0, 'hugging');

  } else if (layout === 'horizontal-2x2') {
    const rightBarWidth = 260;
    const cx = width - rightBarWidth / 2;

    // Draw bubbles
    drawSpeechBubble(ctx, cx - 100, 75, 200, 34, '너랑 노는게 제일 재미있어', 'left');
    drawSpeechBubble(ctx, cx - 105, 315, 210, 34, '내일도 우리 또 같이 놀자!', 'left');

    // Lying otter
    drawOtter(ctx, cx, 460, 0.95, 0, 'lying');

    // standing/hugging otters
    drawOtter(ctx, cx, 630, 0.85, 0, 'standing');
    
    // Draw small picnic basket decoration
    ctx.save();
    ctx.translate(cx - 50, 650);
    // Draw basket base
    ctx.fillStyle = '#A76F40';
    ctx.beginPath();
    ctx.roundRect(0, 0, 34, 22, [2, 2, 8, 8]);
    ctx.fill();
    ctx.strokeStyle = '#3A2718';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Cross hatches
    ctx.strokeStyle = '#6D3F1A';
    ctx.lineWidth = 1;
    for (let i = 5; i < 30; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 22);
      ctx.stroke();
    }
    // Red cloth spilling out
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.quadraticCurveTo(17, -10, 29, 0);
    ctx.closePath();
    ctx.fill();
    // Handle
    ctx.strokeStyle = '#3A2718';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(17, 0, 14, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Renders the vector elements of the Beach theme
 */
export function drawBeachTheme(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layout: string
) {
  ctx.save();

  if (layout === 'vertical-4') {
    // Sand top part
    ctx.fillStyle = '#F5EBE6';
    ctx.fillRect(0, 0, width, 1050);

    // Ocean water bottom part (gradient)
    const oceanGrad = ctx.createLinearGradient(0, 1050, 0, height);
    oceanGrad.addColorStop(0, '#56CCF2');
    oceanGrad.addColorStop(1, '#2F80ED');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 1050, width, height - 1050);

    // Draw wavy shoreline beach foam
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(0, 1050);
    const waves = 14;
    for (let i = 0; i <= waves; i++) {
      const tx = (width * i) / waves;
      const mx = (width * (i - 0.5)) / waves;
      const ty = 1050 + Math.sin((i - 0.5) * Math.PI) * 15;
      ctx.quadraticCurveTo(mx, ty, tx, 1050);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.globalAlpha = 0.35;
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Draw seashells on the sand
    drawShell(ctx, 45, 110, 16);
    drawStarfish(ctx, width - 40, 250, 14);
    drawShell(ctx, 40, 920, 18);

    // Draw otters on strip margins
    drawOtter(ctx, width - 36, 120, 0.6, 0.05, 'standing');
    drawOtter(ctx, 36, height - 700, 0.62, 0.1, 'swimming');
    drawOtter(ctx, width / 2, height - 100, 0.9, 0, 'tube');

  } else if (layout === 'horizontal-2x2') {
    // Fill all with sand
    ctx.fillStyle = '#F5EBE6';
    ctx.fillRect(0, 0, width, height);

    const rightBarWidth = 260;
    const cx = width - rightBarWidth / 2;

    // Draw ocean wave region on the bottom right corner
    const oceanGrad = ctx.createLinearGradient(width - rightBarWidth, height - 350, width, height);
    oceanGrad.addColorStop(0, '#56CCF2');
    oceanGrad.addColorStop(1, '#2F80ED');
    ctx.fillStyle = oceanGrad;
    
    ctx.beginPath();
    ctx.moveTo(width - rightBarWidth, height);
    ctx.quadraticCurveTo(width - rightBarWidth + 40, height - 280, width, height - 260);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Draw wave boundary foam
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(width - rightBarWidth - 10, height);
    ctx.quadraticCurveTo(width - rightBarWidth + 30, height - 290, width, height - 275);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Draw seashells
    drawShell(ctx, cx - 70, 70, 16);
    drawStarfish(ctx, cx + 80, 290, 15);
    drawShell(ctx, cx - 80, 310, 14);

    // Hugging Otters (top right)
    drawOtter(ctx, cx, 120, 0.85, 0, 'hugging');

    // Swimming Otter (middle right)
    drawOtter(ctx, cx, 450, 0.72, 0.1, 'swimming');

    // Otter in pink floaty (bottom right)
    drawOtter(ctx, cx, 660, 0.8, -0.05, 'tube');
  }

  // Draw some floating bubbles in the sea water area
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1.5;
  const bubbleCoordinates = [
    { x: width - 80, y: height - 120, r: 8 },
    { x: width - 50, y: height - 90, r: 5 },
    { x: width - 110, y: height - 150, r: 11 },
    { x: width - 200, y: height - 70, r: 6 }
  ];
  bubbleCoordinates.forEach(b => {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Draws a cute vector starfish
 */
export function drawStarfish(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.fillStyle = '#FB923C'; // soft orange
  ctx.strokeStyle = '#3A2718';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  const spikes = 5;
  const step = Math.PI / spikes;
  let rotation = -Math.PI / 2;
  ctx.moveTo(cx, cy - r);
  for (let i = 0; i < spikes; i++) {
    let x = cx + Math.cos(rotation) * r;
    let y = cy + Math.sin(rotation) * r;
    ctx.lineTo(x, y);
    rotation += step;
    
    x = cx + Math.cos(rotation) * (r * 0.42);
    y = cy + Math.sin(rotation) * (r * 0.42);
    ctx.lineTo(x, y);
    rotation += step;
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw cute small eyes
  ctx.fillStyle = '#3A2718';
  ctx.beginPath();
  ctx.arc(cx - 2.5, cy - 1, 1.2, 0, Math.PI * 2);
  ctx.arc(cx + 2.5, cy - 1, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws a cute vector seashell
 */
export function drawShell(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.fillStyle = '#FDF2E9';
  ctx.strokeStyle = '#3A2718';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  // fan shape base
  ctx.moveTo(cx, cy + r * 0.5);
  ctx.arc(cx, cy, r, Math.PI * 0.95, -Math.PI * 0.05, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner lines
  ctx.strokeStyle = '#3A2718';
  ctx.lineWidth = 1.5;
  const lines = 4;
  for (let i = 1; i < lines; i++) {
    const angle = Math.PI * 0.15 + (Math.PI * 0.7 * i) / lines;
    ctx.beginPath();
    ctx.moveTo(cx, cy + r * 0.5);
    ctx.lineTo(cx + Math.cos(angle) * r, cy - Math.sin(angle) * r);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a cotton candy pastel plaid/check pattern background
 */
export function drawCottonCandyCheck(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Soft white base
  ctx.fillStyle = '#FFF0FB';
  ctx.fillRect(0, 0, width, height);

  const cellSize = 48;

  // Layer 1: Horizontal stripes (light lavender)
  ctx.fillStyle = 'rgba(216, 180, 254, 0.35)'; // purple-300 @ 35%
  for (let y = 0; y < height; y += cellSize * 2) {
    ctx.fillRect(0, y, width, cellSize);
  }

  // Layer 2: Vertical stripes (light pink)
  ctx.fillStyle = 'rgba(249, 168, 212, 0.35)'; // pink-300 @ 35%
  for (let x = 0; x < width; x += cellSize * 2) {
    ctx.fillRect(x, 0, cellSize, height);
  }

  // Layer 3: Intersection squares (deeper overlap color)
  ctx.fillStyle = 'rgba(232, 121, 249, 0.22)'; // fuchsia-400 @ 22%
  for (let y = 0; y < height; y += cellSize * 2) {
    for (let x = 0; x < width; x += cellSize * 2) {
      ctx.fillRect(x, y, cellSize, cellSize);
    }
  }

  // Thin grid lines
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.28)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += cellSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += cellSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Scattered candy-coloured tiny circles
  const candyColors = ['rgba(251,113,133,0.55)', 'rgba(167,139,250,0.55)', 'rgba(196,181,253,0.55)', 'rgba(244,114,182,0.55)'];
  const dots = [
    { x: 60, y: 80, r: 7 }, { x: 200, y: 30, r: 5 }, { x: 350, y: 100, r: 6 },
    { x: 500, y: 50, r: 8 }, { x: 650, y: 90, r: 5 }, { x: 780, y: 40, r: 7 },
    { x: 900, y: 80, r: 6 }, { x: 1050, y: 30, r: 5 }, { x: 1150, y: 70, r: 8 },
    { x: 80, y: height - 60, r: 6 }, { x: 280, y: height - 40, r: 7 },
    { x: 480, y: height - 70, r: 5 }, { x: 700, y: height - 50, r: 8 },
    { x: 950, y: height - 60, r: 6 }, { x: 1100, y: height - 40, r: 7 },
  ];
  dots.forEach((d, i) => {
    ctx.fillStyle = candyColors[i % candyColors.length];
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * Draws a polka dot pattern background
 */
export function drawPolkaDotTheme(ctx: CanvasRenderingContext2D, width: number, height: number, textColor: string) {
  // Rich chocolate brown base
  ctx.fillStyle = '#3E2718';
  ctx.fillRect(0, 0, width, height);

  // Polka dots — soft pink/cream
  const dotRadius = 14;
  const spacingX = 68;
  const spacingY = 64;

  ctx.fillStyle = 'rgba(251, 207, 232, 0.45)'; // pink-200 @ 45%
  for (let row = 0; row * spacingY < height + spacingY; row++) {
    const offsetX = (row % 2 === 0) ? 0 : spacingX / 2; // stagger alternating rows
    for (let col = 0; col * spacingX + offsetX < width + spacingX; col++) {
      const cx = col * spacingX + offsetX;
      const cy = row * spacingY;
      ctx.beginPath();
      ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // A couple of accent pink dots slightly bigger
  const accentDots = [
    { x: 80, y: 80, r: 22 }, { x: width - 80, y: 80, r: 18 },
    { x: 80, y: height - 80, r: 18 }, { x: width - 80, y: height - 80, r: 22 },
    { x: width / 2, y: 55, r: 20 }, { x: width / 2, y: height - 55, r: 20 },
  ];
  ctx.fillStyle = 'rgba(244, 114, 182, 0.35)'; // pink-400 @ 35%
  accentDots.forEach(d => {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * Draws film-strip sprocket holes and markings on top of background
 */
export function drawFilmMarkings(ctx: CanvasRenderingContext2D, width: number, height: number, isDark: boolean) {
  const sprocketColor = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)';
  const sprocketBorder = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)';
  const trackColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';

  const sprocketW = 20;
  const sprocketH = 14;
  const sprocketRadius = 3;
  const trackW = 36;
  const vSpacing = 46;
  const hPad = 8;

  // Left film track
  ctx.fillStyle = trackColor;
  ctx.fillRect(0, 0, trackW, height);

  // Right film track
  ctx.fillRect(width - trackW, 0, trackW, height);

  // Left sprocket holes
  ctx.fillStyle = sprocketColor;
  ctx.strokeStyle = sprocketBorder;
  ctx.lineWidth = 1.5;
  for (let y = vSpacing; y < height - vSpacing / 2; y += vSpacing) {
    const x = hPad;
    ctx.beginPath();
    ctx.roundRect(x, y - sprocketH / 2, sprocketW, sprocketH, sprocketRadius);
    ctx.fill();
    ctx.stroke();
  }

  // Right sprocket holes
  for (let y = vSpacing; y < height - vSpacing / 2; y += vSpacing) {
    const x = width - hPad - sprocketW;
    ctx.beginPath();
    ctx.roundRect(x, y - sprocketH / 2, sprocketW, sprocketH, sprocketRadius);
    ctx.fill();
    ctx.stroke();
  }

  // Frame number markings (tiny text) on left track
  ctx.font = `bold 9px "Courier New", monospace`;
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.30)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const frameNums = [1, 2, 3, 4];
  frameNums.forEach((num, i) => {
    const y = vSpacing * 0.6 + (i * vSpacing);
    ctx.fillText(String(num).padStart(2, '0'), trackW / 2, y);
  });

  // Thin outer border line around track edges
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(trackW, 0); ctx.lineTo(trackW, height);
  ctx.moveTo(width - trackW, 0); ctx.lineTo(width - trackW, height);
  ctx.stroke();
}
