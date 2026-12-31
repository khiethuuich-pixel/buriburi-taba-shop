/* ==========================================================================
   BURI BURI TABA — Assou Countryside Café Exterior (Hand-Painted Anime Style)
   Inspired by Shin chan: Me and the Professor on Summer Vacation (Assou City):
   - Blue-slate kawara tiled café roof, red porch awning, cream café signboard
   - Wooden porch deck with yellow booth seats, stone retaining walls & ramp
   - Winding sparkling blue stream, concrete bridges & wooden hillside stairs
   - White curved steel guardrails, sandy country road, utility pole & wires
   - Lush sunlit summer green trees, wildflowers, garden plot & grazing cow
   - Flat-roofed back building, left blue-roof farmhouse, right station & tunnel
   - Vintage red cylindrical postbox, animated BURI BUS 01 & Day/Sunset/Night
   ========================================================================== */

import * as THREE from "three";

/* -------------------- Procedural Hand-Painted Textures -------------------- */
function makeSkyDomeTexture(stops) {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([pos, col]) => g.addColorStop(pos, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWatercolorGroundTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#8DC658";
  ctx.fillRect(0, 0, 512, 512);
  const tones = ["#7DB949", "#A2D468", "#6EA841", "#B2DB73", "#92C456", "#D9CC9A"];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = tones[i % (i % 14 === 0 ? 6 : 5)];
    ctx.globalAlpha = i % 14 === 0 ? 0.32 : 0.48;
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeKawaraTileTexture(c1 = "#557182", c2 = "#6C899A") {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = c1;
  ctx.fillRect(0, 0, 256, 256);
  // Japanese vertical slate roof ribs + horizontal overlap lines
  for (let col = 0; col < 16; col++) {
    ctx.fillStyle = col % 2 === 0 ? c1 : c2;
    ctx.fillRect(col * 16, 0, 14, 256);
    ctx.fillStyle = "rgba(25, 36, 46, 0.25)";
    ctx.fillRect(col * 16 + 14, 0, 2, 256);
  }
  for (let r = 0; r < 10; r++) {
    ctx.fillStyle = "rgba(25, 36, 46, 0.22)";
    ctx.fillRect(0, r * 26, 256, 3);
    ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
    ctx.fillRect(0, r * 26 + 3, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStoneWallTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#7D7F7A";
  ctx.fillRect(0, 0, 256, 128);
  const stones = ["#A9AAA3", "#959891", "#B7B8B0", "#8D9089", "#A1A39B"];
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 20;
    for (let col = -1; col < 7; col++) {
      const x = col * 42 + off;
      const y = r * 32;
      ctx.fillStyle = stones[(r * 3 + col + 8) % stones.length];
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, 38, 28, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 62, 58, 0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRoadTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#CFC7B8";
  ctx.fillRect(0, 0, 256, 256);
  const speckles = ["#C4BBA9", "#D7D0C2", "#DAC69B", "#C0B8A8"];
  for (let i = 0; i < 360; i++) {
    ctx.fillStyle = speckles[i % speckles.length];
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWaterTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4D8EB5";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(195, 236, 255, 0.35)" : "rgba(50, 102, 138, 0.3)";
    ctx.lineWidth = 3 + (i % 3);
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 5, x + 44, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCafeSignTexture() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 176;
  const ctx = c.getContext("2d");
  // Upper white signboard ("Cafe & Taba") + lower deep espresso banner
  ctx.fillStyle = "#FFFDF6";
  ctx.fillRect(0, 0, 640, 100);
  ctx.fillStyle = "#2E2528";
  ctx.fillRect(0, 100, 640, 76);
  ctx.strokeStyle = "#241C1E";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 632, 168);
  ctx.fillStyle = "#3A3133";
  ctx.font = '700 44px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Cafe & Taba", 320, 52);
  ctx.fillStyle = "#FFD23F";
  ctx.font = '800 44px "Baloo 2", system-ui, sans-serif';
  ctx.fillText("BURI BURI TABA", 320, 139);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBusSignTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 72;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#2F2542";
  ctx.fillRect(0, 0, 256, 72);
  ctx.strokeStyle = "#FFD23F";
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 64);
  ctx.fillStyle = "#FFD23F";
  ctx.font = '800 34px "Baloo 2", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BURI BUS 01", 128, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSoilPlotTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#B89468";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#8E6A44" : "#A67F54";
    ctx.fillRect(14, 18 + i * 38, 228, 22);
    ctx.fillStyle = "rgba(70, 50, 30, 0.28)";
    ctx.fillRect(14, 40 + i * 38, 228, 4);
  }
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

  const matWood = new THREE.MeshStandardMaterial({ color: 0xB98758, roughness: 0.78 });
  const matDarkWood = new THREE.MeshStandardMaterial({ color: 0x6D4E35, roughness: 0.82 });
  const matWhite = new THREE.MeshStandardMaterial({ color: 0xF7F5EE, roughness: 0.8 });
  const matConcrete = new THREE.MeshStandardMaterial({ color: 0xC8C8C2, roughness: 0.86 });
  const matStone = new THREE.MeshStandardMaterial({ map: makeStoneWallTexture(), roughness: 0.88 });
  const matAwningRed = new THREE.MeshStandardMaterial({ color: 0xC84D52, roughness: 0.68 });
  const matYellowBooth = new THREE.MeshStandardMaterial({ color: 0xEED14B, roughness: 0.72 });
  const matSlate = new THREE.MeshStandardMaterial({ map: makeKawaraTileTexture("#516978", "#658090"), roughness: 0.68 });
  const matRoad = new THREE.MeshStandardMaterial({ map: makeRoadTexture(), roughness: 0.9 });
  const matIndigo = new THREE.MeshStandardMaterial({ color: 0x332D3F, roughness: 0.72 });
  const matGlow = new THREE.MeshStandardMaterial({ color: 0xFFF2BC, emissive: 0xFFD23F, emissiveIntensity: 0.55, roughness: 0.25 });
  const cafeSignTex = makeCafeSignTexture();
  const cafeSignMat = new THREE.MeshStandardMaterial({
    map: cafeSignTex,
    emissive: 0xFFFFFF,
    emissiveMap: cafeSignTex,
    emissiveIntensity: 0.08,
    roughness: 0.45
  });
  const neighborWinMat = new THREE.MeshStandardMaterial({ color: 0x9CB2BA, emissive: 0xFFCA62, emissiveIntensity: 0.08, roughness: 0.35 });
  const waterTex = makeWaterTexture();
  const waterMat = new THREE.MeshStandardMaterial({
    map: waterTex,
    color: 0x6BB0D4,
    roughness: 0.16,
    metalness: 0.14,
    transparent: true,
    opacity: 0.92
  });
  const lampLights = [];

  /* 1. Multi-Mood Gradient Sky Dome, Sun, Moon & Twinkling Stars */
  const skyTexDay = makeSkyDomeTexture([
    [0.0, "#68B9EA"], [0.32, "#A6DCFA"], [0.52, "#DEF3EC"], [0.64, "#F5F4DA"], [1.0, "#DCEAC6"]
  ]);
  const skyTexSunset = makeSkyDomeTexture([
    [0.0, "#4B4478"], [0.28, "#C66D8B"], [0.48, "#F89B74"], [0.62, "#FFD28B"], [1.0, "#EFA97E"]
  ]);
  const skyTexNight = makeSkyDomeTexture([
    [0.0, "#0D1635"], [0.30, "#192658"], [0.50, "#2C3970"], [0.66, "#3C3B66"], [1.0, "#1D2140"]
  ]);

  const skyDomeMat = new THREE.MeshBasicMaterial({ map: skyTexDay, side: THREE.BackSide, fog: false });
  ext.add(new THREE.Mesh(new THREE.SphereGeometry(58, 28, 18), skyDomeMat));

  const sunOrbMat = new THREE.MeshBasicMaterial({ color: 0xFFF5C4, fog: false });
  const sunOrb = new THREE.Mesh(new THREE.SphereGeometry(2.8, 18, 16), sunOrbMat);
  sunOrb.position.set(-24, 25, -28);
  ext.add(sunOrb);

  const moonGroup = new THREE.Group();
  moonGroup.add(
    new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 18), new THREE.MeshBasicMaterial({ color: 0xFFF3BA, fog: false })),
    new THREE.Mesh(new THREE.SphereGeometry(3.3, 16, 14), new THREE.MeshBasicMaterial({ color: 0xFFE99A, transparent: true, opacity: 0.16, fog: false }))
  );
  moonGroup.position.set(14.5, 13.8, -32);
  moonGroup.visible = false;
  ext.add(moonGroup);

  const starCount = 240;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = 0.08 + Math.random() * 1.15;
    starPos[i * 3] = 52 * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = 52 * Math.cos(phi) + 2;
    starPos[i * 3 + 2] = 52 * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xFFF7D6, size: 0.56, transparent: true, opacity: 0, fog: false });
  ext.add(new THREE.Points(starGeo, starMat));

  /* 2. Fluffy Clouds */
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.96, fog: false });
  const clouds = [];
  [
    [-22, 13.5, -20, 1.4], [-4, 15.0, -26, 1.7], [18, 12.6, -21, 1.3],
    [25, 14.0, -6, 1.1], [-26, 12.0, -2, 1.1], [8, 15.4, -14, 1.05]
  ].forEach(([x, y, z, s], idx) => {
    const g = new THREE.Group();
    [[0, 0, 0, 1.25], [-1.1, -0.25, 0.1, 0.9], [1.15, -0.2, -0.1, 0.95], [0.45, 0.45, 0.05, 0.85]].forEach(([px, py, pz, r]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudMat);
      p.scale.set(1.2, 0.72, 0.95);
      p.position.set(px, py, pz);
      g.add(p);
    });
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    ext.add(g);
    clouds.push({ group: g, speed: 0.28 + (idx % 3) * 0.14, baseY: y });
  });

  /* 3. Lush Watercolor Summer Ground, Hills & Sandy Paths */
  const lawn = new THREE.Mesh(
    new THREE.CircleGeometry(58, 56),
    new THREE.MeshStandardMaterial({ map: makeWatercolorGroundTexture(), roughness: 0.95 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.34;
  lawn.receiveShadow = true;
  ext.add(lawn);

  const hillCols = [0x6BB148, 0x82C252, 0x589C3C, 0x99CE5B];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.1;
    // Keep ALL hills strictly behind the town so the front road, bus & river stay completely clear
    if (Math.sin(a) > -0.12) continue;
    const dist = 34 + (i % 3) * 5;
    const r = 10 + (i % 4) * 2.5;
    const hill = new THREE.Mesh(
      new THREE.SphereGeometry(r, 18, 12),
      new THREE.MeshStandardMaterial({ color: hillCols[i % hillCols.length], roughness: 0.96 })
    );
    hill.scale.set(1.6, 0.36 + (i % 3) * 0.12, 1.0);
    hill.position.set(Math.cos(a) * dist, -0.8, Math.sin(a) * dist);
    hill.receiveShadow = true;
    ext.add(hill);
  }

  /* Curved Sandy/Concrete Country Road */
  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(92, 0.08, 6.2), matRoad);
  mainRoad.position.set(0, -0.3, 10.6);
  mainRoad.receiveShadow = true;
  ext.add(mainRoad);

  // Diagonal upper dirt/gravel lane behind the café toward the station!
  const laneBack = new THREE.Mesh(new THREE.BoxGeometry(36, 0.07, 4.4), matRoad);
  laneBack.position.set(12.2, -0.305, -2.5);
  laneBack.rotation.y = 0.25;
  laneBack.receiveShadow = true;
  ext.add(laneBack);

  const laneMid = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.07, 13.5), matRoad);
  laneMid.position.set(7.8, -0.304, -7.8);
  laneMid.rotation.y = 0.35;
  laneMid.receiveShadow = true;
  ext.add(laneMid);

  // Sandy dirt patch around the red postbox & café rear right
  const sandPatch = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 24),
    new THREE.MeshStandardMaterial({ color: 0xDDD0A7, roughness: 0.95 })
  );
  sandPatch.rotation.x = -Math.PI / 2;
  sandPatch.position.set(7.2, -0.295, -4.4);
  sandPatch.receiveShadow = true;
  ext.add(sandPatch);

  /* 4. Sparkling Blue Winding Stream / Canal & Concrete Bridges */
  // Left canal bed curving along front-left edge
  const canalL = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.09, 2.5), waterMat);
  canalL.position.set(-10.5, -0.285, 5.8);
  canalL.rotation.y = -0.32;
  ext.add(canalL);

  // Right canal pool winding beside the café steps & under the road bridge!
  const canalR1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.09, 3.0), waterMat);
  canalR1.position.set(9.8, -0.285, 5.1);
  canalR1.rotation.y = 0.38;
  ext.add(canalR1);

  const canalR2 = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.09, 3.4), waterMat);
  canalR2.position.set(16.2, -0.285, 2.4);
  canalR2.rotation.y = -0.15;
  ext.add(canalR2);

  // Cute concrete footbridge on left road bend (matching left side of screenshot)
  function makeBridge(x, z, w, d, rotY = 0) {
    const b = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), matConcrete);
    deck.position.y = 0.06;
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, d), matConcrete);
    railL.position.set(-w / 2 + 0.09, 0.38, 0);
    const railR = railL.clone();
    railR.position.x = w / 2 - 0.09;
    b.add(deck, railL, railR);
    b.position.set(x, -0.24, z);
    b.rotation.y = rotY;
    ext.add(addShadows(b));
  }
  makeBridge(-13.8, 5.5, 3.8, 4.4, -0.25);
  makeBridge(13.2, 4.4, 3.4, 4.8, 0.45);

  // Small flat stepping slab over right canal near the café stairs
  const stepBridge = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.3), matConcrete);
  stepBridge.position.set(9.75, -0.17, 4.55);
  stepBridge.rotation.y = 0.36;
  ext.add(addShadows(stepBridge));

  // Stone retaining walls flanking the café foundation edges
  const stoneL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 7.6), matStone);
  stoneL.position.set(-6.45, -0.02, 2.1);
  const stoneR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 7.6), matStone);
  stoneR.position.set(6.45, -0.02, 2.1);
  const stoneFL = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.64, 0.5), matStone);
  stoneFL.position.set(-4.3, -0.04, 6.22);
  const stoneFR = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.64, 0.5), matStone);
  stoneFR.position.set(4.3, -0.04, 6.22);
  ext.add(addShadows(stoneL), addShadows(stoneR), addShadows(stoneFL), addShadows(stoneFR));

  /* 5. Café Exterior Wrapper on Our Taba Shop (Assou Café Style!) */
  // Proper A-peak blue-slate kawara tiled roof framing the rear half cleanly
  const ridgeZ = -2.1;
  const ridgeY = 6.18;
  const slopeLen = 3.55;
  const slopeAng = 0.39;
  const dz = (slopeLen / 2) * Math.cos(slopeAng);
  const dy = (slopeLen / 2) * Math.sin(slopeAng);

  const roofBack = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.24, slopeLen), matSlate);
  roofBack.position.set(0, ridgeY - dy, ridgeZ - dz);
  roofBack.rotation.x = -slopeAng;

  const roofFront = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.24, slopeLen), matSlate);
  roofFront.position.set(0, ridgeY - dy, ridgeZ + dz);
  roofFront.rotation.x = slopeAng;

  const roofRidge = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 13.7, 12), new THREE.MeshStandardMaterial({ color: 0x3D515E, roughness: 0.75 }));
  roofRidge.rotation.z = Math.PI / 2;
  roofRidge.position.set(0, ridgeY + 0.04, ridgeZ);

  // Triangular cream gables sealing left/right attic triangles under the A-peak
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-dz * 1.92, 4.78);
  gableShape.lineTo(dz * 1.92, 4.78);
  gableShape.lineTo(0, ridgeY);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.24, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  const gableMat = new THREE.MeshStandardMaterial({ color: 0xFFF7EB, roughness: 0.82 });
  const gableL = new THREE.Mesh(gableGeo, gableMat);
  gableL.position.set(-6.24, 0, ridgeZ);
  const gableR = new THREE.Mesh(gableGeo, gableMat);
  gableR.position.set(6.0, 0, ridgeZ);

  // Decorative dark wood eaves along top of side walls
  const trimBack = new THREE.Mesh(new THREE.BoxGeometry(12.9, 0.2, 0.4), matDarkWood);
  trimBack.position.set(0, 4.78, -4.55);
  const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 9.7), matDarkWood);
  trimLeft.position.set(-6.12, 4.78, 0.08);
  const trimRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 9.7), matDarkWood);
  trimRight.position.set(6.12, 4.78, 0.08);

  // Iconic red café awning valance & crisp white/espresso overhead café signboard!
  // Positioned high along the front roof lip so the interior remains 100% open & readable.
  const awning = new THREE.Mesh(new THREE.BoxGeometry(13.1, 0.22, 1.2), matAwningRed);
  awning.position.set(0, 4.82, 0.9);
  awning.rotation.x = 0.28;

  const cafeSign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.24, 0.14), cafeSignMat);
  cafeSign.position.set(0, 5.44, 0.94);

  const cafeGroup = addShadows(new THREE.Group());
  cafeGroup.add(roofBack, roofFront, roofRidge, gableL, gableR, trimBack, trimLeft, trimRight, awning, cafeSign);
  ext.add(cafeGroup);

  // Front Open Timber Porch Deck + Entrance Concrete Ramp + Yellow Booth Seating!
  const porchDeck = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.16, 1.75),
    new THREE.MeshStandardMaterial({ color: 0xDFB684, roughness: 0.72 })
  );
  porchDeck.position.set(0, -0.06, 5.48);
  porchDeck.receiveShadow = true;
  ext.add(porchDeck);

  // Entrance concrete ramp linking café front straight to the country road
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 2.7), matConcrete);
  ramp.position.set(0, -0.18, 7.25);
  ramp.rotation.x = 0.07;
  ramp.receiveShadow = true;
  ext.add(ramp);

  // Front wooden corner porch posts
  [-6.1, 6.1].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.78, 0.22), matWood);
    post.position.set(px, 2.38, 4.85);
    ext.add(addShadows(post));
  });

  // Yellow booth café sofa seats + tiny wood table on the right front porch (matching photo!)
  const booth = new THREE.Group();
  const sL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 1.1), matYellowBooth);
  sL.position.set(-0.7, 0.28, 0);
  const sLb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.1), matYellowBooth);
  sLb.position.set(-0.92, 0.46, 0);
  const sR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 1.1), matYellowBooth);
  sR.position.set(0.7, 0.28, 0);
  const sRb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 1.1), matYellowBooth);
  sRb.position.set(0.92, 0.46, 0);
  const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.8), matWood);
  tbl.position.set(0, 0.28, 0);
  // tiny coffee cup on café porch table!
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.14, 12), matWhite);
  cup.position.set(0.1, 0.63, 0.12);
  booth.add(sL, sLb, sR, sRb, tbl, cup);
  booth.position.set(4.15, 0.02, 5.45);
  ext.add(addShadows(booth));

  // Potted leafy plant at left porch edge (matching photo!)
  const pPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0xC87A56 }));
  pPot.position.set(-5.25, 0.19, 5.55);
  const pBush = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshStandardMaterial({ color: 0x5BA84A }));
  pBush.position.set(-5.25, 0.62, 5.55);
  ext.add(addShadows(pPot), addShadows(pBush));

  // Wooden hillside staircase beside right café stone bank
  for (let i = 0; i < 7; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 0.42), matDarkWood);
    step.position.set(7.45, -0.22 + i * 0.12, 2.35 - i * 0.48);
    step.rotation.y = 0.22;
    ext.add(addShadows(step));
  }

  /* 6. Curved White Japanese Steel Guardrails */
  function addGuardrail(pts) {
    const g = new THREE.Group();
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i];
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 8), matWhite);
      post.position.set(x, 0.1, z);
      g.add(post);
      if (i < pts.length - 1) {
        const [nx, nz] = pts[i + 1];
        const len = Math.hypot(nx - x, nz - z);
        const ang = Math.atan2(nx - x, nz - z);
        [0.34, 0.06].forEach((ry) => {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, len), matWhite);
          bar.position.set((x + nx) / 2, ry, (z + nz) / 2);
          bar.rotation.y = ang;
          g.add(bar);
        });
      }
    }
    ext.add(addShadows(g));
  }
  addGuardrail([[-11.6, 7.25], [-6.2, 7.25], [-2.1, 7.25]]);
  addGuardrail([[2.1, 7.25], [6.2, 7.25], [10.6, 7.25]]);

  /* 7. Vintage Cylindrical Red Postbox & Warm Street Lamps */
  const postbox = new THREE.Group();
  const pbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.24, 14), matConcrete);
  pbBase.position.y = 0.12;
  const pbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 1.08, 16), new THREE.MeshStandardMaterial({ color: 0xDF4F3B, roughness: 0.45 }));
  pbBody.position.y = 0.78;
  const pbCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0xC63F2D, roughness: 0.45 }));
  pbCap.position.y = 1.35;
  postbox.add(pbBase, pbBody, pbCap);
  postbox.position.set(8.2, -0.28, -2.5);
  ext.add(addShadows(postbox));

  function makeLamp(x, z) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 3.6, 10), matIndigo);
    pole.position.y = 1.8;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), matIndigo);
    arm.position.set(0, 3.62, 0.2);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), matGlow);
    globe.position.set(0, 3.52, 0.42);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 12), matIndigo);
    hat.position.set(0, 3.76, 0.42);
    const pt = new THREE.PointLight(0xFFD685, 0, 14, 1.4);
    pt.position.set(0, 3.4, 0.42);
    lampLights.push(pt);
    g.add(pole, arm, globe, hat, pt);
    g.position.set(x, -0.24, z);
    ext.add(addShadows(g));
  }
  makeLamp(-2.5, 7.15);
  makeLamp(2.5, 7.15);

  /* 8. Lush Layered Summer Green Trees & Wildflowers (Assou Forest!) */
  const leafCols = [
    new THREE.MeshStandardMaterial({ color: 0x89C84A, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x62AC3E, roughness: 0.86 }),
    new THREE.MeshStandardMaterial({ color: 0xA9DB5E, roughness: 0.84 }),
    new THREE.MeshStandardMaterial({ color: 0x4C9438, roughness: 0.88 })
  ];
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6F513B, roughness: 0.9 });
  const trees = [];

  function makeSummerTree(x, z, scale = 1.0, rot = 0) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 2.7, 10), trunkMat);
    trunk.position.y = 1.35;
    g.add(trunk);
    const canopy = new THREE.Group();
    [
      [0, 3.6, 0, 1.55], [-1.25, 3.05, 0.25, 1.18], [1.25, 3.1, -0.15, 1.2],
      [-0.45, 3.2, -1.0, 1.1], [0.55, 3.15, 0.95, 1.05], [0.15, 4.45, 0.1, 1.1],
      [-0.7, 3.9, 0.3, 0.92]
    ].forEach(([px, py, pz, r], idx) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), leafCols[idx % leafCols.length]);
      puff.scale.set(1.12, 0.86, 1.06);
      puff.position.set(px, py, pz);
      canopy.add(puff);
    });
    g.add(canopy);
    g.position.set(x, -0.32, z);
    g.scale.setScalar(scale);
    g.rotation.y = rot;
    ext.add(addShadows(g));
    trees.push({ canopy, phase: Math.random() * Math.PI * 2 });
  }

  // Big lush green trees flanking the left café window & yard (matching photo!)
  makeSummerTree(-9.6, 1.35, 1.28, 0.3);
  makeSummerTree(-12.2, -2.5, 1.45, 1.2);
  makeSummerTree(-10.8, -11.5, 1.6, 2.0);
  makeSummerTree(-5.2, -15.2, 1.45, 0.8);
  makeSummerTree(2.8, -16.0, 1.5, 2.5);
  makeSummerTree(10.5, -14.8, 1.55, 1.4);
  makeSummerTree(-16.2, -1.2, 1.18, 0.6);

  // Wildflower & green bush clusters hugging the stone walls & river banks
  const flCols = [0xFFF8D6, 0xFFD23F, 0xFFFFFF, 0xFFB5C8];
  [
    [-7.3, 4.0], [-7.5, 2.6], [-8.0, 5.2], [7.2, 4.1], [8.1, 3.3], [7.3, 0.9],
    [11.8, -1.2], [13.2, -2.4], [-10.5, 4.4], [10.8, 1.6]
  ].forEach(([bx, bz], i) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.62 + (i % 3) * 0.14, 12, 10), leafCols[i % 2]);
    sh.scale.set(1.3, 0.7, 1.0);
    sh.position.set(bx, -0.05, bz);
    ext.add(addShadows(sh));
    for (let f = 0; f < 3; f++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: flCols[(i + f) % flCols.length] }));
      fl.position.set(bx + (f - 1) * 0.28, 0.36 + (f % 2) * 0.08, bz + 0.32);
      ext.add(fl);
    }
  });

  // Gentle sunlit floating summer dust / firefly motes
  const moteCount = 90;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 34;
    motePos[i * 3 + 1] = 0.5 + Math.random() * 7.5;
    motePos[i * 3 + 2] = -10 + Math.random() * 20;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({ color: 0xFFF4A8, size: 0.15, transparent: true, opacity: 0.65 });
  ext.add(new THREE.Points(moteGeo, moteMat));

  /* 9. Assou Town Neighboring Buildings, Garden Plot, Utility Pole & Cow! */
  // Flat-roofed concrete building directly behind the café (exact screenshot match!)
  const backBldg = new THREE.Group();
  const bbBody = new THREE.Mesh(new THREE.BoxGeometry(10.5, 5.2, 5.4), new THREE.MeshStandardMaterial({ color: 0xD8E2DB, roughness: 0.85 }));
  bbBody.position.y = 2.6;
  const bbRoof = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.26, 5.7), new THREE.MeshStandardMaterial({ color: 0xB8C3BE, roughness: 0.88 }));
  bbRoof.position.y = 5.28;
  const bbTank = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 1.0), new THREE.MeshStandardMaterial({ color: 0xB4A999 }));
  bbTank.position.set(-2.9, 6.0, 0.6);
  for (let i = 0; i < 3; i++) {
    const bw = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.25, 0.14), neighborWinMat);
    bw.position.set(-3.0 + i * 2.8, 3.3, 2.7);
    backBldg.add(bw);
  }
  backBldg.add(bbBody, bbRoof, bbTank);
  backBldg.position.set(-1.4, -0.34, -12.6);
  ext.add(addShadows(backBldg));

  // Left blue-roofed Japanese farmhouse
  const farm = new THREE.Group();
  const fBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 5.2), new THREE.MeshStandardMaterial({ color: 0xA88E76, roughness: 0.88 }));
  fBody.position.y = 1.8;
  const fRoofMat = new THREE.MeshStandardMaterial({ map: makeKawaraTileTexture("#2F85AB", "#4FA6C9"), roughness: 0.62 });
  const fRoof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.4, 4), fRoofMat);
  fRoof.position.y = 4.75;
  fRoof.rotation.y = Math.PI / 4;
  const fw = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.12), neighborWinMat);
  fw.position.set(-1.2, 2.2, 2.62);
  farm.add(fBody, fRoof, fw);
  farm.position.set(-19.5, -0.34, -7.2);
  farm.rotation.y = 0.28;
  ext.add(addShadows(farm));

  // Right distant train station, covered platform & tunnel mouth!
  const station = new THREE.Group();
  const stBody = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.4, 4.2), new THREE.MeshStandardMaterial({ color: 0xDCE0D4, roughness: 0.85 }));
  stBody.position.y = 1.7;
  const stRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.9, 4), matSlate);
  stRoof.position.y = 4.25;
  stRoof.rotation.y = Math.PI / 4;
  const stDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.8, 0.12), matDarkWood);
  stDoor.position.set(0, 0.9, 2.12);
  const stWinL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.12), neighborWinMat);
  stWinL.position.set(-1.6, 1.8, 2.12);
  const stWinR = stWinL.clone();
  stWinR.position.x = 1.6;
  // Covered platform right beside station
  const platCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 2.2), matWhite);
  platCanopy.position.set(5.2, 2.4, 0.2);
  const platFloor = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.35, 2.2), matConcrete);
  platFloor.position.set(5.2, 0.18, 0.2);
  // Concrete tunnel entrance behind station
  const tunnel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 1.4), matConcrete);
  tunnel.position.set(1.8, 2.0, -3.5);
  const tunnelHole = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.5, 16), new THREE.MeshBasicMaterial({ color: 0x26262C }));
  tunnelHole.rotation.x = Math.PI / 2;
  tunnelHole.position.set(1.8, 1.6, -3.45);
  station.add(stBody, stRoof, stDoor, stWinL, stWinR, platCanopy, platFloor, tunnel, tunnelHole);
  station.position.set(19.0, -0.34, -7.8);
  station.rotation.y = -0.22;
  ext.add(addShadows(station));

  // Wooden plowed vegetable garden plot beside the road
  const plot = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.14, 3.6),
    new THREE.MeshStandardMaterial({ map: makeSoilPlotTexture(), roughness: 0.96 })
  );
  plot.position.set(11.6, -0.28, -7.2);
  plot.rotation.y = -0.1;
  plot.receiveShadow = true;
  ext.add(plot);

  // Japanese utility pole with crossarms & gently sagged power lines
  const poleGroup = new THREE.Group();
  const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 8.6, 10), matConcrete);
  uPole.position.y = 4.3;
  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), matIndigo);
  crossArm.position.y = 7.8;
  const trans = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.72, 12), new THREE.MeshStandardMaterial({ color: 0xA8B2B5 }));
  trans.position.set(0.32, 6.9, 0);
  poleGroup.add(uPole, crossArm, trans);
  poleGroup.position.set(14.6, -0.34, -1.6);
  ext.add(addShadows(poleGroup));

  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 7.6, 8), matConcrete);
  mastPole.position.set(19.0, 3.45, -5.6);
  ext.add(addShadows(mastPole));

  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(14.6, 7.45, -1.6),
    new THREE.Vector3(16.8, 6.72, -3.6),
    new THREE.Vector3(19.0, 7.1, -5.6)
  ]);
  ext.add(new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 18, 0.03, 6, false), matIndigo));

  // Cute tiny grazing brown cow on the far right riverbank (easter egg from photo!)
  const cow = new THREE.Group();
  const cowMat = new THREE.MeshStandardMaterial({ color: 0x8F5B3C, roughness: 0.85 });
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.56), cowMat);
  cBody.position.y = 0.68;
  const cHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.34), cowMat);
  cHead.position.set(-0.68, 0.64, 0);
  [[-0.36, -0.18], [-0.36, 0.18], [0.36, -0.18], [0.36, 0.18]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.48, 8), cowMat);
    leg.position.set(lx, 0.24, lz);
    cow.add(leg);
  });
  cow.add(cBody, cHead);
  cow.position.set(20.5, -0.32, 3.0);
  cow.rotation.y = 0.4;
  ext.add(addShadows(cow));

  /* 10. Animated Chibi Mini Bus ("BURI BUS 01") Cruising Country Road */
  const busGroup = new THREE.Group();
  const busBodyWrap = new THREE.Group();
  busGroup.add(busBodyWrap);

  const busYellow = new THREE.MeshStandardMaterial({ color: 0xFFD23F, roughness: 0.38, metalness: 0.06 });
  const busPink = new THREE.MeshStandardMaterial({ color: 0xFF8FA8, roughness: 0.45 });
  const busWinMat = new THREE.MeshStandardMaterial({ color: 0xBCE8FF, emissive: 0xFFE6A3, emissiveIntensity: 0.1, roughness: 0.15 });
  const headLightMat = new THREE.MeshStandardMaterial({ color: 0xFFFBE0, emissive: 0xFFE285, emissiveIntensity: 0.35, roughness: 0.15 });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xFFF0B5, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x2F2B33, roughness: 0.85 });

  const bLower = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.96, 1.56), busYellow);
  bLower.position.y = 0.86;
  const bStripe = new THREE.Mesh(new THREE.BoxGeometry(3.49, 0.18, 1.59), busPink);
  bStripe.position.y = 0.92;
  const bCabin = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.72, 1.48), matWhite);
  bCabin.position.set(-0.04, 1.66, 0);
  const bRoof = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.18, 1.38), busPink);
  bRoof.position.set(-0.04, 2.08, 0);

  const earGeo = new THREE.SphereGeometry(0.18, 12, 10);
  const busEarL = new THREE.Mesh(earGeo, busPink);
  busEarL.scale.set(0.65, 1.0, 0.45);
  busEarL.position.set(1.12, 2.24, -0.44);
  busEarL.rotation.set(-0.2, 0.3, -0.35);
  const busEarR = busEarL.clone();
  busEarR.position.z = 0.44;
  busEarR.rotation.x = 0.2;

  const bSign = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.26), new THREE.MeshBasicMaterial({ map: makeBusSignTexture() }));
  bSign.rotation.y = Math.PI / 2;
  bSign.position.set(1.595, 1.93, 0);

  for (let i = 0; i < 3; i++) {
    const wx = -0.92 + i * 0.88;
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.48), busWinMat);
    wf.position.set(wx, 1.64, 0.748);
    const wb = wf.clone();
    wb.rotation.y = Math.PI;
    wb.position.z = -0.748;
    busBodyWrap.add(wf, wb);
  }
  const wFront = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.48), busWinMat);
  wFront.rotation.y = Math.PI / 2;
  wFront.position.set(1.595, 1.62, 0);
  const wRear = wFront.clone();
  wRear.rotation.y = -Math.PI / 2;
  wRear.position.x = -1.675;

  [-0.48, 0.48].forEach((lz) => {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), headLightMat);
    hl.scale.set(0.45, 1, 1);
    hl.position.set(1.73, 0.76, lz);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.0, 14, 1, true), beamMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(3.2, 0.68, lz);
    busBodyWrap.add(hl, cone);
  });

  const tailMat = new THREE.MeshStandardMaterial({ color: 0xFF4D6A, emissive: 0xFF3355, emissiveIntensity: 0.35 });
  [-0.48, 0.48].forEach((lz) => {
    const tl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), tailMat);
    tl.scale.set(0.4, 1, 1);
    tl.position.set(-1.73, 0.76, lz);
    busBodyWrap.add(tl);
  });
  const bumpF = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.62), matWhite);
  bumpF.position.set(1.76, 0.48, 0);
  const bumpR = bumpF.clone();
  bumpR.position.x = -1.76;
  busBodyWrap.add(bLower, bStripe, bCabin, bRoof, busEarL, busEarR, bSign, wFront, wRear, bumpF, bumpR);

  const busWheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 18);
  wheelGeo.rotateX(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.22, 12);
  hubGeo.rotateX(Math.PI / 2);
  [[-1.02, 0.32, 0.74], [1.02, 0.32, 0.74], [-1.02, 0.32, -0.74], [1.02, 0.32, -0.74]].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(wheelGeo, tireMat), new THREE.Mesh(hubGeo, busYellow));
    wg.position.set(wx, wy, wz);
    busGroup.add(wg);
    busWheels.push(wg);
  });

  busGroup.position.set(-11.2, -0.26, 10.6);
  addShadows(busGroup);
  ext.add(busGroup);

  let busSpeed = 3.0;
  let busPauseTimer = 0;
  let busPausedOnce = false;
  let busHopTime = -1;
  function triggerBusHop() { busHopTime = 0; }

  /* Mode Switcher: 'day' | 'sunset' | 'night' */
  let currentMode = "day";
  function setMode(mode) {
    currentMode = mode;
    if (mode === "day") {
      skyDomeMat.map = skyTexDay;
      sunOrb.visible = true;
      sunOrb.position.set(-24, 25, -28);
      sunOrbMat.color.setHex(0xFFF5C4);
      moonGroup.visible = false;
      starMat.opacity = 0;
      cloudMat.color.setHex(0xFFFFFF);
      matGlow.emissiveIntensity = 0.55;
      lampLights.forEach((l) => { l.intensity = 0; });
      cafeSignMat.emissiveIntensity = 0.08;
      neighborWinMat.emissiveIntensity = 0.06;
      busWinMat.emissiveIntensity = 0.1;
      headLightMat.emissiveIntensity = 0.35;
      beamMat.opacity = 0.0;
      moteMat.color.setHex(0xFFF8C4);
      moteMat.opacity = 0.55;
    } else if (mode === "sunset") {
      skyDomeMat.map = skyTexSunset;
      sunOrb.visible = true;
      sunOrb.position.set(-28, 10.5, -24);
      sunOrbMat.color.setHex(0xFFD07A);
      moonGroup.visible = false;
      starMat.opacity = 0.36;
      cloudMat.color.setHex(0xFFCBB8);
      matGlow.emissiveIntensity = 1.9;
      lampLights.forEach((l) => { l.intensity = 6.0; });
      cafeSignMat.emissiveIntensity = 0.38;
      neighborWinMat.emissiveIntensity = 0.9;
      busWinMat.emissiveIntensity = 0.58;
      headLightMat.emissiveIntensity = 1.8;
      beamMat.opacity = 0.14;
      moteMat.color.setHex(0xFFD79A);
      moteMat.opacity = 0.72;
    } else {
      skyDomeMat.map = skyTexNight;
      sunOrb.visible = false;
      moonGroup.visible = true;
      starMat.opacity = 0.95;
      cloudMat.color.setHex(0x4E5B88);
      matGlow.emissiveIntensity = 2.65;
      lampLights.forEach((l) => { l.intensity = 11.5; });
      cafeSignMat.emissiveIntensity = 0.65;
      neighborWinMat.emissiveIntensity = 1.4;
      busWinMat.emissiveIntensity = 0.95;
      headLightMat.emissiveIntensity = 2.8;
      beamMat.opacity = 0.24;
      moteMat.color.setHex(0xE8FF99);
      moteMat.opacity = 0.85;
    }
    skyDomeMat.needsUpdate = true;
  }

  /* Animation Updater */
  function update(elapsed, dt) {
    waterTex.offset.x = (elapsed * 0.08) % 1;

    for (const c of clouds) {
      c.group.position.x += c.speed * dt;
      if (c.group.position.x > 36) c.group.position.x = -36;
      c.group.position.y = c.baseY + Math.sin(elapsed * 0.4 + c.baseY) * 0.14;
    }
    if (currentMode !== "day") {
      const baseOp = currentMode === "night" ? 0.9 : 0.35;
      starMat.opacity = baseOp + Math.sin(elapsed * 2.1) * 0.08;
    }
    for (const tr of trees) {
      tr.canopy.rotation.z = Math.sin(elapsed * 0.9 + tr.phase) * 0.022;
      tr.canopy.rotation.x = Math.cos(elapsed * 0.7 + tr.phase) * 0.012;
    }
    // Bus drives along front country road, pauses near x = -7.8 (left of café ramp!)
    if (busPauseTimer > 0) {
      busPauseTimer -= dt;
      busSpeed = 0;
      busBodyWrap.position.y = Math.sin(elapsed * 12) * 0.014;
    } else {
      const dist = -7.8 - busGroup.position.x;
      if (!busPausedOnce && dist > 0 && dist < 4.5) {
        busSpeed = Math.max(0.55, dist * 0.9);
      } else if (!busPausedOnce && dist <= 0 && dist > -0.6) {
        busPausedOnce = true;
        busPauseTimer = 3.2;
        busSpeed = 0;
      } else {
        busSpeed = Math.min(4.2, busSpeed + dt * 2.8);
      }
      busGroup.position.x += busSpeed * dt;
      busBodyWrap.position.y = Math.sin(elapsed * 10) * 0.02;
      for (const w of busWheels) w.rotation.z -= (busSpeed / 0.32) * dt;
      if (busGroup.position.x > 34) {
        busGroup.position.x = -34;
        busPausedOnce = false;
      }
    }
    if (busHopTime >= 0) {
      busHopTime += dt;
      if (busHopTime < 0.5) {
        const s = Math.sin(busHopTime * Math.PI * 4) * Math.exp(-busHopTime * 5) * 0.16;
        busGroup.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5);
      } else {
        busGroup.scale.set(1, 1, 1);
        busHopTime = -1;
      }
    }
    const pos = moteGeo.getAttribute("position");
    for (let i = 0; i < moteCount; i++) {
      let py = pos.getY(i) + Math.sin(elapsed * 0.9 + i) * 0.004;
      if (py > 8.2) py = 0.6;
      pos.setY(i, py);
    }
    pos.needsUpdate = true;
  }

  return { clouds, trees, busGroup, triggerBusHop, setMode, update };
}
