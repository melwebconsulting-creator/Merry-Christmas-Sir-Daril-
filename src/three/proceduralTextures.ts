import * as THREE from 'three';
import { SCENE_PROPS_CONTENT } from '../content/storyContent';

export interface ProceduralTextureSet {
  starSprite: THREE.CanvasTexture;
  snowSprite: THREE.CanvasTexture;
  cloudSprite: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  clockDial: THREE.CanvasTexture;
  postSign: THREE.CanvasTexture;
  globePlaque: THREE.CanvasTexture;
  dispose: () => void;
}

function makeGlowTexture(size: number, stops: Array<[number, string]>): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStarSprite(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 250, 232, 1)');
  grad.addColorStop(0.22, 'rgba(255, 224, 150, 0.85)');
  grad.addColorStop(0.55, 'rgba(224, 178, 92, 0.18)');
  grad.addColorStop(1, 'rgba(224, 178, 92, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle cross diffraction spikes
  ctx.save();
  ctx.translate(half, half);
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI / 2);
    const spike = ctx.createLinearGradient(-half, 0, half, 0);
    spike.addColorStop(0, 'rgba(255, 240, 196, 0)');
    spike.addColorStop(0.5, 'rgba(255, 245, 214, 0.65)');
    spike.addColorStop(1, 'rgba(255, 240, 196, 0)');
    ctx.fillStyle = spike;
    ctx.fillRect(-half * 0.9, -1.6, half * 1.8, 3.2);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSnowSprite(): THREE.CanvasTexture {
  return makeGlowTexture(64, [
    [0, 'rgba(255, 255, 255, 1)'],
    [0.35, 'rgba(236, 244, 255, 0.82)'],
    [0.7, 'rgba(210, 228, 255, 0.25)'],
    [1, 'rgba(200, 220, 255, 0)'],
  ]);
}

function makeCloudSprite(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const puffs = [
    [128, 138, 96, 0.24],
    [88, 148, 66, 0.22],
    [172, 150, 68, 0.22],
    [118, 114, 58, 0.2],
    [148, 118, 52, 0.16],
  ];
  for (const [x, y, r, alpha] of puffs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(195, 212, 242, ${alpha})`);
    g.addColorStop(0.55, `rgba(116, 140, 186, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(20, 34, 68, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeContactShadow(): THREE.CanvasTexture {
  return makeGlowTexture(256, [
    [0, 'rgba(2, 6, 18, 0.62)'],
    [0.5, 'rgba(4, 10, 26, 0.28)'],
    [1, 'rgba(4, 10, 26, 0)'],
  ]);
}

function makeClockDial(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Deep midnight enamel dial with warm radial sheen
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 500);
  bg.addColorStop(0, '#162952');
  bg.addColorStop(0.52, '#0c1834');
  bg.addColorStop(0.84, '#071024');
  bg.addColorStop(1, '#040914');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 506, 0, Math.PI * 2);
  ctx.fill();

  // Subtle celestial rings
  ctx.strokeStyle = 'rgba(232, 195, 118, 0.35)';
  ctx.lineWidth = 3;
  [478, 456, 368, 250].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Inner antique gold starburst rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 24; i++) {
    const angle = (i * Math.PI * 2) / 24;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(i % 2 === 0 ? 11 : 6, i % 2 === 0 ? -242 : -185);
    ctx.lineTo(0, i % 2 === 0 ? -250 : -190);
    ctx.lineTo(i % 2 === 0 ? -11 : -6, i % 2 === 0 ? -242 : -185);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(224, 187, 110, 0.2)' : 'rgba(224, 187, 110, 0.1)';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Delicate constellation dots & lines in inner field
  const starPts: Array<[number, number]> = [
    [-120, -90], [-72, -138], [-15, -110], [45, -155], [118, -108],
    [155, -24], [108, 68], [40, 128], [-55, 145], [-132, 82], [-152, -10],
  ];
  ctx.strokeStyle = 'rgba(242, 217, 154, 0.26)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  starPts.forEach(([x, y], i) => {
    if (i === 0) ctx.moveTo(cx + x, cy + y);
    else ctx.lineTo(cx + x, cy + y);
  });
  ctx.stroke();

  starPts.forEach(([x, y]) => {
    ctx.fillStyle = '#f8e6b4';
    ctx.beginPath();
    ctx.arc(cx + x, cy + y, 3.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Minute track ticks
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI * 2) / 60;
    const isHour = i % 5 === 0;
    ctx.save();
    ctx.rotate(a);
    ctx.strokeStyle = isHour ? '#f0cf82' : 'rgba(224, 187, 110, 0.52)';
    ctx.lineWidth = isHour ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(0, -456);
    ctx.lineTo(0, isHour ? -430 : -442);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Roman numerals
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#f5dc99';
  ctx.font = '600 66px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  numerals.forEach((n, idx) => {
    const angle = (idx * Math.PI * 2) / 12 - Math.PI / 2;
    const r = 406;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(n, 0, 2);
    ctx.restore();
  });

  // Subtle engraved year text
  ctx.fillStyle = 'rgba(242, 217, 154, 0.85)';
  ctx.font = '500 32px Georgia, serif';
  ctx.fillText('2027', cx, cy + 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makePostSign(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4a0f1c';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#e0bb6e';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 108);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 472, 88);

  ctx.fillStyle = '#faebc2';
  ctx.font = '600 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(SCENE_PROPS_CONTENT.postOfficeSign, 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeGlobePlaque(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, '#9d7530');
  g.addColorStop(0.5, '#f2d99a');
  g.addColorStop(1, '#9d7530');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 96);

  ctx.strokeStyle = '#3d2508';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 80);

  ctx.fillStyle = '#2d1806';
  ctx.font = 'italic 600 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(SCENE_PROPS_CONTENT.snowGlobePlaque, 256, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const starSprite = makeStarSprite();
  const snowSprite = makeSnowSprite();
  const cloudSprite = makeCloudSprite();
  const contactShadow = makeContactShadow();
  const clockDial = makeClockDial(maxAnisotropy);
  const postSign = makePostSign(maxAnisotropy);
  const globePlaque = makeGlobePlaque(maxAnisotropy);

  return {
    starSprite,
    snowSprite,
    cloudSprite,
    contactShadow,
    clockDial,
    postSign,
    globePlaque,
    dispose: () => {
      starSprite.dispose();
      snowSprite.dispose();
      cloudSprite.dispose();
      contactShadow.dispose();
      clockDial.dispose();
      postSign.dispose();
      globePlaque.dispose();
    },
  };
}
