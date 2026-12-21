import * as THREE from 'three';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface PostOfficeHandle {
  group: THREE.Group;
  mailboxHitTargets: THREE.Object3D[];
  triggerMailboxOpen: () => void;
  update: (elapsed: number, delta: number, mailboxHovered: boolean) => void;
}

function createPineTree(height: number, snowMat: THREE.Material, barkMat: THREE.Material): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.045, height * 0.075, height * 0.28, 7),
    barkMat
  );
  trunk.position.y = height * 0.14;
  trunk.castShadow = true;
  tree.add(trunk);

  const foliageMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#133328').offsetHSL(0, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.04),
    roughness: 0.85,
    metalness: 0.02,
  });

  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const radius = height * (0.34 - t * 0.18);
    const tierH = height * (0.38 - t * 0.05);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, tierH, 8), foliageMat);
    cone.position.y = height * (0.28 + i * 0.18);
    cone.castShadow = true;
    tree.add(cone);

    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.72, tierH * 0.34, 8), snowMat);
    snowCap.position.y = cone.position.y + tierH * 0.31;
    tree.add(snowCap);
  }
  return tree;
}

function createMiniCottage(
  width: number,
  depth: number,
  height: number,
  wallColor: number,
  roofColor: number,
  snowMat: THREE.Material,
  glowMat: THREE.Material
): THREE.Group {
  const cottage = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.82, metalness: 0.04 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.75, metalness: 0.05 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  base.position.y = height / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  cottage.add(base);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.82, height * 0.72, 4),
    roofMat
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + height * 0.32;
  roof.castShadow = true;
  cottage.add(roof);

  const snowRoof = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.85, height * 0.25, 4),
    snowMat
  );
  snowRoof.rotation.y = Math.PI / 4;
  snowRoof.position.y = height + height * 0.56;
  cottage.add(snowRoof);

  // Glowing front & side windows
  const winGeo = new THREE.PlaneGeometry(width * 0.22, height * 0.28);
  const w1 = new THREE.Mesh(winGeo, glowMat);
  w1.position.set(-width * 0.2, height * 0.52, depth / 2 + 0.01);
  const w2 = new THREE.Mesh(winGeo, glowMat);
  w2.position.set(width * 0.2, height * 0.52, depth / 2 + 0.01);
  const w3 = new THREE.Mesh(winGeo, glowMat);
  w3.position.set(width / 2 + 0.01, height * 0.52, 0);
  w3.rotation.y = Math.PI / 2;
  cottage.add(w1, w2, w3);

  return cottage;
}

function createFloatingEnvelope(goldMat: THREE.Material, waxMat: THREE.Material): THREE.Group {
  const env = new THREE.Group();
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf6efe0,
    roughness: 0.65,
    metalness: 0.05,
    emissive: 0x3b2a12,
    emissiveIntensity: 0.22,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.028), paperMat);
  env.add(body);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.31, 0.018), goldMat);
  trim.position.z = -0.008;
  env.add(trim);

  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.018, 14), waxMat);
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0, 0.02, 0.02);
  env.add(seal);

  return env;
}

export function buildPostOffice(textures: ProceduralTextureSet): PostOfficeHandle {
  const group = new THREE.Group();

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5fb,
    roughness: 0.72,
    metalness: 0.02,
    emissive: 0x0b1630,
    emissiveIntensity: 0.22,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2bc68,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.5,
  });
  const burgundyMat = new THREE.MeshStandardMaterial({
    color: 0x6b1426,
    roughness: 0.36,
    metalness: 0.18,
  });
  const waxGlowMat = new THREE.MeshStandardMaterial({
    color: 0xb8243d,
    emissive: 0xd98a38,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.92 });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c2,
    emissive: 0xffc864,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });
  const islandRockMat = new THREE.MeshStandardMaterial({
    color: 0x162238,
    roughness: 0.92,
    metalness: 0.05,
  });

  // Floating celestial island base
  const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.1, 0.75, 28), snowMat);
  islandTop.position.y = -0.36;
  islandTop.receiveShadow = true;
  group.add(islandTop);

  // Sculpted snow hill mounds
  const hill1 = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16), snowMat);
  hill1.scale.set(1.3, 0.22, 1.0);
  hill1.position.set(-0.6, -0.05, -1.0);
  hill1.receiveShadow = true;
  group.add(hill1);

  const islandUnder = new THREE.Mesh(new THREE.ConeGeometry(5.0, 3.6, 12), islandRockMat);
  islandUnder.rotation.x = Math.PI;
  islandUnder.position.y = -2.45;
  group.add(islandUnder);

  // Main Vintage Christmas Post Office building
  const building = new THREE.Group();
  building.position.set(-0.5, 0.35, -0.9);
  group.add(building);

  const bodyWallMat = new THREE.MeshStandardMaterial({ color: 0xebe0cb, roughness: 0.8 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x452b1b, roughness: 0.88 });

  const foundation = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 2.5), islandRockMat);
  foundation.position.y = 0.14;
  building.add(foundation);

  const mainWalls = new THREE.Mesh(new THREE.BoxGeometry(3.15, 1.85, 2.25), bodyWallMat);
  mainWalls.position.y = 1.2;
  mainWalls.castShadow = true;
  mainWalls.receiveShadow = true;
  building.add(mainWalls);

  // Burgundy fascia trim
  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.18, 2.35), burgundyMat);
  trimBand.position.y = 2.08;
  building.add(trimBand);

  // Pitched snowy roof (Extrude triangle gable)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.85, 0);
  gableShape.lineTo(1.85, 0);
  gableShape.lineTo(0, 1.35);
  gableShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 2.55,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  roofGeo.translate(0, 0, -1.275);
  const roofMesh = new THREE.Mesh(roofGeo, burgundyMat);
  roofMesh.position.y = 2.15;
  roofMesh.castShadow = true;
  building.add(roofMesh);

  // Snow blanket over roof slopes
  const snowSlopeGeo = new THREE.BoxGeometry(2.38, 0.18, 2.66);
  const leftSnow = new THREE.Mesh(snowSlopeGeo, snowMat);
  leftSnow.position.set(-0.92, 2.84, 0);
  leftSnow.rotation.z = 0.62;
  const rightSnow = new THREE.Mesh(snowSlopeGeo, snowMat);
  rightSnow.position.set(0.92, 2.84, 0);
  rightSnow.rotation.z = -0.62;
  building.add(leftSnow, rightSnow);

  // Stone chimney with golden cap & drifting smoke puffs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.45, 0.48), islandRockMat);
  chimney.position.set(1.0, 3.15, -0.5);
  chimney.castShadow = true;
  building.add(chimney);

  const smokePuffs: THREE.Mesh[] = [];
  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xd9e4f5,
    transparent: true,
    opacity: 0.42,
    roughness: 1,
    depthWrite: false,
  });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22 + i * 0.04, 10, 8), smokeMat.clone());
    puff.position.set(1.0, 3.95 + i * 0.35, -0.5);
    building.add(puff);
    smokePuffs.push(puff);
  }

  // Front doorway & golden awning
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.15, 0.12), timberMat);
  doorFrame.position.set(0, 0.85, 1.14);
  building.add(doorFrame);

  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.94), warmGlowMat);
  doorGlass.position.set(0, 0.86, 1.21);
  building.add(doorGlass);

  // Golden wreath on door
  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.045, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x1d5235, roughness: 0.8 })
  );
  wreath.position.set(0, 1.0, 1.23);
  building.add(wreath);

  // Warm windows flanking the door
  [-0.95, 0.95].forEach((x) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.1), timberMat);
    frame.position.set(x, 1.28, 1.14);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), warmGlowMat);
    pane.position.set(x, 1.28, 1.2);
    building.add(frame, pane);
  });

  // Vintage sign "STARLIGHT POST"
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.postSign,
    roughness: 0.45,
    metalness: 0.15,
    emissive: 0x2a1408,
    emissiveIntensity: 0.3,
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.08), signMat);
  signBoard.position.set(0, 2.38, 1.22);
  building.add(signBoard);

  // Golden star finial on roof peak
  const peakStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), goldMat);
  peakStar.position.set(0, 3.65, 1.28);
  building.add(peakStar);

  // Warm doorway point light
  const porchLight = new THREE.PointLight(0xffcb72, 6, 8, 1.8);
  porchLight.position.set(0, 1.8, 2.1);
  building.add(porchLight);

  // Miniature companion cottages around the village
  const c1 = createMiniCottage(1.15, 0.95, 0.85, 0xe8dcc4, 0x213659, snowMat, warmGlowMat);
  c1.position.set(-3.3, 0.05, -1.6);
  c1.rotation.y = 0.45;
  group.add(c1);

  const c2 = createMiniCottage(1.0, 0.9, 0.78, 0xdfd0ba, 0x5c1928, snowMat, warmGlowMat);
  c2.position.set(2.9, 0.05, -1.5);
  c2.rotation.y = -0.52;
  group.add(c2);

  // Snow-covered pine grove framing the island
  const treeCoords: Array<[number, number, number]> = [
    [-4.1, -0.4, 1.55],
    [-2.5, -3.1, 1.85],
    [-0.9, -3.5, 1.65],
    [1.6, -3.2, 1.75],
    [3.8, -2.5, 1.45],
    [4.1, 0.4, 1.35],
    [-3.7, 1.4, 1.2],
  ];
  treeCoords.forEach(([x, z, h]) => {
    const t = createPineTree(h, snowMat, barkMat);
    t.position.set(x, 0, z);
    group.add(t);
  });

  // Hero Interactive Vintage Mailbox in foreground right
  const mailboxGroup = new THREE.Group();
  mailboxGroup.position.set(1.85, 0.0, 2.25);
  mailboxGroup.rotation.y = -0.35;
  group.add(mailboxGroup);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 1.45, 16), goldMat);
  post.position.y = 0.72;
  post.castShadow = true;
  mailboxGroup.add(post);

  const postCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.16, 16), burgundyMat);
  postCollar.position.y = 0.08;
  mailboxGroup.add(postCollar);

  const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 1.02), burgundyMat);
  boxBase.position.y = 1.6;
  boxBase.castShadow = true;
  mailboxGroup.add(boxBase);

  const boxArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 1.02, 18, 1, false, 0, Math.PI),
    burgundyMat
  );
  boxArch.rotation.z = Math.PI / 2;
  boxArch.rotation.y = Math.PI / 2;
  boxArch.position.y = 1.82;
  mailboxGroup.add(boxArch);

  // Gold edge trim on mailbox
  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.03, 10, 24, Math.PI), goldMat);
  trimRing.position.set(0, 1.82, 0.51);
  mailboxGroup.add(trimRing);

  const trimRingBack = trimRing.clone();
  trimRingBack.position.z = -0.51;
  mailboxGroup.add(trimRingBack);

  // Articulated mailbox front door (pivots down when opened)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0, 1.42, 0.52);
  mailboxGroup.add(doorPivot);

  const doorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.06), goldMat);
  doorPlate.position.y = 0.26;
  doorPivot.add(doorPlate);

  // Subtle brass flag (raises when hovered or opened)
  const flagPivot = new THREE.Group();
  flagPivot.position.set(0.41, 1.68, 0.15);
  mailboxGroup.add(flagPivot);

  const flagStem = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.03), goldMat);
  flagStem.position.y = 0.21;
  const flagPen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.24), warmGlowMat);
  flagPen.position.set(0, 0.38, -0.1);
  flagPivot.add(flagStem, flagPen);

  // Glowing golden letter peeking out inside mailbox
  const innerLetter = createFloatingEnvelope(goldMat, waxGlowMat);
  innerLetter.position.set(0, 1.72, 0.2);
  innerLetter.scale.setScalar(0.85);
  mailboxGroup.add(innerLetter);

  const mailboxHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starSprite,
      color: 0xffd982,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  mailboxHalo.position.set(0, 1.85, 0.35);
  mailboxHalo.scale.set(2.2, 2.2, 1);
  mailboxGroup.add(mailboxHalo);

  // Dedicated invisible hitbox proxy for easy clicking/hovering on desktop & mobile
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 2.2, 1.65),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitbox.position.y = 1.45;
  hitbox.userData.interactiveType = 'mailbox';
  mailboxGroup.add(hitbox);

  // Floating glowing envelopes orbiting the village
  const floatingEnvelopes: Array<{
    mesh: THREE.Group;
    angle: number;
    radius: number;
    yBase: number;
    speed: number;
  }> = [];
  for (let i = 0; i < 7; i++) {
    const env = createFloatingEnvelope(goldMat, waxGlowMat);
    const angle = (i / 7) * Math.PI * 2;
    const radius = 3.2 + (i % 3) * 1.15;
    const yBase = 1.9 + (i % 4) * 0.65;
    group.add(env);
    floatingEnvelopes.push({
      mesh: env,
      angle,
      radius,
      yBase,
      speed: 0.22 + (i % 3) * 0.05,
    });
  }

  // Flying sleigh carrying glowing letters
  const sleighGroup = new THREE.Group();
  const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.36, 0.48), burgundyMat);
  sleighBody.position.y = 0.24;
  sleighGroup.add(sleighBody);

  const sleighTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.08, 0.52), goldMat);
  sleighTrim.position.y = 0.42;
  sleighGroup.add(sleighTrim);

  [-0.22, 0.22].forEach((zOff) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.05), goldMat);
    runner.position.set(0, 0.04, zOff);
    sleighGroup.add(runner);
  });

  // Glowing letters stacked inside sleigh
  for (let i = 0; i < 3; i++) {
    const mail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.3), warmGlowMat);
    mail.position.set(-0.2 + i * 0.16, 0.52 + (i === 1 ? 0.08 : 0), (i - 1) * 0.06);
    mail.rotation.z = (i - 1) * 0.22;
    sleighGroup.add(mail);
  }

  // Stylized glowing reindeer lead silhouettes in front of sleigh
  const deerMat = new THREE.MeshStandardMaterial({
    color: 0xe6c88a,
    emissive: 0xd9a84e,
    emissiveIntensity: 0.4,
    roughness: 0.4,
  });
  for (let d = 0; d < 2; d++) {
    const deer = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.28, 4, 6), deerMat);
    torso.rotation.z = Math.PI / 2;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), deerMat);
    head.position.set(0.22, 0.15, 0);
    deer.add(torso, head);
    deer.position.set(1.15 + d * 0.65, 0.22, 0);
    sleighGroup.add(deer);
  }

  const sleighHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starSprite,
      color: 0xffe4a1,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sleighHalo.scale.set(2.4, 1.8, 1);
  sleighHalo.position.set(0.2, 0.45, 0);
  sleighGroup.add(sleighHalo);

  group.add(sleighGroup);

  // Soft sleigh star trail dots
  const trailCount = 26;
  const trailPositions = new Float32Array(trailCount * 3);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
  const trailPoints = new THREE.Points(
    trailGeo,
    new THREE.PointsMaterial({
      map: textures.starSprite,
      color: 0xf7da8e,
      size: 0.32,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(trailPoints);

  // State for mailbox opening animation
  let mailboxOpenTarget = 0;
  let mailboxOpenProgress = 0;
  let burstTimer = 0;

  return {
    group,
    mailboxHitTargets: [hitbox],
    triggerMailboxOpen: () => {
      mailboxOpenTarget = 1;
      burstTimer = 1.6;
    },
    update: (elapsed: number, delta: number, mailboxHovered: boolean) => {
      // Gentle levitation of the entire island
      group.position.y = Math.sin(elapsed * 0.65) * 0.14;

      // Drifting chimney smoke
      smokePuffs.forEach((puff, i) => {
        const cycle = (elapsed * 0.45 + i / smokePuffs.length) % 1;
        puff.position.set(
          1.0 + Math.sin(elapsed * 1.1 + i) * 0.16 + cycle * 0.55,
          3.95 + cycle * 2.2,
          -0.5 + cycle * 0.2
        );
        const s = 0.7 + cycle * 1.6;
        puff.scale.setScalar(s);
        (puff.material as THREE.MeshStandardMaterial).opacity = (1 - cycle) * 0.38;
      });

      // Orbiting envelopes
      floatingEnvelopes.forEach((item, i) => {
        const a = item.angle + elapsed * item.speed;
        item.mesh.position.set(
          Math.cos(a) * item.radius,
          item.yBase + Math.sin(elapsed * 1.4 + i) * 0.26,
          Math.sin(a) * item.radius * 0.75
        );
        item.mesh.rotation.y = -a + Math.PI / 2;
        item.mesh.rotation.z = Math.sin(elapsed * 1.2 + i) * 0.16;
      });

      // Flying sleigh elliptical arc around the post office
      const sleighAngle = elapsed * 0.36;
      const sx = Math.cos(sleighAngle) * 5.8;
      const sz = Math.sin(sleighAngle) * 3.6 - 0.8;
      const sy = 4.15 + Math.sin(sleighAngle * 2) * 0.65;
      sleighGroup.position.set(sx, sy, sz);
      const nextA = sleighAngle + 0.05;
      sleighGroup.lookAt(
        Math.cos(nextA) * 5.8,
        4.15 + Math.sin(nextA * 2) * 0.65,
        Math.sin(nextA) * 3.6 - 0.8
      );
      // Adjust orientation so sleigh faces +X travel vector properly
      sleighGroup.rotateY(-Math.PI / 2);

      // Update sparkling sleigh trail
      const tAttr = trailGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < trailCount; i++) {
        const ta = sleighAngle - i * 0.045;
        tAttr.setXYZ(
          i,
          Math.cos(ta) * 5.8 + Math.sin(i * 1.7 + elapsed) * 0.08,
          4.15 + Math.sin(ta * 2) * 0.65 + Math.cos(i * 2.1) * 0.08,
          Math.sin(ta) * 3.6 - 0.8
        );
      }
      tAttr.needsUpdate = true;

      // Mailbox animation
      mailboxOpenProgress = THREE.MathUtils.damp(mailboxOpenProgress, mailboxOpenTarget, 5.5, delta);
      doorPivot.rotation.x = mailboxOpenProgress * 1.45;
      const flagTarget = mailboxHovered || mailboxOpenTarget > 0.5 ? -0.05 : -1.15;
      flagPivot.rotation.z = THREE.MathUtils.damp(flagPivot.rotation.z, flagTarget, 7, delta);
      innerLetter.position.z = 0.2 + mailboxOpenProgress * 0.62;
      innerLetter.position.y = 1.72 + mailboxOpenProgress * 0.28 + Math.sin(elapsed * 2.2) * 0.03;

      if (burstTimer > 0) burstTimer = Math.max(0, burstTimer - delta);
      const targetHaloOpacity = mailboxHovered ? 0.92 : 0.45 + Math.sin(elapsed * 2.4) * 0.14;
      const mat = mailboxHalo.material as THREE.SpriteMaterial;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetHaloOpacity + (burstTimer > 0 ? 0.4 : 0), 6, delta);
      const haloScale = (mailboxHovered ? 2.8 : 2.15) + (burstTimer > 0 ? Math.sin(burstTimer * 6) * 0.45 : 0);
      mailboxHalo.scale.set(haloScale, haloScale, 1);

      peakStar.rotation.y = elapsed * 0.7;
    },
  };
}
