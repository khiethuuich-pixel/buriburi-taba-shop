/* ==========================================================================
   BURI BURI TABA — Sunlit Japanese Neighborhood Exterior Environment
   Inspired by cozy Kasukabe / Crayon Shin-chan street corners:
   Sky dome, drifting clouds, rolling hills, sakura trees + falling petals,
   tiled sidewalk, road & crosswalk, vending machine, bus stop, A-frame sign,
   park bench, lamps, picket fence, flower boxes, pink roof & neighbor houses.
   ========================================================================== */

import * as THREE from "three";

/* -------------------- Procedural Exterior Textures -------------------- */
function makeSkyDomeTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, "#66B8EE");
  g.addColorStop(0.32, "#9ED7FA");
  g.addColorStop(0.52, "#DEF3FF");
  g.addColorStop(0.64, "#FFF2DA");
  g.addColorStop(1.0, "#FCE6C8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrassTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#B8DF98";
  ctx.fillRect(0, 0, 256, 256);
  const cols = ["#A9D488", "#C4E7A5", "#AED98C", "#CDECA9"];
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 11, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePavingTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#F5E7D2";
  ctx.fillRect(0, 0, 256, 256);
  const sz = 64;
  const tones = ["#F6E9D5", "#EFE0C9", "#FAF0DF", "#ECDBC2"];
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = tones[(r * 3 + col) % tones.length];
      ctx.fillRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
      ctx.strokeStyle = "rgba(120, 96, 74, 0.14)";
      ctx.lineWidth = 2;
      ctx.strokeRect(col * sz + 2, r * sz + 2, sz - 4, sz - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoofTileTexture(c1 = "#F28BA5", c2 = "#FFA6BC") {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const y = r * 32;
    const off = (r % 2) * 16;
    for (let col = -1; col < 9; col++) {
      ctx.fillStyle = (col + r) % 2 === 0 ? c1 : c2;
      ctx.beginPath();
      ctx.arc(col * 32 + off + 16, y + 16, 17, 0, Math.PI, false);
      ctx.fill();
      ctx.strokeStyle = "rgba(80, 35, 48, 0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAFrameTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 340;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#3B3147";
  ctx.fillRect(0, 0, 256, 340);
  ctx.strokeStyle = "#FFF8EE";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 312);
  ctx.fillStyle = "#FFD23F";
  ctx.font = '800 38px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("MỞ CỬA", 128, 88);
  ctx.fillStyle = "#FFA7BE";
  ctx.font = '800 32px "Baloo 2", system-ui, sans-serif';
  ctx.fillText("BURI BURI", 128, 152);
  ctx.fillText("TABA", 128, 194);
  ctx.fillStyle = "#FFF8EE";
  ctx.font = '700 28px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText("CHỈ TỪ 39K", 128, 260);
  ctx.fillStyle = "#9BE0CC";
  ctx.fillRect(48, 286, 160, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBusStopTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#FFF8EE";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#48B59A";
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFF8EE";
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFD23F";
  ctx.fillRect(36, 102, 184, 52);
  ctx.fillStyle = "#241C1E";
  ctx.font = '800 36px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TRẠM BURI", 128, 128);
  ctx.fillStyle = "#E84E72";
  ctx.font = '700 26px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText("BUS STOP", 128, 72);
  ctx.fillText("★ 01 ★", 128, 184);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVendingFrontTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 420;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#FFAEC3";
  ctx.fillRect(0, 0, 256, 420);
  // Display window
  ctx.fillStyle = "#FFF9F0";
  ctx.fillRect(22, 26, 212, 198);
  ctx.strokeStyle = "#241C1E";
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 26, 212, 198);
  // 3 rows of colorful tiny drink cans
  const rowCols = ["#FF6B8B", "#FFD23F", "#66C7B0", "#8CC7F7", "#F8A4D8"];
  for (let r = 0; r < 3; r++) {
    const y = 44 + r * 62;
    ctx.fillStyle = "#EADAC6";
    ctx.fillRect(28, y + 40, 200, 7);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = rowCols[(i + r) % rowCols.length];
      ctx.fillRect(36 + i * 38, y + 4, 24, 34);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(39 + i * 38, y + 12, 18, 6);
    }
  }
  // Buttons & coin slot panel
  ctx.fillStyle = "#FFE5EC";
  ctx.fillRect(22, 244, 212, 46);
  ctx.fillStyle = "#241C1E";
  ctx.font = '800 24px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("NƯỚC BURI ♥", 128, 275);
  // Pickup flap
  ctx.fillStyle = "#3A3147";
  ctx.fillRect(34, 316, 188, 68);
  ctx.fillStyle = "#544865";
  ctx.fillRect(42, 324, 172, 18);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addShadows(obj) {
  obj.traverse((ch) => {
    if (ch.isMesh) {
      ch.castShadow = true;
      ch.receiveShadow = true;
    }
  });
  return obj;
}

/* -------------------- Main Exterior Builder -------------------- */
export function buildExterior(scene) {
  const ext = new THREE.Group();
  scene.add(ext);

  const matWood = new THREE.MeshStandardMaterial({ color: 0xC99363, roughness: 0.72 });
  const matDarkWood = new THREE.MeshStandardMaterial({ color: 0x9E6B42, roughness: 0.78 });
  const matWhite = new THREE.MeshStandardMaterial({ color: 0xFFFBF2, roughness: 0.8 });
  const matIndigo = new THREE.MeshStandardMaterial({ color: 0x302642, roughness: 0.65 });
  const matGlow = new THREE.MeshStandardMaterial({ color: 0xFFF2BC, emissive: 0xFFD23F, emissiveIntensity: 1.0, roughness: 0.25 });

  /* 1. Gradient Sky Dome & Golden Sun */
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(54, 28, 18),
    new THREE.MeshBasicMaterial({ map: makeSkyDomeTexture(), side: THREE.BackSide, fog: false })
  );
  ext.add(skyDome);

  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 18, 16),
    new THREE.MeshBasicMaterial({ color: 0xFFF5C4, fog: false })
  );
  sunOrb.position.set(-22, 24, -26);
  ext.add(sunOrb);

  /* 2. Fluffy Drifting 3D Clouds */
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.96, fog: false });
  const clouds = [];
  const cloudDefs = [
    [-20, 12.5, -18, 1.4],
    [-4, 14.0, -24, 1.7],
    [16, 11.8, -19, 1.3],
    [24, 13.5, -6, 1.15],
    [-24, 11.2, -3, 1.1],
    [8, 14.8, -12, 1.05],
    [-12, 10.6, 6, 0.95]
  ];
  cloudDefs.forEach(([x, y, z, s], idx) => {
    const g = new THREE.Group();
    [
      [0, 0, 0, 1.25],
      [-1.1, -0.25, 0.1, 0.9],
      [1.15, -0.2, -0.1, 0.95],
      [0.45, 0.45, 0.05, 0.85],
      [-0.45, 0.35, -0.05, 0.78]
    ].forEach(([px, py, pz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      puff.scale.set(1.2, 0.76, 0.95);
      puff.position.set(px, py, pz);
      g.add(puff);
    });
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    ext.add(g);
    clouds.push({ group: g, speed: 0.3 + (idx % 3) * 0.16, baseY: y });
  });

  /* 3. Lush Sunlit Grass Lawn & Distant Rolling Hills */
  const lawn = new THREE.Mesh(
    new THREE.CircleGeometry(54, 48),
    new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.95 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.34;
  lawn.receiveShadow = true;
  ext.add(lawn);

  const hillColors = [0xA9D996, 0x9DCF8B, 0xBCE3A2];
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + 0.15;
    // Keep front-center road slightly flatter for clean camera views
    if (Math.sin(angle) > 0.78) continue;
    const dist = 30 + (i % 3) * 4.5;
    const r = 9.5 + (i % 4) * 2.2;
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(r, 18, 12),
      new THREE.MeshStandardMaterial({ color: hillColors[i % hillColors.length], roughness: 0.96 })
    );
    hill.scale.set(1.5, 0.42 + (i % 3) * 0.12, 1.0);
    hill.position.set(Math.cos(angle) * dist, -0.7, Math.sin(angle) * dist);
    hill.receiveShadow = true;
    ext.add(hill);
  }

  /* 4. Tiled Sidewalk Courtyard, Stoop & Road with Zebra Crosswalk */
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(22.5, 0.12, 14.0),
    new THREE.MeshStandardMaterial({ map: makePavingTexture(), roughness: 0.84 })
  );
  sidewalk.position.set(0, -0.29, 0.35);
  sidewalk.receiveShadow = true;
  ext.add(sidewalk);

  // Cute curb along the street edge
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(23.0, 0.16, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xE6D8C5, roughness: 0.85 })
  );
  curb.position.set(0, -0.27, 7.35);
  curb.receiveShadow = true;
  ext.add(curb);

  // Narrow cozy Japanese street running in front
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(92, 0.08, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x73717C, roughness: 0.92 })
  );
  road.position.set(0, -0.31, 9.85);
  road.receiveShadow = true;
  ext.add(road);

  // Far opposite sidewalk edge
  const oppSidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(92, 0.12, 2.2),
    new THREE.MeshStandardMaterial({ map: makePavingTexture(), roughness: 0.86 })
  );
  oppSidewalk.position.set(0, -0.29, 13.2);
  oppSidewalk.receiveShadow = true;
  ext.add(oppSidewalk);

  // Dashed road centerline
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xFFF7E8 });
  for (let x = -28; x <= 28; x += 4.2) {
    if (x > -9.6 && x < -5.8) continue; // gap for crosswalk
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.16), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, -0.265, 9.85);
    ext.add(dash);
  }

  // Zebra crosswalk at left corner outside TRẠM BURI
  for (let i = 0; i < 6; i++) {
    const zStripe = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.44), stripeMat);
    zStripe.rotation.x = -Math.PI / 2;
    zStripe.position.set(-7.6, -0.264, 8.0 + i * 0.74);
    ext.add(zStripe);
  }

  // Front entrance doormat right at threshold
  const matWelcome = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.05, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xFF8FA8, roughness: 0.9 })
  );
  matWelcome.position.set(0, -0.21, 5.28);
  matWelcome.receiveShadow = true;
  ext.add(matWelcome);

  /* 5. Cozy Boutique Roof & Exterior Window Flower Box */
  // Proper A-peak pastel pink tiled roof framing the rear half of the cutaway dollhouse
  const roofMat = new THREE.MeshStandardMaterial({ map: makeRoofTileTexture("#F18EA8", "#FFABC0"), roughness: 0.65 });
  const ridgeZ = -2.25;
  const ridgeY = 5.95;
  const slopeLen = 3.2;
  const slopeAng = 0.34;
  const dz = (slopeLen / 2) * Math.cos(slopeAng);
  const dy = (slopeLen / 2) * Math.sin(slopeAng);

  const roofSlopeBack = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.22, slopeLen), roofMat);
  roofSlopeBack.position.set(0, ridgeY - dy, ridgeZ - dz);
  roofSlopeBack.rotation.x = -slopeAng;

  const roofSlopeFront = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.22, slopeLen), roofMat);
  roofSlopeFront.position.set(0, ridgeY - dy, ridgeZ + dz);
  roofSlopeFront.rotation.x = slopeAng;

  const roofRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 13.7, 12), matDarkWood);
  roofRidge.rotation.z = Math.PI / 2;
  roofRidge.position.set(0, ridgeY + 0.04, ridgeZ);

  // Cute triangular gable fills sealing left/right attic triangles under the A-peak
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-dz * 1.9, 4.78);
  gableShape.lineTo(dz * 1.9, 4.78);
  gableShape.lineTo(0, ridgeY);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  const gableMat = new THREE.MeshStandardMaterial({ color: 0xFFF7EB, roughness: 0.8 });
  const gableL = new THREE.Mesh(gableGeo, gableMat);
  gableL.position.set(-6.24, 0, ridgeZ);
  const gableR = new THREE.Mesh(gableGeo, gableMat);
  gableR.position.set(6.0, 0, ridgeZ);

  // Decorative wood trim cap along top of open side walls so front view stays crisp
  const trimBack = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.22, 0.42), matWood);
  trimBack.position.set(0, 4.78, -4.55);
  const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 9.7), matWood);
  trimLeft.position.set(-6.12, 4.78, 0.08);
  const trimRight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 9.7), matWood);
  trimRight.position.set(6.12, 4.78, 0.08);

  // Cute miniature pink-brick chimney nestled cleanly into back slope
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.85), new THREE.MeshStandardMaterial({ color: 0xFFE3EC, roughness: 0.78 }));
  chimney.position.set(3.8, 6.08, -3.15);
  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 1.06), matDarkWood);
  chimCap.position.set(3.8, 6.79, -3.15);

  const roofGroup = addShadows(new THREE.Group());
  roofGroup.add(roofSlopeBack, roofSlopeFront, roofRidge, gableL, gableR, trimBack, trimLeft, trimRight, chimney, chimCap);
  ext.add(roofGroup);

  // Exterior flower box right below the sunny left window!
  const fBox = new THREE.Group();
  const fTrough = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 3.6), matWood);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x6BB970, roughness: 0.75 });
  const flCols = [0xFF7FA3, 0xFFD23F, 0xFFF7EB, 0xFFAEC5];
  for (let i = 0; i < 10; i++) {
    const z = -1.45 + i * 0.32;
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat);
    bush.position.set(0, 0.26, z);
    fBox.add(bush);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), new THREE.MeshStandardMaterial({ color: flCols[i % flCols.length], roughness: 0.5 }));
    fl.position.set(-0.08 + (i % 2) * 0.14, 0.42 + (i % 3) * 0.04, z);
    fBox.add(fl);
  }
  fBox.add(fTrough);
  fBox.position.set(-6.5, 1.08, 0.3);
  ext.add(addShadows(fBox));

  /* 6. Blooming 3D Sakura (Cherry Blossom) Trees */
  const sakuraMats = [
    new THREE.MeshStandardMaterial({ color: 0xFFBCD0, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0xFFD9E5, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0xFFA1BD, roughness: 0.85 })
  ];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x875B43, roughness: 0.88 });
  const trees = [];

  function makeSakuraTree(x, z, scale = 1.0, rot = 0) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 2.5, 12), trunkMat);
    trunk.position.y = 1.25;
    trunk.rotation.z = 0.06;
    const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 1.5, 8), trunkMat);
    branch1.position.set(0.55, 2.25, 0.12);
    branch1.rotation.z = -0.68;
    const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.4, 8), trunkMat);
    branch2.position.set(-0.5, 2.4, -0.15);
    branch2.rotation.z = 0.62;
    g.add(trunk, branch1, branch2);

    const canopy = new THREE.Group();
    const puffs = [
      [0, 3.35, 0, 1.15],
      [-0.95, 2.95, -0.2, 0.92],
      [0.98, 2.9, 0.2, 0.96],
      [-0.35, 3.1, 0.82, 0.82],
      [0.42, 3.05, -0.78, 0.85],
      [0.2, 3.95, 0.15, 0.84],
      [-0.6, 3.6, -0.2, 0.72]
    ];
    puffs.forEach(([px, py, pz, r], idx) => {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), sakuraMats[idx % sakuraMats.length]);
      sp.scale.set(1.12, 0.82, 1.06);
      sp.position.set(px, py, pz);
      canopy.add(sp);
    });
    g.add(canopy);
    g.position.set(x, -0.25, z);
    g.scale.setScalar(scale);
    g.rotation.y = rot;
    ext.add(addShadows(g));
    trees.push({ canopy, phase: Math.random() * Math.PI * 2 });
  }

  // Hero sakura right outside the open boutique window!
  makeSakuraTree(-9.4, 0.05, 1.12, 0.4);
  makeSakuraTree(-11.1, 4.45, 0.96, 1.4);
  makeSakuraTree(-10.8, -5.8, 1.25, 2.1);
  makeSakuraTree(10.8, -5.5, 1.2, 0.9);
  makeSakuraTree(10.7, 4.9, 0.95, 2.7);

  /* 7. Falling Sakura Petals Particle System */
  const petalCount = 150;
  const petalPos = new Float32Array(petalCount * 3);
  const petalSpeed = new Float32Array(petalCount);
  for (let i = 0; i < petalCount; i++) {
    petalPos[i * 3] = (Math.random() - 0.5) * 32;
    petalPos[i * 3 + 1] = 0.2 + Math.random() * 9.0;
    petalPos[i * 3 + 2] = -8 + Math.random() * 20;
    petalSpeed[i] = 0.35 + Math.random() * 0.45;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute("position", new THREE.BufferAttribute(petalPos, 3));
  const sakuraPetals = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xFFB5CA, size: 0.16, transparent: true, opacity: 0.88 })
  );
  ext.add(sakuraPetals);

  /* 8. White Picket Fence & Garden Shrubs */
  function addFenceRow(x1, z1, x2, z2, count) {
    const g = new THREE.Group();
    const dx = (x2 - x1) / count;
    const dz = (z2 - z1) / count;
    const len = Math.hypot(x2 - x1, z2 - z1);
    const angle = Math.atan2(x2 - x1, z2 - z1);
    for (let i = 0; i <= count; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.08), matWhite);
      post.position.set(x1 + dx * i, 0.2, z1 + dz * i);
      post.rotation.y = angle + Math.PI / 2;
      g.add(post);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 4), matWhite);
      cap.position.set(x1 + dx * i, 0.72, z1 + dz * i);
      cap.rotation.y = Math.PI / 4;
      g.add(cap);
    }
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(len, 0.08, 0.05), matWhite);
    railTop.position.set((x1 + x2) / 2, 0.44, (z1 + z2) / 2);
    railTop.rotation.y = -angle + Math.PI / 2;
    const railBot = railTop.clone();
    railBot.position.y = 0.04;
    g.add(railTop, railBot);
    ext.add(addShadows(g));
  }

  addFenceRow(-11.2, -6.5, 11.2, -6.5, 22);
  addFenceRow(-11.2, -6.5, -11.2, 6.8, 12);
  addFenceRow(11.2, -6.5, 11.2, 6.8, 12);

  // Garden bushes & daisies flanking the fence
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x76BF7A, roughness: 0.9 });
  [
    [-8.4, -5.6], [-7.4, -5.7], [7.6, -5.6], [8.8, -5.7],
    [-10.1, -2.5], [-10.0, 2.8], [9.8, -2.2], [9.9, 3.0]
  ].forEach(([bx, bz], i) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.6 + (i % 2) * 0.15, 12, 10), shrubMat);
    sh.scale.set(1.25, 0.75, 1.0);
    sh.position.set(bx, 0.05, bz);
    ext.add(addShadows(sh));
    for (let f = 0; f < 3; f++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: flCols[(i + f) % flCols.length] }));
      fl.position.set(bx + (f - 1) * 0.3, 0.42 + (f % 2) * 0.08, bz + 0.35);
      ext.add(fl);
    }
  });

  /* 9. Japanese Street Props: Lamps, Bench, A-Frame Sign, Vending Machine, Bus Stop, Mailbox */
  function makeStreetLamp(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.35, 12), matIndigo);
    base.position.y = 0.175;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 3.6, 10), matIndigo);
    pole.position.y = 2.0;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), matIndigo);
    arm.position.set(0, 3.78, 0.2);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), matGlow);
    globe.position.set(0, 3.68, 0.42);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 12), matIndigo);
    hat.position.set(0, 3.92, 0.42);
    g.add(base, pole, arm, globe, hat);
    g.position.set(x, -0.23, z);
    ext.add(addShadows(g));
  }
  makeStreetLamp(-6.9, 6.45);
  makeStreetLamp(7.5, 6.45);

  // Cute wooden park bench
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 0.56), matWood);
  seat.position.y = 0.48;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.5, 0.09), matWood);
  back.position.set(0, 0.85, -0.24);
  back.rotation.x = -0.18;
  [-0.72, 0.72].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.5), matIndigo);
    leg.position.set(lx, 0.26, 0);
    bench.add(leg);
  });
  bench.add(seat, back);
  bench.position.set(-8.2, -0.23, 5.25);
  bench.rotation.y = 0.28;
  ext.add(addShadows(bench));

  // A-frame wooden chalkboard sign right outside front right entrance
  const aFrame = new THREE.Group();
  const afMatFront = new THREE.MeshStandardMaterial({ map: makeAFrameTexture(), roughness: 0.7 });
  const boardF = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.06, 0.05), afMatFront);
  boardF.position.set(0, 0.54, 0.18);
  boardF.rotation.x = -0.22;
  const boardB = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.06, 0.05), matWood);
  boardB.position.set(0, 0.54, -0.18);
  boardB.rotation.x = 0.22;
  aFrame.add(boardF, boardB);
  aFrame.position.set(4.5, -0.23, 5.85);
  aFrame.rotation.y = -0.3;
  ext.add(addShadows(aFrame));

  // Pastel pink Japanese vending machine on right sidewalk
  const vend = new THREE.Group();
  const vBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.05, 0.78), new THREE.MeshStandardMaterial({ color: 0xFFAEC3, roughness: 0.45 }));
  vBody.position.y = 1.025;
  const vFront = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.96), new THREE.MeshStandardMaterial({ map: makeVendingFrontTexture(), roughness: 0.35 }));
  vFront.position.set(0, 1.03, 0.396);
  const vTop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 0.84), matWhite);
  vTop.position.y = 2.08;
  vend.add(vBody, vFront, vTop);
  vend.position.set(7.75, -0.23, 0.85);
  vend.rotation.y = -0.22;
  ext.add(addShadows(vend));

  // Cute coral red Japanese mailbox
  const mBox = new THREE.Group();
  const mbPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 10), matIndigo);
  mbPost.position.y = 0.475;
  const mbBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.38), new THREE.MeshStandardMaterial({ color: 0xFF5D73, roughness: 0.42 }));
  mbBody.position.y = 1.1;
  const mbSlot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.04), matIndigo);
  mbSlot.position.set(0, 1.24, 0.195);
  mBox.add(mbPost, mbBody, mbSlot);
  mBox.position.set(-5.75, -0.23, 6.25);
  ext.add(addShadows(mBox));

  // Charming "TRẠM BURI" bus stop sign beside crosswalk
  const busStop = new THREE.Group();
  const bsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.18, 16), matWhite);
  bsBase.position.y = 0.09;
  const bsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.35, 10), new THREE.MeshStandardMaterial({ color: 0x48B59A, roughness: 0.5 }));
  bsPole.position.y = 1.25;
  const bsDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24),
    new THREE.MeshStandardMaterial({ map: makeBusStopTexture(), roughness: 0.45 })
  );
  bsDisc.rotation.x = Math.PI / 2;
  bsDisc.position.y = 2.45;
  busStop.add(bsBase, bsPole, bsDisc);
  busStop.position.set(-8.85, -0.23, 7.02);
  ext.add(addShadows(busStop));

  /* 10. Cozy Stylized Neighboring Houses for Full 360° Depth */
  function makeNeighborHouse(x, z, wallCol, roofCol, rotY = 0, s = 1.0) {
    const h = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.2, 5.2), new THREE.MeshStandardMaterial({ color: wallCol, roughness: 0.85 }));
    walls.position.y = 2.1;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.1, 2.6, 4), new THREE.MeshStandardMaterial({ color: roofCol, roughness: 0.72 }));
    roof.position.y = 5.4;
    roof.rotation.y = Math.PI / 4;
    const winMat = new THREE.MeshBasicMaterial({ color: 0xFFF4CC });
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.12), winMat);
    win1.position.set(-1.3, 2.5, 2.6);
    const win2 = win1.clone();
    win2.position.x = 1.3;
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.12), matWood);
    door.position.set(0, 0.95, 2.6);
    h.add(walls, roof, win1, win2, door);
    h.position.set(x, -0.34, z);
    h.rotation.y = rotY;
    h.scale.setScalar(s);
    ext.add(addShadows(h));
  }

  makeNeighborHouse(-18.2, -5.8, 0xFFF6E3, 0xF7B86E, 0.25, 1.05);
  makeNeighborHouse(18.0, -5.0, 0xF0FAF6, 0x6BBFA8, -0.25, 1.0);
  makeNeighborHouse(-1.5, -16.5, 0xF2F7FF, 0x89BCEB, 0.05, 1.15);

  /* Animation updater called from main loop */
  function update(elapsed, dt) {
    // Gently drift clouds across sky
    for (const c of clouds) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 34) c.group.position.x = -34;
      c.group.position.y = c.baseY + Math.sin(elapsed * 0.4 + c.baseY) * 0.14;
    }
    // Gentle breeze sway on sakura canopies
    for (const tr of trees) {
      tr.canopy.rotation.z = Math.sin(elapsed * 0.9 + tr.phase) * 0.025;
      tr.canopy.rotation.x = Math.cos(elapsed * 0.7 + tr.phase) * 0.015;
    }
    // Diagonal drifting falling sakura petals
    const pos = petalGeo.getAttribute("position");
    for (let i = 0; i < petalCount; i++) {
      let px = pos.getX(i) + (0.28 + Math.sin(elapsed + i) * 0.18) * dt;
      let py = pos.getY(i) - petalSpeed[i] * dt;
      let pz = pos.getZ(i) + Math.cos(elapsed * 0.8 + i) * 0.12 * dt;
      if (py < 0.05) {
        py = 8.4 + Math.random() * 1.4;
        px = -16 + Math.random() * 30;
        pz = -7.5 + Math.random() * 19;
      }
      if (px > 18) px = -16;
      pos.setXYZ(i, px, py, pz);
    }
    pos.needsUpdate = true;
  }

  return { clouds, sakuraPetals, trees, update };
}
