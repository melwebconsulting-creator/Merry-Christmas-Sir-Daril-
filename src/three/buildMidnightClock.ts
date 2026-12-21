import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface MidnightClockHandle {
  group: THREE.Group;
  update: (elapsed: number, delta: number, progress: number, struckMidnight: boolean) => void;
}

export function buildMidnightClock(textures: ProceduralTextureSet): MidnightClockHandle {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe3be6b,
    metalness: 0.95,
    roughness: 0.18,
    clearcoat: 0.65,
  });
  const darkGoldMat = new THREE.MeshStandardMaterial({
    color: 0x9c722c,
    metalness: 0.85,
    roughness: 0.32,
  });
  const glowingGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: 0xe6ad3e,
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.6,
  });

  // Main beveled outer bezel
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.22, 24, 72), goldMat);
  group.add(bezel);

  // Secondary stepped filigree ring
  const innerBezel = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.08, 16, 64), darkGoldMat);
  innerBezel.position.z = 0.08;
  group.add(innerBezel);

  // Outer celestial halo ring
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.035, 10, 72), glowingGoldMat);
  group.add(outerRing);

  // 12 ornate outer bezel star pins
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const pin = new THREE.Mesh(new THREE.OctahedronGeometry(i % 3 === 0 ? 0.15 : 0.09, 0), goldMat);
    pin.position.set(Math.cos(a) * 3.05, Math.sin(a) * 3.05, 0);
    group.add(pin);
  }

  // Case backing
  const backing = new THREE.Mesh(
    new THREE.CylinderGeometry(2.58, 2.58, 0.36, 48),
    new THREE.MeshStandardMaterial({ color: 0x161d2e, metalness: 0.72, roughness: 0.38 })
  );
  backing.rotation.x = Math.PI / 2;
  backing.position.z = -0.2;
  group.add(backing);

  // Engraved Roman numeral dial face
  const dialFace = new THREE.Mesh(
    new THREE.CircleGeometry(2.38, 64),
    new THREE.MeshStandardMaterial({
      map: textures.clockDial,
      roughness: 0.32,
      metalness: 0.22,
      emissive: 0x162952,
      emissiveIntensity: 0.38,
    })
  );
  dialFace.position.z = 0.01;
  group.add(dialFace);

  // Sculpted Hour hand pivot
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.12;
  const hourBlade = new THREE.Shape();
  hourBlade.moveTo(-0.07, -0.22);
  hourBlade.lineTo(0.07, -0.22);
  hourBlade.lineTo(0.04, 1.05);
  hourBlade.lineTo(0.11, 1.2);
  hourBlade.lineTo(0, 1.48);
  hourBlade.lineTo(-0.11, 1.2);
  hourBlade.lineTo(-0.04, 1.05);
  hourBlade.closePath();
  const hourGeo = new THREE.ExtrudeGeometry(hourBlade, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  const hourMesh = new THREE.Mesh(hourGeo, goldMat);
  hourPivot.add(hourMesh);
  group.add(hourPivot);

  // Sculpted Minute hand pivot
  const minutePivot = new THREE.Group();
  minutePivot.position.z = 0.18;
  const minBlade = new THREE.Shape();
  minBlade.moveTo(-0.048, -0.28);
  minBlade.lineTo(0.048, -0.28);
  minBlade.lineTo(0.025, 1.62);
  minBlade.lineTo(0.08, 1.78);
  minBlade.lineTo(0, 2.08);
  minBlade.lineTo(-0.08, 1.78);
  minBlade.lineTo(-0.025, 1.62);
  minBlade.closePath();
  const minGeo = new THREE.ExtrudeGeometry(minBlade, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  const minMesh = new THREE.Mesh(minGeo, glowingGoldMat);
  minutePivot.add(minMesh);
  group.add(minutePivot);

  // Center jewel cap
  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.12, 20), goldMat);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.22;
  group.add(centerPin);

  // Expanding midnight shockwave ring
  const shockRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.08, 10, 64),
    new THREE.MeshBasicMaterial({
      color: 0xffe49c,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  shockRing.position.z = 0.1;
  group.add(shockRing);

  // Radiant backdrop star glow behind clock
  const backGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starSprite,
      color: 0xffd985,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  backGlow.position.z = -0.6;
  backGlow.scale.set(9.5, 9.5, 1);
  group.add(backGlow);

  let shockPhase = 0;
  let wasStruck = false;

  return {
    group,
    update: (elapsed: number, delta: number, progress: number, struckMidnight: boolean) => {
      // Gentle regal floating motion
      group.position.y = Math.sin(elapsed * 0.7) * 0.12;
      group.rotation.y = Math.sin(elapsed * 0.35) * 0.08;
      outerRing.rotation.z = elapsed * 0.12;

      // Clock hands glide smoothly from 11:55 toward 12:00 (progress: 0 -> 1)
      const clamped = THREE.MathUtils.clamp(progress, 0, 1);
      // In Three.js Z rotation, clockwise is negative
      const minAngle = (1 - clamped) * 0.55; // starts ~5.2 minutes before 12
      const hourAngle = (1 - clamped) * 0.08; // starts slightly before XII
      minutePivot.rotation.z = THREE.MathUtils.damp(minutePivot.rotation.z, minAngle, 6, delta);
      hourPivot.rotation.z = THREE.MathUtils.damp(hourPivot.rotation.z, hourAngle, 6, delta);

      // Midnight celebration ring expansion
      if (struckMidnight && !wasStruck) {
        wasStruck = true;
        shockPhase = 0.001;
      } else if (!struckMidnight) {
        wasStruck = false;
        shockPhase = 0;
      }

      const shockMat = shockRing.material as THREE.MeshBasicMaterial;
      if (shockPhase > 0) {
        shockPhase = Math.min(1, shockPhase + delta * 0.65);
        const s = 1 + shockPhase * 2.4;
        shockRing.scale.setScalar(s);
        shockMat.opacity = (1 - shockPhase) * 0.9;
      } else {
        shockMat.opacity = 0;
      }

      const glowMat = backGlow.material as THREE.SpriteMaterial;
      const targetGlow = struckMidnight ? 0.88 : 0.45 + Math.sin(elapsed * 1.6) * 0.08;
      glowMat.opacity = THREE.MathUtils.damp(glowMat.opacity, targetGlow, 4, delta);
    },
  };
}
