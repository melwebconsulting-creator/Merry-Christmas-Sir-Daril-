import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';
import { WISHING_TREE_CONTENT } from '../content/storyContent';

export interface OrnamentRef {
  id: string;
  pivot: THREE.Group;
  bodyMesh: THREE.Mesh;
  halo: THREE.Sprite;
  phase: number;
  baseEmissive: number;
  swingBoost: number;
}

export interface WishingTreeHandle {
  group: THREE.Group;
  ornamentHitTargets: THREE.Object3D[];
  triggerOrnamentSwing: (id: string) => void;
  update: (elapsed: number, delta: number, hoveredId: string | null, activeId: string | null) => void;
}

export function buildWishingTree(textures: ProceduralTextureSet): WishingTreeHandle {
  const group = new THREE.Group();

  // Snow meadow mound grounding
  const snowGroundMat = new THREE.MeshStandardMaterial({
    color: 0xeaf0fa,
    roughness: 0.78,
    metalness: 0.02,
    emissive: 0x0a1428,
    emissiveIntensity: 0.25,
  });
  const mound = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 0.55, 36), snowGroundMat);
  mound.position.y = -0.27;
  mound.receiveShadow = true;
  group.add(mound);

  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 6.8),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  group.add(shadowDisc);

  // Trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.42, 1.35, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.92 })
  );
  trunk.position.y = 0.65;
  trunk.castShadow = true;
  group.add(trunk);

  // Multi-tiered realistic pine boughs with subtle color & snow tip variation
  const tierCount = 9;
  const snowTipMat = new THREE.MeshStandardMaterial({ color: 0xf0f4fb, roughness: 0.75 });
  for (let i = 0; i < tierCount; i++) {
    const t = i / (tierCount - 1);
    const radius = 2.45 * (1 - t * 0.72);
    const height = 1.45 * (1 - t * 0.35);
    const y = 1.35 + i * 0.56;

    const foliageMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0f3828').offsetHSL(0, (i % 2 === 0 ? 0.03 : -0.02), t * 0.04),
      roughness: 0.84,
      metalness: 0.04,
    });

    const tier = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 11 + (i % 2)), foliageMat);
    tier.position.y = y;
    tier.rotation.y = i * 0.48;
    tier.castShadow = true;
    tier.receiveShadow = true;
    group.add(tier);

    // Subtle frosted snow edges on outer cones
    if (i % 2 === 0 || i === tierCount - 1) {
      const frost = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.68, height * 0.28, 10), snowTipMat);
      frost.position.y = y + height * 0.37;
      frost.rotation.y = i * 0.48 + 0.2;
      group.add(frost);
    }
  }

  // Radiant golden spiral garland around the tree
  const garlandPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 90; i++) {
    const t = i / 90;
    const angle = t * Math.PI * 10;
    const radius = (2.32 * (1 - t * 0.82)) + 0.08;
    const y = 1.15 + t * 4.95;
    garlandPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
  const goldGarlandMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6c16c,
    metalness: 0.92,
    roughness: 0.2,
    emissive: 0x705014,
    emissiveIntensity: 0.28,
  });
  const garlandMesh = new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 120, 0.032, 6, false), goldGarlandMat);
  group.add(garlandMesh);

  // Twinkling warm fairy lights (InstancedMesh for crisp performance)
  const lightCount = 96;
  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const fairyLights = new THREE.InstancedMesh(bulbGeo, bulbMat, lightCount);
  const dummy = new THREE.Object3D();
  const cWarm = new THREE.Color(0xffe194);
  const cChamp = new THREE.Color(0xfff5d6);
  const cAmber = new THREE.Color(0xf7b955);

  const bulbData: Array<{ x: number; y: number; z: number; phase: number; scale: number }> = [];
  for (let i = 0; i < lightCount; i++) {
    const t = Math.pow(i / lightCount, 0.92);
    const angle = i * 2.39996; // Golden angle distribution
    const r = (2.35 * (1 - t * 0.83)) + 0.05;
    const y = 1.05 + t * 5.05;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    bulbData.push({ x, y, z, phase: i * 0.71, scale: 0.8 + (i % 3) * 0.25 });
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(bulbData[i].scale);
    dummy.updateMatrix();
    fairyLights.setMatrixAt(i, dummy.matrix);
    fairyLights.setColorAt(i, i % 3 === 0 ? cWarm : i % 3 === 1 ? cChamp : cAmber);
  }
  fairyLights.instanceMatrix.needsUpdate = true;
  if (fairyLights.instanceColor) fairyLights.instanceColor.needsUpdate = true;
  fairyLights.computeBoundingSphere();
  group.add(fairyLights);

  // Extruded 3D Golden Star Topper
  const starShape = new THREE.Shape();
  const spikes = 5;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 0.56 : 0.22;
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7da8a,
    metalness: 0.85,
    roughness: 0.18,
    emissive: 0xe3a83b,
    emissiveIntensity: 1.05,
  });
  const starTopper = new THREE.Mesh(starGeo, starMat);
  starTopper.position.y = 6.72;
  group.add(starTopper);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starSprite,
      color: 0xffe69c,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  starHalo.position.set(0, 6.72, 0);
  starHalo.scale.set(2.8, 2.8, 1);
  group.add(starHalo);

  // Warm gift silhouettes tucked neatly under the boughs
  const giftSpecs: Array<[number, number, number, number, number, number]> = [
    [-1.15, 0.28, 1.05, 0.58, 0.56, 0x6b1426],
    [1.1, 0.24, 1.15, 0.65, 0.48, 0x162952],
    [0.15, 0.21, 1.5, 0.48, 0.42, 0xe8ddc6],
    [-0.55, 0.34, -1.25, 0.62, 0.68, 0xc89b4a],
  ];
  giftSpecs.forEach(([x, y, z, w, h, col]) => {
    const gift = new THREE.Group();
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, w),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.42, metalness: 0.18 })
    );
    const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, w * 0.16), goldGarlandMat);
    const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, h + 0.03, w + 0.03), goldGarlandMat);
    gift.add(box, rib1, rib2);
    gift.position.set(x, y, z);
    gift.rotation.y = x * 0.5;
    gift.castShadow = true;
    group.add(gift);
  });

  // 6 Distinct Interactive Ornaments positioned cleanly facing the front arc
  const ornamentPositions: Array<[number, number, number]> = [
    [-1.38, 2.25, 1.68],
    [1.32, 2.55, 1.52],
    [-0.45, 3.35, 1.48],
    [0.82, 3.78, 1.18],
    [-0.95, 4.48, 0.96],
    [0.12, 4.95, 0.92],
  ];

  const ornaments: OrnamentRef[] = [];
  const hitTargets: THREE.Object3D[] = [];

  WISHING_TREE_CONTENT.wishes.forEach((wishItem, idx) => {
    const [x, y, z] = ornamentPositions[idx];
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    group.add(pivot);

    // Fine gold hanger cord
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), goldGarlandMat);
    cord.position.y = -0.12;
    pivot.add(cord);

    // Ornate crown cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.09, 12), goldGarlandMat);
    cap.position.y = -0.25;
    pivot.add(cap);

    // Distinct bauble material
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(wishItem.hex),
      metalness: idx === 1 || idx === 2 ? 0.88 : 0.45,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      emissive: new THREE.Color(wishItem.hex),
      emissiveIntensity: 0.35,
    });

    let bodyGeo: THREE.BufferGeometry;
    if (idx === 1 || idx === 2) {
      // Finial teardrop silhouette via LatheGeometry
      const pts = [
        new THREE.Vector2(0.01, -0.32),
        new THREE.Vector2(0.11, -0.22),
        new THREE.Vector2(0.24, -0.05),
        new THREE.Vector2(0.23, 0.1),
        new THREE.Vector2(0.12, 0.24),
        new THREE.Vector2(0.03, 0.27),
      ];
      bodyGeo = new THREE.LatheGeometry(pts, 18);
    } else {
      bodyGeo = new THREE.SphereGeometry(0.24, 22, 18);
    }
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = -0.49;
    pivot.add(bodyMesh);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.starSprite,
        color: 0xffdf91,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.position.set(0, -0.49, 0.05);
    halo.scale.set(0.95, 0.95, 1);
    pivot.add(halo);

    // Invisible generous hitbox sphere for effortless clicking
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 10, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.y = -0.49;
    hit.userData.interactiveType = 'ornament';
    hit.userData.ornamentId = wishItem.id;
    pivot.add(hit);
    hitTargets.push(hit);

    ornaments.push({
      id: wishItem.id,
      pivot,
      bodyMesh,
      halo,
      phase: idx * 1.15,
      baseEmissive: 0.35,
      swingBoost: 0,
    });
  });

  // Subtle warm tree lighting
  const treeGlow = new THREE.PointLight(0xffcb70, 5.5, 9, 1.8);
  treeGlow.position.set(0, 3.6, 2.5);
  group.add(treeGlow);

  return {
    group,
    ornamentHitTargets: hitTargets,
    triggerOrnamentSwing: (id: string) => {
      const target = ornaments.find((o) => o.id === id);
      if (target) {
        target.swingBoost = 1.0;
      }
    },
    update: (elapsed: number, delta: number, hoveredId: string | null, activeId: string | null) => {
      starTopper.rotation.y = Math.sin(elapsed * 0.5) * 0.25;
      const starPulse = 2.65 + Math.sin(elapsed * 2.2) * 0.28;
      starHalo.scale.set(starPulse, starPulse, 1);

      // Gentle fairy light twinkle
      for (let i = 0; i < lightCount; i++) {
        const b = bulbData[i];
        const twinkle = 0.72 + Math.sin(elapsed * 2.8 + b.phase) * 0.32;
        dummy.position.set(b.x, b.y, b.z);
        dummy.scale.setScalar(b.scale * twinkle);
        dummy.updateMatrix();
        fairyLights.setMatrixAt(i, dummy.matrix);
      }
      fairyLights.instanceMatrix.needsUpdate = true;

      // Swinging & glowing ornaments
      ornaments.forEach((o) => {
        const isHovered = hoveredId === o.id;
        const isActive = activeId === o.id;
        o.swingBoost = Math.max(0, o.swingBoost - delta * 0.55);

        const swingAmp = 0.055 + (isHovered ? 0.09 : 0) + o.swingBoost * 0.28;
        o.pivot.rotation.z = Math.sin(elapsed * (1.8 + o.swingBoost * 3.2) + o.phase) * swingAmp;
        o.pivot.rotation.x = Math.cos(elapsed * 1.4 + o.phase) * (swingAmp * 0.5);

        const targetScale = isActive ? 1.24 : isHovered ? 1.16 : 1.0;
        const curScale = THREE.MathUtils.damp(o.bodyMesh.scale.x, targetScale, 8, delta);
        o.bodyMesh.scale.setScalar(curScale);

        const mat = o.bodyMesh.material as THREE.MeshPhysicalMaterial;
        const targetEm = isActive ? 1.15 : isHovered ? 0.85 : o.baseEmissive;
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, targetEm, 7, delta);

        const hMat = o.halo.material as THREE.SpriteMaterial;
        const targetOpacity = isActive ? 0.96 : isHovered ? 0.82 : 0.4;
        hMat.opacity = THREE.MathUtils.damp(hMat.opacity, targetOpacity, 7, delta);
        const targetHaloScale = isActive ? 1.55 : isHovered ? 1.32 : 0.88;
        o.halo.scale.setScalar(THREE.MathUtils.damp(o.halo.scale.x, targetHaloScale, 7, delta));
      });
    },
  };
}
