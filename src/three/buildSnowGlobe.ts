import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface SnowGlobeHandle {
  group: THREE.Group;
  globeHitTargets: THREE.Object3D[];
  shake: () => void;
  update: (elapsed: number, delta: number, isHovered: boolean) => void;
}

export function buildSnowGlobe(textures: ProceduralTextureSet, isSoftwareGl: boolean): SnowGlobeHandle {
  const group = new THREE.Group();
  const innerGroup = new THREE.Group();
  group.add(innerGroup);

  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x3b1e16,
    roughness: 0.48,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xdfb965,
    metalness: 0.94,
    roughness: 0.2,
    clearcoat: 0.5,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fc,
    roughness: 0.72,
    emissive: 0x10203a,
    emissiveIntensity: 0.25,
  });
  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c2,
    emissive: 0xffc45a,
    emissiveIntensity: 2.3,
  });

  // Lathe-turned heirloom walnut pedestal
  const profile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(2.05, 0),
    new THREE.Vector2(2.08, 0.14),
    new THREE.Vector2(1.92, 0.24),
    new THREE.Vector2(1.74, 0.44),
    new THREE.Vector2(1.66, 0.88),
    new THREE.Vector2(1.86, 1.04),
    new THREE.Vector2(1.72, 1.24),
    new THREE.Vector2(0.01, 1.24),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), walnutMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  innerGroup.add(baseMesh);

  // Antique brass trim rings around pedestal
  const bottomRing = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.055, 12, 48), goldMat);
  bottomRing.rotation.x = Math.PI / 2;
  bottomRing.position.y = 0.16;
  const topCollar = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.065, 12, 48), goldMat);
  topCollar.rotation.x = Math.PI / 2;
  topCollar.position.y = 1.21;
  innerGroup.add(bottomRing, topCollar);

  // Engraved brass plaque facing front
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.38, 0.26, 0.05),
    new THREE.MeshStandardMaterial({
      map: textures.globePlaque,
      roughness: 0.28,
      metalness: 0.72,
    })
  );
  plaque.position.set(0, 0.68, 1.69);
  innerGroup.add(plaque);

  // Miniature winter landscape inside the glass dome
  const globeCenterY = 2.95;
  const globeRadius = 2.18;

  const snowFloor = new THREE.Mesh(
    new THREE.SphereGeometry(1.88, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
    snowMat
  );
  snowFloor.scale.set(1, 0.36, 1);
  snowFloor.position.y = 1.28;
  innerGroup.add(snowFloor);

  // Miniature cozy burgundy cottage inside the globe
  const cottage = new THREE.Group();
  cottage.position.set(-0.55, 1.78, -0.2);
  cottage.rotation.y = 0.38;
  const cBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.66, 0.76),
    new THREE.MeshStandardMaterial({ color: 0xe6d9c2, roughness: 0.8 })
  );
  cBody.position.y = 0.33;
  const cRoof = new THREE.Mesh(
    new THREE.ConeGeometry(0.76, 0.56, 4),
    new THREE.MeshStandardMaterial({ color: 0x6e172a, roughness: 0.7 })
  );
  cRoof.rotation.y = Math.PI / 4;
  cRoof.position.y = 0.88;
  const cSnow = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.2, 4), snowMat);
  cSnow.rotation.y = Math.PI / 4;
  cSnow.position.y = 1.07;
  const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.22), warmWindowMat);
  w1.position.set(-0.2, 0.36, 0.39);
  const w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.22), warmWindowMat);
  w2.position.set(0.2, 0.36, 0.39);
  const cDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.32), warmWindowMat);
  cDoor.position.set(0, 0.17, 0.39);
  cottage.add(cBody, cRoof, cSnow, w1, w2, cDoor);
  innerGroup.add(cottage);

  // Miniature glowing Christmas tree inside the globe
  const miniTree = new THREE.Group();
  miniTree.position.set(0.68, 1.72, 0.08);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x13422e, roughness: 0.82 });
  for (let i = 0; i < 4; i++) {
    const r = 0.52 - i * 0.1;
    const h = 0.52 - i * 0.05;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pineMat);
    cone.position.y = 0.28 + i * 0.31;
    miniTree.add(cone);
  }
  const treeStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), goldMat);
  treeStar.position.y = 1.56;
  miniTree.add(treeStar);

  // Tiny twinkling bulbs on mini tree
  const miniBulbRefs: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const a = i * 1.9;
    const t = i / 10;
    const rad = 0.44 * (1 - t * 0.72);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 6, 6),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe49c : 0xffaa64 })
    );
    bulb.position.set(Math.cos(a) * rad, 0.26 + t * 1.0, Math.sin(a) * rad);
    miniTree.add(bulb);
    miniBulbRefs.push(bulb);
  }
  innerGroup.add(miniTree);

  // Tiny brass streetlamp
  const lamp = new THREE.Group();
  lamp.position.set(0.06, 1.76, 0.65);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.72, 8), goldMat);
  lampPole.position.y = 0.36;
  const lampHead = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), warmWindowMat);
  lampHead.position.y = 0.76;
  lamp.add(lampPole, lampHead);
  innerGroup.add(lamp);

  // Interior warm light illuminating the miniature village
  const innerLight = new THREE.PointLight(0xffcb74, 4.5, 5.5, 1.6);
  innerLight.position.set(0.15, 2.75, 0.7);
  innerGroup.add(innerLight);

  // Swirling snow particles confined inside the spherical glass dome
  const flakeCount = 320;
  const flakePos = new Float32Array(flakeCount * 3);
  const flakeVel: Array<{ vy: number; vx: number; vz: number; phase: number }> = [];
  for (let i = 0; i < flakeCount; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = Math.cbrt(Math.random()) * (globeRadius - 0.24);
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = globeCenterY + r * Math.cos(phi);
    const z = r * Math.sin(phi) * Math.sin(theta);
    flakePos[i * 3] = x;
    flakePos[i * 3 + 1] = Math.max(1.65, y);
    flakePos[i * 3 + 2] = z;
    flakeVel.push({
      vy: 0.28 + Math.random() * 0.42,
      vx: (Math.random() - 0.5) * 0.16,
      vz: (Math.random() - 0.5) * 0.16,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const flakeGeo = new THREE.BufferGeometry();
  flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
  const flakeMat = new THREE.PointsMaterial({
    map: textures.snowSprite,
    color: 0xffffff,
    size: 0.13,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const snowPoints = new THREE.Points(flakeGeo, flakeMat);
  snowPoints.renderOrder = 5;
  innerGroup.add(snowPoints);

  // Outer optical glass dome (uses safe transparent fallback on software WebGL)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdceeff,
    metalness: 0.05,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    ior: 1.48,
    transparent: true,
    opacity: isSoftwareGl ? 0.2 : 0.24,
    reflectivity: 0.95,
    depthWrite: false,
  });
  const glassSphere = new THREE.Mesh(new THREE.SphereGeometry(globeRadius, 40, 32), glassMat);
  glassSphere.position.y = globeCenterY;
  glassSphere.renderOrder = 12;
  innerGroup.add(glassSphere);

  // Soft golden rim glow behind dome
  const rimHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starSprite,
      color: 0xffe29c,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  rimHalo.position.set(0, globeCenterY, -1.6);
  rimHalo.scale.set(6.8, 6.8, 1);
  innerGroup.add(rimHalo);

  // Hitbox proxy
  const hitbox = new THREE.Mesh(
    new THREE.SphereGeometry(globeRadius * 1.08, 14, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitbox.position.y = globeCenterY;
  hitbox.userData.interactiveType = 'snowglobe';
  innerGroup.add(hitbox);

  let stormEnergy = 0;
  let shakeTimer = 0;

  return {
    group,
    globeHitTargets: [hitbox],
    shake: () => {
      stormEnergy = 1.0;
      shakeTimer = 1.15;
    },
    update: (elapsed: number, delta: number, isHovered: boolean) => {
      // Physical damped shake spring
      if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - delta);
        const decay = shakeTimer / 1.15;
        innerGroup.rotation.z = Math.sin(elapsed * 28) * 0.14 * decay;
        innerGroup.position.x = Math.sin(elapsed * 34) * 0.1 * decay;
      } else {
        innerGroup.rotation.z = THREE.MathUtils.damp(innerGroup.rotation.z, 0, 6, delta);
        innerGroup.position.x = THREE.MathUtils.damp(innerGroup.position.x, 0, 6, delta);
      }

      // Gentle hover tilt & idle drift
      innerGroup.position.y = Math.sin(elapsed * 0.9) * 0.08;
      innerGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.16;

      stormEnergy = Math.max(0, stormEnergy - delta * 0.16);
      const speedMult = 1 + stormEnergy * 3.8;

      // Update swirling interior snowflakes
      const attr = flakeGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < flakeCount; i++) {
        let x = attr.getX(i);
        let y = attr.getY(i);
        let z = attr.getZ(i);
        const vel = flakeVel[i];

        if (stormEnergy > 0.15) {
          // Swirl vortex during snowstorm!
          const angle = delta * (1.2 + stormEnergy * 2.5);
          const nx = x * Math.cos(angle) - z * Math.sin(angle);
          const nz = x * Math.sin(angle) + z * Math.cos(angle);
          x = nx;
          z = nz;
          y += Math.sin(elapsed * 4 + vel.phase) * delta * stormEnergy * 1.4;
        } else {
          x += Math.sin(elapsed * 1.1 + vel.phase) * delta * 0.14;
          z += Math.cos(elapsed * 0.9 + vel.phase) * delta * 0.14;
        }

        y -= vel.vy * delta * speedMult * (stormEnergy > 0.35 ? 0.28 : 1.0);

        const dy = y - globeCenterY;
        const dist = Math.sqrt(x * x + dy * dy + z * z);
        if (y < 1.56 || dist > globeRadius - 0.18) {
          const randAngle = Math.random() * Math.PI * 2;
          const randR = Math.random() * (globeRadius - 0.55);
          x = Math.cos(randAngle) * randR;
          z = Math.sin(randAngle) * randR;
          y = globeCenterY + 1.05 + Math.random() * (globeRadius - 1.35);
        }

        attr.setXYZ(i, x, y, z);
      }
      attr.needsUpdate = true;

      // Twinkle miniature tree lights
      miniBulbRefs.forEach((b, i) => {
        const s = 0.78 + Math.sin(elapsed * 3.1 + i * 1.3) * 0.26;
        b.scale.setScalar(s);
      });

      const mat = rimHalo.material as THREE.SpriteMaterial;
      mat.opacity = THREE.MathUtils.damp(
        mat.opacity,
        isHovered ? 0.62 : 0.32 + stormEnergy * 0.35,
        6,
        delta
      );
      treeStar.rotation.y = elapsed * 0.9;
    },
  };
}
