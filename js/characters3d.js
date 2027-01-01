/* ==========================================================================
   BURI BURI TABA — Procedural 3D Chibi Kid Avatar Builder (Three.js)
   Faithfully sculpts all 16 Shin-chan & Maruko kid characters with walking
   limb pivots, eye blink, idle bob, and crisp floating nickname nameplate.
   ========================================================================== */

import * as THREE from "three";

function makeNameplateTexture(nickname, charName, isOwner = false) {
  const c = document.createElement("canvas");
  c.width = 340;
  c.height = 96;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, 340, 96);
  ctx.fillStyle = isOwner ? "rgba(255, 244, 196, 0.98)" : "rgba(255, 248, 238, 0.96)";
  ctx.strokeStyle = "#241C1E";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(10, 8, 320, 78, 36);
  ctx.fill();
  ctx.stroke();

  if (isOwner) {
    ctx.strokeStyle = "#D49B1A";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(16, 14, 308, 66, 30);
    ctx.stroke();
  }

  ctx.fillStyle = "#241C1E";
  ctx.font = '800 28px "Baloo 2", "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const baseLabel = nickname.length > 15 ? nickname.slice(0, 14) + "…" : nickname;
  const label = isOwner ? `👑 ${baseLabel}` : baseLabel;
  ctx.fillText(label, 170, 37, 290);

  ctx.fillStyle = isOwner ? "#9E5C00" : "#E84E72";
  ctx.font = '700 18px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(charName, 170, 66, 280);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------- Walkable 3D Shop Owner Heo Buri (IMG_5292.jpeg) -------------------- */
function buildOwnerBuri3D(nickname) {
  const c = window.OWNER_CHARACTER || window.findCharacter("buri_owner");
  const root = new THREE.Group();
  const bodyWrap = new THREE.Group();
  root.add(bodyWrap);

  const ownerPink = new THREE.MeshStandardMaterial({ color: 0xE4A6A0, roughness: 0.78 });
  const ownerNostrilMat = new THREE.MeshStandardMaterial({ color: 0x6A3112, roughness: 0.7 });
  const ownerPantsMat = new THREE.MeshStandardMaterial({ color: 0x6F669E, roughness: 0.82 });
  const ownerRedMat = new THREE.MeshStandardMaterial({ color: 0xC93D41, roughness: 0.45 });
  const ownerGoldMat = new THREE.MeshStandardMaterial({ color: 0xEED055, roughness: 0.35, metalness: 0.25 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0xF5D2CC, roughness: 0.75 });
  const matInk = new THREE.MeshStandardMaterial({ color: 0x201C1D, roughness: 0.6 });

  // Animated Legs (pivoted at hip)
  const legPivotL = new THREE.Group();
  legPivotL.position.set(-0.17, 0.22, 0.02);
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.22, 12), hoofMat);
  legL.position.y = -0.11;
  legPivotL.add(legL);

  const legPivotR = new THREE.Group();
  legPivotR.position.set(0.17, 0.22, 0.02);
  const legR = legL.clone();
  legPivotR.add(legR);

  // Chubby salmon-pink torso + chest dots
  const mBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 0.48, 22), ownerPink);
  mBody.position.y = 0.5;
  [-0.14, 0.14].forEach((cx) => {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), matInk);
    dot.position.set(cx, 0.59, 0.34);
    bodyWrap.add(dot);
  });

  // Purple-violet samurai pants
  const hakama = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.28, 22), ownerPantsMat);
  hakama.position.y = 0.28;

  // Toy katana sword tucked diagonally into right waist
  const swordGroup = new THREE.Group();
  const sHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.32, 12), ownerRedMat);
  sHandle.position.y = 0.18;
  const sPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.09, 12), ownerGoldMat);
  sPommel.position.y = 0.34;
  const sGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.032, 16), ownerGoldMat);
  sGuard.position.y = 0.02;
  const sSheath = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.28, 12), ownerRedMat);
  sSheath.position.y = -0.14;
  swordGroup.add(sHandle, sPommel, sGuard, sSheath);
  swordGroup.position.set(0.35, 0.28, 0.34);
  swordGroup.rotation.z = 0.68;
  swordGroup.rotation.x = 0.14;
  swordGroup.scale.setScalar(0.78);

  // Big cheeky head + pointy upright triangular ears
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), ownerPink);
  mHead.scale.set(1.18, 0.94, 0.96);
  mHead.position.y = 0.98;

  const earGeo = new THREE.ConeGeometry(0.15, 0.34, 4);
  const earL = new THREE.Mesh(earGeo, ownerPink);
  earL.position.set(-0.34, 1.36, 0.02);
  earL.rotation.set(0.08, 0.35, 0.38);
  const earR = new THREE.Mesh(earGeo, ownerPink);
  earR.position.set(0.34, 1.36, 0.02);
  earR.rotation.set(0.08, -0.35, -0.38);

  // Huge wide peanut snout + chestnut nostrils
  const snoutL = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), ownerPink);
  snoutL.scale.set(1.06, 0.86, 0.72);
  snoutL.position.set(-0.14, 0.89, 0.36);
  const snoutR = snoutL.clone();
  snoutR.position.x = 0.14;
  const snoutBridge = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), ownerPink);
  snoutBridge.scale.set(1.2, 0.75, 0.68);
  snoutBridge.position.set(0, 0.9, 0.35);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), ownerPink);
  chin.scale.set(1.1, 0.68, 0.6);
  chin.position.set(0, 0.76, 0.35);

  const nosL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), ownerNostrilMat);
  nosL.scale.set(0.95, 1.0, 0.4);
  nosL.position.set(-0.16, 0.895, 0.485);
  const nosR = nosL.clone();
  nosR.position.x = 0.16;

  // Asymmetric eyes + slanted thick samurai eyebrows
  const eyeGroupL = new THREE.Group();
  eyeGroupL.add(new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), matInk));
  eyeGroupL.position.set(-0.22, 1.08, 0.375);

  const eyeGroupR = new THREE.Group();
  eyeGroupR.add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), matInk));
  eyeGroupR.position.set(0.22, 1.075, 0.375);

  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.062, 0.06), matInk);
  browL.position.set(-0.22, 1.22, 0.39);
  browL.rotation.z = -0.32;
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.062, 0.06), matInk);
  browR.position.set(0.22, 1.22, 0.39);
  browR.rotation.z = 0.32;

  // Animated Arms (pivoted at shoulder)
  const armPivotL = new THREE.Group();
  armPivotL.position.set(-0.36, 0.61, 0.04);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), ownerPink);
  armL.position.set(-0.08, -0.1, 0);
  armL.rotation.z = -0.52;
  armPivotL.add(armL);

  const armPivotR = new THREE.Group();
  armPivotR.position.set(0.36, 0.61, 0.04);
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), ownerPink);
  armR.position.set(0.08, -0.1, 0);
  armR.rotation.z = 0.52;
  armPivotR.add(armR);

  // Curly tail in back
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 16, Math.PI * 1.7), ownerPink);
  tail.position.set(0, 0.4, -0.4);
  tail.rotation.y = Math.PI / 2;

  bodyWrap.add(
    legPivotL, legPivotR, mBody, hakama, swordGroup,
    mHead, earL, earR, snoutL, snoutR, snoutBridge, chin, nosL, nosR,
    eyeGroupL, eyeGroupR, browL, browR, armPivotL, armPivotR, tail
  );

  bodyWrap.traverse((ch) => {
    if (ch.isMesh) {
      ch.castShadow = true;
      ch.receiveShadow = true;
    }
  });

  // Golden Owner Nameplate floating cleanly above pointed ears
  const nameTex = makeNameplateTexture(nickname || "Chủ tiệm Buri", "Chủ tiệm Buri Tabadi", true);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex, transparent: true }));
  sprite.scale.set(1.48, 0.42, 1);
  sprite.position.y = 1.92;
  root.add(sprite);

  // Forgiving click hitbox
  const hitMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.46, 0.96, 6, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.position.y = 0.85;
  root.add(hitMesh);

  let blinkT = 2.6;
  let hopTime = -1;

  function update(elapsed, dt, isMoving) {
    blinkT -= dt;
    if (blinkT <= 0) {
      const closed = eyeGroupL.scale.y > 0.5;
      eyeGroupL.scale.y = closed ? 0.1 : 1.0;
      eyeGroupR.scale.y = closed ? 0.1 : 1.0;
      blinkT = closed ? 0.13 : 2.5 + Math.random() * 2.2;
    }
    if (isMoving) {
      const swing = Math.sin(elapsed * 10.5) * 0.52;
      legPivotL.rotation.x = swing;
      legPivotR.rotation.x = -swing;
      armPivotL.rotation.x = -swing * 0.72;
      armPivotR.rotation.x = swing * 0.72;
      tail.rotation.z = Math.sin(elapsed * 14) * 0.35;
      bodyWrap.position.y = Math.abs(Math.sin(elapsed * 10.5)) * 0.07;
    } else {
      legPivotL.rotation.x *= 0.8;
      legPivotR.rotation.x *= 0.8;
      armPivotL.rotation.x *= 0.8;
      armPivotR.rotation.x *= 0.8;
      tail.rotation.z = Math.sin(elapsed * 3.0) * 0.12;
      bodyWrap.position.y = Math.sin(elapsed * 2.3) * 0.024;
    }
    if (hopTime >= 0) {
      hopTime += dt;
      if (hopTime < 0.45) {
        bodyWrap.position.y += Math.sin((hopTime / 0.45) * Math.PI) * 0.42;
      } else {
        hopTime = -1;
      }
    }
  }

  function triggerHop() {
    hopTime = 0;
  }

  return { root, hitMesh, character: c, update, triggerHop };
}

export function buildCharacter3D(charId, nickname) {
  if (charId === "buri_owner") {
    return buildOwnerBuri3D(nickname);
  }
  const c = window.findCharacter(charId);
  const root = new THREE.Group();
  const bodyWrap = new THREE.Group();
  root.add(bodyWrap);

  const matSkin = new THREE.MeshStandardMaterial({ color: c.skin, roughness: 0.72 });
  const matHair = new THREE.MeshStandardMaterial({ color: c.hair, roughness: 0.78 });
  const matShirt = new THREE.MeshStandardMaterial({ color: c.shirt, roughness: 0.76 });
  const matBottom = new THREE.MeshStandardMaterial({ color: c.bottom, roughness: 0.78 });
  const matShoes = new THREE.MeshStandardMaterial({ color: c.shoes, roughness: 0.65 });
  const matInk = new THREE.MeshStandardMaterial({ color: 0x201C1D, roughness: 0.6 });
  const matWhite = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.5 });

  /* Legs (pivoted at hip for walking swing!) */
  const legPivotL = new THREE.Group();
  legPivotL.position.set(-0.11, 0.34, 0);
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.24, 10), matSkin);
  legL.position.y = -0.12;
  const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), matShoes);
  shoeL.scale.set(0.95, 0.62, 1.35);
  shoeL.position.set(0, -0.27, 0.03);
  legPivotL.add(legL, shoeL);

  const legPivotR = new THREE.Group();
  legPivotR.position.set(0.11, 0.34, 0);
  const legR = legL.clone();
  const shoeR = shoeL.clone();
  legPivotR.add(legR, shoeR);

  /* Torso (Shirt + Shorts/Skirt) */
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.23, 0.36, 14), matShirt);
  torso.position.y = 0.54;
  const bottomGeo = ["nene", "aichan", "maruko", "tamachan", "migiwa"].includes(c.style)
    ? new THREE.ConeGeometry(0.27, 0.26, 16)
    : new THREE.CylinderGeometry(0.22, 0.23, 0.18, 14);
  const bottom = new THREE.Mesh(bottomGeo, matBottom);
  bottom.position.y = 0.34;

  // Maruko red suspenders / Hanawa orange tie
  if (c.style === "maruko") {
    [-0.09, 0.09].forEach((sx) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.42), matBottom);
      strap.position.set(sx, 0.56, 0);
      bodyWrap.add(strap);
    });
  } else if (c.style === "hanawa") {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.05), new THREE.MeshStandardMaterial({ color: 0xE67E22 }));
    tie.position.set(0, 0.56, 0.2);
    bodyWrap.add(tie);
  }

  /* Arms (pivoted at shoulder) */
  const armPivotL = new THREE.Group();
  armPivotL.position.set(-0.24, 0.68, 0);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.19, 5, 8), matShirt);
  armL.position.y = -0.11;
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), matSkin);
  handL.position.y = -0.25;
  armPivotL.add(armL, handL);

  const armPivotR = new THREE.Group();
  armPivotR.position.set(0.24, 0.68, 0);
  const armR = armL.clone();
  const handR = handL.clone();
  armPivotR.add(armR, handR);

  /* Expressive Big Kid Head */
  const head = new THREE.Group();
  head.position.set(0, 1.0, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 18), matSkin);
  skull.scale.set(1.06, 0.96, 0.96);
  head.add(skull);

  // Ears
  [-0.33, 0.33].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), matSkin);
    ear.position.set(ex, -0.02, -0.02);
    head.add(ear);
  });

  // Blinking Eyes
  const eyeGroup = new THREE.Group();
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), matInk);
  eyeL.position.set(-0.11, 0.01, 0.29);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.11;
  eyeGroup.add(eyeL, eyeR);
  head.add(eyeGroup);

  // Rosy cheeks for cute characters
  if (["shin", "himawari", "nene", "maruko", "yamada"].includes(c.style)) {
    const chMat = new THREE.MeshBasicMaterial({ color: 0xFFA3B5, transparent: true, opacity: 0.62 });
    [-0.19, 0.19].forEach((cx) => {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), chMat);
      ch.scale.set(1.2, 0.72, 0.25);
      ch.position.set(cx, -0.06, 0.27);
      head.add(ch);
    });
  }

  // Round/Square Glasses for Tama-chan, Maruo, Migiwa
  if (["tamachan", "maruo", "migiwa"].includes(c.style)) {
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x241C1E, roughness: 0.4 });
    [-0.11, 0.11].forEach((gx) => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.014, 8, 16), rimMat);
      frame.position.set(gx, 0.01, 0.305);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 14), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.28 }));
      lens.position.set(gx, 0.01, 0.302);
      head.add(frame, lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.018), rimMat);
    bridge.position.set(0, 0.02, 0.31);
    head.add(bridge);
  }

  // Iconic Signature Hair Sculpting per Character!
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.335, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), matHair);
  hairCap.position.y = 0.03;

  if (c.style === "shin") {
    head.add(hairCap);
    // Iconic thick Shin-chan eyebrows!
    [-0.1, 0.1].forEach((bx, idx) => {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.044, 0.04), matHair);
      brow.position.set(bx, 0.11, 0.295);
      brow.rotation.z = idx === 0 ? 0.18 : -0.18;
      head.add(brow);
    });
  } else if (c.style === "himawari") {
    const curl1 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), matHair);
    curl1.position.set(0, 0.33, 0.08);
    const curl2 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), matHair);
    curl2.position.set(-0.11, 0.28, 0.12);
    const curl3 = curl2.clone();
    curl3.position.x = 0.11;
    head.add(curl1, curl2, curl3);
  } else if (c.style === "maruko" || c.style === "noguchi") {
    head.add(hairCap);
    // Back-half bob only (theta=0 is +Z front face, theta=PI is -Z back of head)
    const bobBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.335, 0.37, 0.34, 18, 1, false, Math.PI * 0.58, Math.PI * 0.84),
      matHair
    );
    bobBack.position.set(0, -0.05, -0.02);
    head.add(bobBack);
    if (c.style === "maruko") {
      // Jagged Maruko bangs perched cleanly across the forehead!
      for (let i = -2; i <= 2; i++) {
        const bang = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.13, 4), matHair);
        bang.rotation.x = Math.PI;
        bang.position.set(i * 0.082, 0.16, 0.275);
        head.add(bang);
      }
    }
  } else if (c.style === "nene" || c.style === "migiwa" || c.style === "tamachan") {
    head.add(hairCap);
    const bowCol = new THREE.MeshStandardMaterial({ color: c.style === "migiwa" ? 0xFF5C9E : c.style === "nene" ? 0xFF7FA3 : 0xFFFFFF });
    [-0.32, 0.32].forEach((tx, idx) => {
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.24, 6, 10), matHair);
      tail.position.set(tx, -0.08, -0.06);
      tail.rotation.z = idx === 0 ? 0.32 : -0.32;
      head.add(tail);
      if (c.style !== "tamachan") {
        const bow = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), bowCol);
        bow.position.set(tx * 0.92, 0.1, -0.04);
        head.add(bow);
      }
    });
  } else if (c.style === "hanawa") {
    head.add(hairCap);
    // Iconic swept side-wave pompadour!
    const wave = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 10), matHair);
    wave.rotation.z = Math.PI / 2 - 0.18;
    wave.position.set(0.14, 0.28, 0.08);
    head.add(wave);
  } else if (c.style === "nagazawa") {
    const onion = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.28, 16), matHair);
    onion.position.y = 0.28;
    head.add(hairCap, onion);
  } else if (c.style === "ono") {
    head.add(hairCap);
    for (let i = -2; i <= 2; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 5), matHair);
      sp.position.set(i * 0.09, 0.32, 0.06);
      sp.rotation.z = -i * 0.2;
      head.add(sp);
    }
  } else if (c.style === "aichan") {
    head.add(hairCap);
    const longHair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.28), matHair);
    longHair.position.set(0, -0.14, -0.15);
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshStandardMaterial({ color: 0xFF7FA3 }));
    bow.position.set(0.18, 0.28, 0.05);
    head.add(longHair, bow);
  } else if (c.style === "bochan") {
    head.add(hairCap);
    // Iconic Bo-chan cute nose droplet!
    const drip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: 0xB8ECFF }));
    drip.scale.set(0.7, 1.5, 0.7);
    drip.position.set(0.035, -0.07, 0.32);
    head.add(drip);
  } else {
    // kazama, masao, maruo, yamada
    head.add(hairCap);
  }

  // Soft white mouth/smile pill
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 12, Math.PI), matInk);
  smile.rotation.x = Math.PI;
  smile.position.set(0, -0.095, 0.295);
  head.add(smile);

  bodyWrap.add(legPivotL, legPivotR, torso, bottom, armPivotL, armPivotR, head);
  bodyWrap.scale.setScalar(c.scale || 1.0);

  // Subtle shadow disc underneath avatar
  bodyWrap.traverse((ch) => {
    if (ch.isMesh) {
      ch.castShadow = true;
      ch.receiveShadow = true;
    }
  });

  // Floating Nameplate Sprite above head
  const nameTex = makeNameplateTexture(nickname || c.name, c.name);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nameTex, transparent: true }));
  sprite.scale.set(1.25, 0.36, 1);
  sprite.position.y = 1.62 * (c.scale || 1.0) + 0.14;
  root.add(sprite);

  // Invisible forgiving click hitbox
  const hitMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.38, 0.9, 6, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.position.y = 0.75 * (c.scale || 1.0);
  root.add(hitMesh);

  let blinkT = 2.4;
  let hopTime = -1;

  function update(elapsed, dt, isMoving) {
    // Eye blink
    blinkT -= dt;
    if (blinkT <= 0) {
      const closed = eyeGroup.scale.y > 0.5;
      eyeGroup.scale.y = closed ? 0.1 : 1.0;
      blinkT = closed ? 0.12 : 2.5 + Math.random() * 2.2;
    }
    // Walking swing vs cozy idle bob
    if (isMoving) {
      const swing = Math.sin(elapsed * 11) * 0.55;
      legPivotL.rotation.x = swing;
      legPivotR.rotation.x = -swing;
      armPivotL.rotation.x = -swing * 0.85;
      armPivotR.rotation.x = swing * 0.85;
      bodyWrap.position.y = Math.abs(Math.sin(elapsed * 11)) * 0.06;
    } else {
      legPivotL.rotation.x *= 0.8;
      legPivotR.rotation.x *= 0.8;
      armPivotL.rotation.x *= 0.8;
      armPivotR.rotation.x *= 0.8;
      bodyWrap.position.y = Math.sin(elapsed * 2.6) * 0.02;
    }
    if (hopTime >= 0) {
      hopTime += dt;
      if (hopTime < 0.45) {
        bodyWrap.position.y += Math.sin((hopTime / 0.45) * Math.PI) * 0.36;
      } else {
        hopTime = -1;
      }
    }
  }

  function triggerHop() {
    hopTime = 0;
  }

  return { root, hitMesh, character: c, update, triggerHop };
}
