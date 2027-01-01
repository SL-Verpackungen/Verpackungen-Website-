/* S&L Verpackungen – Packfilm: 3D-Szene, gesteuert über das Scrollen.
   Ablauf (p von 0 bis 1): Start, Aufrichten, Verkleben, Stapeln, Folieren, Abholen */
window.Packfilm = async function (canvas, opt) {
  const T = THREE, { PI, sin, cos, min, max, abs, floor } = Math;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x));
  const seg = (p, a, b) => cl((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const es = (p, a, b) => ease(seg(p, a, b));
  const mix = (a, b, t) => a + (b - a) * t;
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

  const logo = new Image(); logo.src = 'logo.png';
  await Promise.all([logo.decode().catch(() => 0), document.fonts.load('500 40px Poppins').catch(() => 0)]);

  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.debug.checkShaderErrors = false;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; // Schatten nur neu rechnen, wenn sich etwas bewegt
  const S = new T.Scene(), DK = 0x0d1714;
  S.background = new T.Color(DK); S.fog = new T.Fog(DK, 6, 17);
  const cam = new T.PerspectiveCamera(34, 1, .2, 40);

  /* ---------- Hilfen ---------- */
  const M = (c, r = .8, m = 0, x = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x });
  const add = (par, geo, mat, x = 0, y = 0, z = 0, sh = true) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; par.add(o); return o };
  const box = (par, w, h, d, mat, x, y, z, sh) => add(par, new T.BoxGeometry(w, h, d), mat, x, y, z, sh);
  const cyl = (par, r, h, mat, x, y, z, ax) => { const o = add(par, new T.CylinderGeometry(r, r, h, 40), mat, x, y, z); if (ax === 'x') o.rotation.z = PI / 2; if (ax === 'z') o.rotation.x = PI / 2; return o };
  const tex = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
  /* Einfaches Material für alles im Hintergrund: deutlich schneller zu zeichnen */
  const ML = (c, x = {}) => new T.MeshLambertMaterial({ color: c, ...x });
  /* Fasst alle festen Teile einer Gruppe je Material zu einem Teil zusammen. Gruppen mit userData.frei bleiben beweglich. */
  const buendeln = (g, schatten = true) => { g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), nach = new Map(), weg = []; const lauf = o => { for (const k of o.children) { if (k.userData.frei) continue; if (k.isMesh && !k.isInstancedMesh) { if (!nach.has(k.material)) nach.set(k.material, []); nach.get(k.material).push(k); weg.push(k) } lauf(k) } }; lauf(g);
    for (const [m, l] of nach) { const P = [], N = [], U = [], I = [], v = new T.Vector3(), nm = new T.Matrix3(), mt = new T.Matrix4(); for (const o of l) { mt.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mt); const a = o.geometry.attributes, b = P.length / 3, ix = o.geometry.index; for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(mt); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); U.push(a.uv.getX(i), a.uv.getY(i)) } const n = ix ? ix.count : a.position.count; for (let i = 0; i < n; i++) I.push(b + (ix ? ix.getX(i) : i)) }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I); const z = new T.Mesh(q, m); z.castShadow = schatten; z.receiveShadow = schatten; g.add(z) }
    for (const o of weg) { o.parent.remove(o); o.geometry.dispose() } return g };
  const ring = (ri, ro, h) => new T.LatheGeometry([[ri, -h / 2], [ro - .002, -h / 2], [ro, -h / 2 + .002], [ro, h / 2 - .002], [ro - .002, h / 2], [ri, h / 2], [ri, -h / 2]].map(a => new T.Vector2(...a)), 56);

  /* ---------- Spiegelungen: kleine Studio-Umgebung ---------- */
  { const e = new T.Scene(); e.background = new T.Color(0x18231f);
    const q = (w, h, x, y, z, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) };
    q(5, 1, 0, 6, 1, 0xfff1da, 9); q(1, 6, 6, 2, 3, 0xffe3bd, 6); q(1.2, 6, -6, 2, -2, 0xbfe0d4, 4); q(5, 3, 0, 2, -7, 0xffeed2, 2.5); q(12, 12, 0, -5, 0, 0x2a2f2a, 1);
    const g = new T.PMREMGenerator(R); S.environment = g.fromScene(e, .03).texture; }

  /* ---------- Texturen ---------- */
  const karton = (c, w, h, base = '#c39a6b') => { c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5) { c.fillStyle = `rgba(80,45,15,${.02 + rnd() * .025})`; c.fillRect(0, y, w, 2) }
    for (let i = 0; i < w * h / 110; i++) { c.fillStyle = rnd() > .5 ? 'rgba(255,232,196,.13)' : 'rgba(85,48,18,.13)'; c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 6, 1) } };
  const pfeile = (c, x, y, s) => { c.fillStyle = 'rgba(30,24,18,.8)'; for (const d of [0, s * .55]) { c.beginPath(); c.moveTo(x + d, y); c.lineTo(x + d + s * .2, y + s * .3); c.lineTo(x + d + s * .07, y + s * .3); c.lineTo(x + d + s * .07, y + s * .75); c.lineTo(x + d - s * .07, y + s * .75); c.lineTo(x + d - s * .07, y + s * .3); c.lineTo(x + d - s * .2, y + s * .3); c.fill() } c.fillRect(x - s * .25, y + s * .85, s * 1.05, s * .07) };
  const druck = (c, w, h) => { if (logo.naturalWidth) { const o = document.createElement('canvas'), g = o.getContext('2d'); o.width = logo.naturalWidth; o.height = logo.naturalHeight; g.drawImage(logo, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2118'; g.fillRect(0, 0, o.width, o.height); c.globalAlpha = .88; const lw = h * .7; c.drawImage(o, w * .07, h * .26, lw, lw * o.height / o.width); c.globalAlpha = 1 } pfeile(c, w - h * .34, h * .36, h * .3) };
  /* Weißes Packband mit S&L-Logo: 50 mm breit, Logo alle 120 mm */
  const logoB = (c, x, y, hh) => { if (logo.naturalWidth) c.drawImage(logo, x, y, hh * logo.naturalWidth / logo.naturalHeight, hh) };
  const band = (c, x, y, w, h) => { c.fillStyle = '#f3f1ec'; c.fillRect(x, y, w, h); const n = 5; for (let i = 0; i < n; i++) logoB(c, x + w * (i + .5) / n - h * .56, y + h * .12, h * .76) };
  const ends = (c, w, h) => { const b = w * .125, l = h * .235; c.save(); c.beginPath(); c.rect(w / 2 - b / 2, 0, b, l); c.clip(); c.fillStyle = '#f3f1ec'; c.fillRect(0, 0, w, l); c.translate(w / 2, l * .5); c.rotate(PI / 2); logoB(c, -b * .56, -b * .38, b * .76); c.restore(); c.fillStyle = 'rgba(70,45,20,.35)'; c.fillRect(w / 2 - b / 2, l, b, 1.5) };
  /* Alle Kartonflächen liegen in einem Bild. So braucht jeder Karton nur einen Zeichenaufruf. */
  const AW = 2048, AH = 1568, FELD = { lang: [0, 0, 1024, 512], kurz: [1032, 0, 683, 512], innen: [1724, 0, 320, 512], top: [0, 524, 1024, 683], glatt: [1032, 524, 683, 683], ware: [1724, 524, 320, 400], kante: [1724, 940, 320, 260], klappe: [0, 1220, 1024, 340] };
  const MALE = { lang: (c, w, h) => { karton(c, w, h); druck(c, w, h) }, kurz: (c, w, h) => { karton(c, w, h); ends(c, w, h); pfeile(c, w * .76, h * .46, h * .26) }, innen: (c, w, h) => karton(c, w, h, '#b58c5e'), top: (c, w, h) => { karton(c, w, h); band(c, 0, h / 2 - h * .0625, w, h * .125) }, glatt: karton, klappe: (c, w, h) => { karton(c, w, h); c.fillStyle = 'rgba(70,42,16,.5)'; c.fillRect(0, 0, w, 8) }, ware: (c, w, h) => { c.fillStyle = '#2f6350'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f0e6'; c.fillRect(w * .14, h * .2, w * .72, h * .34); c.fillStyle = '#c49a4a'; c.fillRect(0, h * .72, w, h * .07); c.fillStyle = '#2f6350'; c.fillRect(w * .24, h * .29, w * .52, h * .05); c.fillRect(w * .24, h * .39, w * .36, h * .035) }, kante: (c, w, h) => { c.fillStyle = '#b48c5f'; c.fillRect(0, 0, w, h) } };
  const tKarton = tex(AW, AH, c => { c.fillStyle = '#c39a6b'; c.fillRect(0, 0, AW, AH); for (const k in FELD) { const [x, y, w, h] = FELD[k]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); MALE[k](c, w, h); c.restore() } }); tKarton.anisotropy = 16;
  /* Ordnet den sechs Seiten eines Quaders Felder zu: rechts, links, oben, unten, vorn, hinten */
  const belege = (g, seiten) => { const u = g.attributes.uv; seiten.forEach((k, s) => { const [x, y, w, h] = FELD[k]; for (let i = s * 4; i < s * 4 + 4; i++) u.setXY(i, (x + 3 + u.getX(i) * (w - 6)) / AW, 1 - (y + h - 3 - u.getY(i) * (h - 6)) / AH) }); return g };
  const tBand = tex(614, 256, (c, w, h) => { c.fillStyle = '#f5f3ee'; c.fillRect(0, 0, w, h); logoB(c, w / 2 - h * .57, h * .11, h * .78) });
  tBand.wrapS = T.RepeatWrapping; tBand.anisotropy = 16;
  const tRund = tBand.clone(); tRund.repeat.set(3, 1); tRund.needsUpdate = true;
  const mRolle = (par, r, h) => { const g = new T.Group(); par.add(g); const ws = M(0xf1eee7, .42); add(g, ring(.038, r, h), ws); add(g, new T.CylinderGeometry(r + .0004, r + .0004, h - .001, 64, 1, true), M(0xffffff, .34, 0, { map: tRund, envMapIntensity: .8 })); add(g, ring(.034, .038, h + .002), M(0xb59468, .9)); return g };
  const holz = tex(512, 128, (c, w, h) => { c.fillStyle = '#bd935c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = `rgba(92,54,20,${.05 + rnd() * .16})`; c.lineWidth = .5 + rnd() * 1.6; c.beginPath(); const y = rnd() * h; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rnd() * 9 - 4, w * .6, y + rnd() * 9 - 4, w, y + rnd() * 6 - 3); c.stroke() } });
  const boden = tex(1024, 1024, (c, w, h) => { c.fillStyle = '#363d38'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 150, g = c.createRadialGradient(x, y, 0, x, y, r), d = rnd() > .5; g.addColorStop(0, d ? 'rgba(40,46,42,.11)' : 'rgba(200,205,192,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r) } for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() > .5 ? '20,24,20' : '220,222,210'},.1)`; c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5) } });
  boden.wrapS = boden.wrapT = T.RepeatWrapping; boden.repeat.set(5, 5);

  /* ---------- Halle ---------- */
  const floorM = add(S, new T.PlaneGeometry(36, 36), M(0x98a39a, 1.5, .1, { map: boden, roughnessMap: boden, envMapIntensity: .28 }), 0, 0, -2, false); floorM.rotation.x = -PI / 2;
  const gelb = M(0xc49a4a, .6), linie = (w, d, x, z) => box(S, w, .002, d, gelb, x, .001, z, false);
  linie(.07, 16, -1.55, -1); linie(.07, 16, 1.75, -1);
  const halle = new T.Group(); S.add(halle); const wand = ML(0x2b3b35);
  box(halle, 9, 8, .2, wand, -6.7, 4, -8, false); box(halle, 9, 8, .2, wand, 6.7, 4, -8, false); box(halle, 4.4, 4, .2, wand, 0, 5.7, -8, false);
  const rahm = ML(0xa8833e); box(halle, .14, 3.75, .26, rahm, -2.2, 1.87, -7.95, false); box(halle, .14, 3.75, .26, rahm, 2.2, 1.87, -7.95, false); box(halle, 4.54, .14, .26, rahm, 0, 3.75, -7.95, false);
  const tor = new T.Group(); S.add(tor); const torM = ML(0x66756d); for (let i = 0; i < 15; i++) box(tor, 4.3, .235, .05, torM, 0, .125 + i * .25, -8.0, false); buendeln(tor, false); buendeln(halle, false);
  const himmel = new T.Mesh(new T.PlaneGeometry(16, 8), new T.MeshBasicMaterial({ fog: false, toneMapped: false, map: tex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f7dca6'); g.addColorStop(.55, '#fff3d8'); g.addColorStop(.8, '#ffe7b8'); g.addColorStop(1, '#e9c78a'); c.fillStyle = g; c.fillRect(0, 0, w, h) }) })); himmel.position.set(0, 2.5, -17); himmel.scale.set(2, 1.6, 1); S.add(himmel);
  /* Lkw steht an der Rampe */
  const LKW = new T.Group(); S.add(LKW); { const pl = ML(0xc3c8c0), al = ML(0x959d97), bo = ML(0x8a6a45), led = new T.MeshBasicMaterial({ color: 0xfff6e2, fog: false }), B = 2.5, HO = 2.75, zv = -8.35, le = 6.2, zm = zv - le / 2;
    box(LKW, B, .04, le, bo, 0, .0, zm, false); box(LKW, B, .05, le, pl, 0, HO, zm, false); for (const s of [-1, 1]) { box(LKW, .05, HO, le, pl, s * B / 2, HO / 2, zm, false); for (let i = 0; i < 9; i++) box(LKW, .03, HO, .05, al, s * (B / 2 - .03), HO / 2, zv - .3 - i * .68, false); box(LKW, .05, .05, le - .3, led, s * (B / 2 - .1), HO - .07, zm, false); box(LKW, .12, HO + .1, .1, al, s * (B / 2 + .02), HO / 2, zv, false); const t = box(LKW, .06, HO, 1.2, pl, s * (B / 2 + .5), HO / 2, zv - .5, false); t.rotation.y = -s * .5; for (const y of [.5, 1.4, 2.3]) box(LKW, .1, .1, .1, al, s * (B / 2 + .09), y, zv + .02, false) }
    box(LKW, B + .16, .14, .1, al, 0, HO + .02, zv, false); box(LKW, B, HO, .05, pl, 0, HO / 2, zv - le, false); for (const x of [-1, 1]) box(LKW, .16, .07, .03, new T.MeshBasicMaterial({ color: 0xff5a36, fog: false }), x, HO + .03, zv + .06, false); box(LKW, 2.3, .012, .7, al, 0, .012, -8.05, false);
    buendeln(LKW, false) }

  /* Regale */
  { const st = ML(0x2a5142), tr = ML(0xa67c36), up = new T.BoxGeometry(.09, 4.4, .09), ho = new T.BoxGeometry(.07, .11, 2.3);
    const U = new T.InstancedMesh(up, st, 24), H = new T.InstancedMesh(ho, tr, 60), B = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), ML(0xb98f62), 260), m = new T.Matrix4(); let u = 0, h = 0, b = 0; const q = new T.Quaternion();
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const z0 = -6.4 + k * 2.4, x0 = s * 4.3;
      for (const dx of [0, 1]) U.setMatrixAt(u++, m.makeTranslation(x0 + s * dx, 2.2, z0 - 1.15));
      for (const y of [1.35, 2.75, 4.1]) { for (const dx of [0, 1]) H.setMatrixAt(h++, m.makeTranslation(x0 + s * dx, y, z0)) }
      for (const y of [.02, 1.42, 2.82]) for (const dz of [-.56, .56]) { const lay = 1 + floor(rnd() * 3); if (rnd() < .12) continue; for (let l = 0; l < lay; l++) for (const e of [-.24, .24]) { const c = new T.Color().setHSL(.085, .18 + rnd() * .15, .6 + rnd() * .25); B.setColorAt(b, c); B.setMatrixAt(b++, m.compose(new T.Vector3(x0 + s * .45, y + .16 + l * .32, z0 + dz + e), q.setFromAxisAngle(new T.Vector3(0, 1, 0), (rnd() - .5) * .08), new T.Vector3(.8, .31, .45))) } } }
    U.count = u; H.count = h; B.count = b; S.add(U, H, B); }
  /* Lampen und Lichtkegel */
  const strahl = tex(128, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, hw = .16 + .34 * v, d = abs(x / w - .5) / hw, a = d < 1 ? (1 - d * d) ** 2 * (1 - v) ** 1.4 : 0, i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = a * 255 } c.putImageData(im, 0, 0) });
  const kegel = [];
  for (const [x, z] of [[.4, -.6], [-2.3, .9], [.4, -5]]) { box(S, 1.5, .05, .22, new T.MeshBasicMaterial({ color: 0xfff0d2, fog: false }), x, 4.6, z, false);
    const k = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), new T.MeshBasicMaterial({ map: strahl, transparent: true, opacity: .13, color: 0xffe6bd, blending: T.AdditiveBlending, depthWrite: false, fog: false })); k.position.set(x, 2.3, z - .7); S.add(k); kegel.push(k) }
  const torLicht = new T.Mesh(new T.PlaneGeometry(7, 9), new T.MeshBasicMaterial({ transparent: true, opacity: 0, color: 0xffdfa6, blending: T.AdditiveBlending, depthWrite: false, fog: false, map: tex(128, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(w * .22, 0); c.lineTo(w * .78, 0); c.lineTo(w, h); c.lineTo(0, h); c.filter = 'blur(6px)'; c.fill() }) })); torLicht.rotation.x = -PI / 2; torLicht.position.set(0, .006, -3.5); S.add(torLicht);
  /* Staub */
  const nS = 260, sp = new Float32Array(nS * 3); for (let i = 0; i < nS; i++) { sp[i * 3] = rnd() * 8 - 4; sp[i * 3 + 1] = rnd() * 4; sp[i * 3 + 2] = rnd() * 9 - 5 }
  const staub = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(sp, 3)), new T.PointsMaterial({ size: .016, color: 0xffe9c4, transparent: true, opacity: .45, depthWrite: false, map: tex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32) }) })); S.add(staub);
  /* Licht */
  S.add(new T.HemisphereLight(0xcfe6da, 0x1f1c16, .5));
  const key = new T.SpotLight(0xffe2b6, 95, 14, .5, .9, 1.7); key.position.set(3.4, 4.9, 4.2); key.target.position.set(-.35, .7, .2); key.castShadow = true; key.shadow.mapSize.set(opt.klein ? 1024 : 1536, opt.klein ? 1024 : 1536); key.shadow.bias = -.0004; key.shadow.normalBias = .012; key.shadow.radius = 5; key.shadow.camera.near = 1; S.add(key, key.target);
  const GL = [new T.Color(0x9fd8c4), new T.Color(0xffd897)], gegen = new T.DirectionalLight(GL[0], 1.5); gegen.position.set(-3.4, 4, -4); S.add(gegen, gegen.target); // erst Gegenlicht, am Ende Sonne durch das Tor
  const wander = new T.PointLight(0xfff0d8, 26, 9, 1.7); S.add(wander); // erst über dem Packtisch, am Ende vor dem Lkw

  /* ---------- Packtisch ---------- */
  const TX = -2.3, TZ = 1.4, TY = .9;
  { const t = new T.Group(); t.position.set(TX, 0, TZ); S.add(t); const wd = M(0xd9b98a, .6, 0, { map: holz }), me = M(0x27332e, .5, .5); box(t, 1.5, .045, .9, wd, 0, TY - .0225, 0); for (const x of [-.68, .68]) for (const z of [-.38, .38]) box(t, .05, TY - .045, .05, me, x, (TY - .045) / 2, z); box(t, 1.4, .03, .8, me, 0, .25, 0);
for (const [x, y, z, d] of [[.58, .025, -.27, 1.9], [.585, .075, -.265, 2.6], [-.62, .025, -.3, 0]]) { const q = mRolle(t, .062, .048); q.position.set(x, TY + y, z); q.rotation.y = d } buendeln(t) }

  /* ---------- Palette ---------- */
  const PAL = new T.Group(); S.add(PAL);
  const LH = .144, L = .6, W = .4, H = .3;
  { const w = M(0xffffff, .85, 0, { map: holz }), kl = M(0xd8b88a, .9, 0, { map: holz });
    for (const z of [-.3275, -.19, 0, .19, .3275]) box(PAL, 1.2, .022, abs(z) === .19 ? .1 : .145, w, 0, .133, z);
    for (const x of [-.5275, 0, .5275]) { box(PAL, .145, .022, .8, w, x, .111, 0); for (const z of [-.35, 0, .35]) box(PAL, .145, .078, z ? .1 : .145, kl, x, .061, z) }
    for (const z of [-.35, 0, .35]) box(PAL, 1.2, .022, z ? .1 : .145, w, 0, .011, z); buendeln(PAL) }
  const kM = M(0xffffff, .86, 0, { map: tKarton, envMapIntensity: .5 });
  const ST = new T.InstancedMesh(belege(new T.BoxGeometry(L - .006, H - .003, W - .006), ['kurz', 'kurz', 'top', 'glatt', 'lang', 'lang']), kM, 16); ST.castShadow = ST.receiveShadow = true; ST.frustumCulled = false; PAL.add(ST);
  const K = []; for (let l = 0; l < 4; l++) for (const z of [-.2, .2]) for (const x of [-.3, .3]) { ST.setColorAt(K.length, new T.Color([0xffffff, 0xf3ebe0, 0xfff6ea, 0xeee4d6][(l * 3 + K.length + 1) % 4])); K.push({ x, y: LH + H / 2 + l * H, z, r: (rnd() - .5) * .012 }) }
  const letzter = K[15]; // oben, vorne rechts: hier landet der gepackte Karton

  /* ---------- Karton zum Aufrichten (FEFCO 0201) ---------- */
  const KG = new T.Group(), KI = new T.Group(); S.add(KG); KG.add(KI);
  const th = .005;
  const pane = (w, h, aussen) => { const o = new T.Mesh(belege(new T.BoxGeometry(w, h, th), ['kante', 'kante', 'kante', 'kante', aussen, 'innen']), kM); o.castShadow = o.receiveShadow = true; return o };
  const seiten = [[L, 'lang'], [W, 'glatt'], [L, 'lang'], [W, 'glatt']].map(([w, m], i) => { const g = new T.Group(), p = pane(w - .001, H, m); p.position.set(w / 2, H / 2, -th / 2); g.add(p); const d = W / 2 - .0003, kl = i % 2 ? .0065 : 0, b = w - (i % 2 ? .012 : .0006);
    const o = new T.Group(), oo = pane(b, d, 'klappe'); oo.position.set(w / 2, d / 2, -th / 2); o.add(oo); const u = new T.Group(), uu = pane(b, d, 'klappe'); uu.position.set(w / 2, -d / 2, -th / 2); u.add(uu); g.add(o, u); KI.add(g); return { g, o, u, oo, uu, d, kl } });
  /* Ware: drei Packungen, die den Karton genau ausfüllen */
  const WA = new T.InstancedMesh(belege(new T.BoxGeometry(.186, .268, .372), ['ware', 'ware', 'ware', 'ware', 'ware', 'ware']), kM, 3); WA.castShadow = WA.receiveShadow = true; WA.frustumCulled = false; KI.add(WA);
  const falte = (t, unten, oben, spreiz) => { const c = cos(t), s = sin(t), A = [0, 0], B = [L, 0], C = [L + W * c, -W * s], D = [W * c, -W * s], mx = C[0] / 2, mz = C[1] / 2; [[A, 0], [B, t], [C, PI], [D, t + PI]].forEach(([q, r], i) => { const e = seiten[i]; e.g.position.set(q[0] - mx, 0, q[1] - mz); e.g.rotation.y = r; const k = i % 2 ? 0 : 1; const a = ease(cl(unten * 1.7 - k * .7)), b = ease(cl(oben * 1.7 - k * .7)); e.u.rotation.x = PI / 2 * a; e.o.rotation.x = -PI / 2 * b + spreiz * (1 - b);
    /* Beim Zuklappen rückt die Klappe minimal nach innen und über die Wand. So liegen nie zwei Flächen aufeinander, und nichts flackert. */
    e.o.position.y = H + .0004 * b - e.kl * b; e.u.position.y = -.0004 * a + e.kl * a; e.oo.position.y = e.d / 2 + .0004 * b; e.uu.position.y = -e.d / 2 - .0004 * a }) };

  /* ---------- Klebeband und Abroller ---------- */
  const BW = .05, UE = .07, BL = L + 2 * UE, nB = 120, bMat = M(0xe9e6df, .72, 0, { map: tBand, side: 2, envMapIntensity: .3, polygonOffset: true, polygonOffsetFactor: -2 });
  const bPt = s => s < UE ? [-L / 2 - .002, H + .003 - UE + s] : s > UE + L ? [L / 2 + .002, H + .003 - (s - UE - L)] : [-L / 2 + s - UE, H + .0034];
  const bG = new T.BufferGeometry(); { const p = [], n = [], u = [], ix = []; for (let i = 0; i <= nB; i++) { const s = BL * i / nB, [x, y] = bPt(s), N = s < UE ? [-1, 0] : s > UE + L ? [1, 0] : [0, 1]; for (const z of [1, -1]) { p.push(x, y, z * BW / 2); n.push(...N, 0); u.push((s - UE) / .12, z > 0 ? 0 : 1) } if (i < nB) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } } bG.setAttribute('position', new T.Float32BufferAttribute(p, 3)); bG.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); bG.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); bG.setIndex(ix) }
  const bandM = new T.Mesh(bG, bMat); bandM.receiveShadow = true; KI.add(bandM);
  const AB = new T.Group(); KG.add(AB); let rolle;
  { const dk = M(0x1c211e, .42, .25), st = M(0xbfc4c0, .28, .9), go = M(0xc49a4a, .38, .45);
    /* Rahmen: eine Stahlwange hinter der Rolle, unten abgekantet, hinten in den Griff laufend */
    const sh = new T.Shape(); sh.moveTo(-.012, .004); sh.lineTo(.03, .004); sh.quadraticCurveTo(.07, .012, .1, .014); sh.lineTo(.186, .05); sh.quadraticCurveTo(.2, .07, .186, .092); sh.lineTo(.135, .122); sh.quadraticCurveTo(.108, .137, .082, .118); sh.quadraticCurveTo(.05, .075, -.006, .03); sh.quadraticCurveTo(-.02, .018, -.012, .004);
    const lack = M(0x20302a, .32, .55); add(AB, new T.ExtrudeGeometry(sh, { depth: .003, bevelEnabled: true, bevelSize: .0012, bevelThickness: .0012, bevelSegments: 2, curveSegments: 24 }), lack, 0, 0, -.036);
    rolle = new T.Group(); rolle.position.set(.108, .1, 0); AB.add(rolle); const wr = mRolle(rolle, .064, BW); wr.rotation.x = PI / 2;
    cyl(rolle, .0335, .046, M(0x2a2f2c, .55), 0, 0, .001, 'z'); cyl(rolle, .0335, .003, go, 0, 0, .0262, 'z'); cyl(rolle, .012, .012, dk, 0, 0, .03, 'z');
    for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; cyl(rolle, .0042, .0036, dk, cos(a) * .022, sin(a) * .022, .0264, 'z') }
    /* Andruckrolle, Messer, Bandlauf */
    cyl(AB, .011, .054, M(0x3a3f3c, .75), 0, .0125, 0, 'z'); cyl(AB, .004, .07, st, 0, .0125, 0, 'z'); const me = box(AB, .02, .0016, .056, st, .03, .012, 0); me.rotation.z = .5;
    { const A = [.055, .064], B = [-.007, .021], d = Math.hypot(A[0] - B[0], A[1] - B[1]), l = add(AB, new T.PlaneGeometry(d, BW), M(0xf4f2ee, .4, 0, { side: 2 }), (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0); l.rotation.set(-PI / 2, 0, 0); const p = new T.Group(); p.position.copy(l.position); p.rotation.z = Math.atan2(A[1] - B[1], A[0] - B[0]); l.position.set(0, 0, 0); AB.add(p); p.add(l) }
    rolle.userData.frei = 1; buendeln(rolle);
    /* Griff */
    const gr = new T.Group(); gr.position.set(.186, .07, -.004); gr.rotation.z = -1.95; AB.add(gr); const gu = M(0x171b19, .7), gg = add(gr, new T.CapsuleGeometry(.0165, .1, 10, 28), gu, 0, .062, 0); gg.scale.z = 1.3; for (let i = 0; i < 6; i++) { const q = add(gr, new T.TorusGeometry(.0166, .0011, 8, 36), gu, 0, .03 + i * .013, 0); q.rotation.x = PI / 2; q.scale.y = 1.3 } const ri = add(gr, new T.CylinderGeometry(.0178, .0178, .008, 32), go, 0, .008, 0); ri.scale.z = 1.3; buendeln(AB); }

  /* ---------- Stretchfolie ---------- */
  const ec = [[.606, .406], [-.606, .406], [-.606, -.406], [.606, -.406]]; // gegen den Uhrzeigersinn, v = -z
  const RR = 1.12, UM = 6, TOP = LH + 4 * H;
  const YR = f => { const t = cl(f / (UM * 2 * PI)); return t < .12 ? .27 : mix(.27, TOP - .2, cl((t - .12) / .72)) };
  const eck = f => { const P = [RR * cos(f), RR * sin(f)]; for (let i = 0; i < 4; i++) { const c = ec[i]; if (ec.every((q, j) => j === i || (P[0] - c[0]) * (q[1] - c[1]) - (P[1] - c[1]) * (q[0] - c[0]) >= -1e-9)) return i } return 0 };
  const F0 = .2, lag = []; { let pr = eck(F0); lag.push({ f: F0, c: pr, y: YR(0) }); for (let f = F0; f < F0 + UM * 2 * PI; f += .004) { const c = eck(f); if (c !== pr) { const a = lag[lag.length - 1], A = ec[pr], C = ec[c], P = [RR * cos(f), RR * sin(f)], fl = Math.hypot(C[0] - A[0], C[1] - A[1]), sl = Math.hypot(P[0] - A[0], P[1] - A[1]); lag.push({ f, c, y: mix(a.y, YR(f - F0), min(1, fl / sl)) }); pr = c } } }
  const FW = .25, falten = tex(512, 256, (c, w, h) => { c.fillStyle = '#8080ff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { const y = rnd() * h, a = .05 + rnd() * .22, d = rnd() > .5; c.strokeStyle = d ? `rgba(128,215,235,${a})` : `rgba(128,40,235,${a})`; c.lineWidth = .6 + rnd() * 3; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rnd() * 26 - 13, w * .7, y + rnd() * 26 - 13, w, y + rnd() * 16 - 8); c.stroke() } }, false); falten.wrapS = falten.wrapT = T.RepeatWrapping;
  const fAlpha = tex(256, 256, (c, w, h) => { c.fillStyle = '#4a4a4a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const y = rnd() * h; c.strokeStyle = `rgba(255,255,255,${.05 + rnd() * .25})`; c.lineWidth = .5 + rnd() * 2.5; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + rnd() * 16 - 8, w * .7, y + rnd() * 16 - 8, w, y); c.stroke() } for (const y of [0, h - 5]) { c.fillStyle = '#fff'; c.fillRect(0, y, w, 5) } }, false); fAlpha.wrapS = T.RepeatWrapping;
  const fMat = new T.MeshStandardMaterial({ color: 0xf2f8f5, transparent: true, alphaMap: fAlpha, opacity: .3, roughness: .14, metalness: 0, normalMap: falten, normalScale: new T.Vector2(.8, .8), envMapIntensity: 3, side: 2, depthWrite: false });
  const fG = new T.BufferGeometry(); { const p = [], n = [], u = [], ix = []; for (let i = 0; i < lag.length - 1; i++) { const a = lag[i], b = lag[i + 1], o = 1 + i * .00035, A = ec[a.c], B = ec[b.c], N = [B[1] - A[1], -(B[0] - A[0])], nl = Math.hypot(...N), k = p.length / 3, le = Math.hypot(B[0] - A[0], B[1] - A[1]); for (const [q, y, uu] of [[A, a.y, 0], [B, b.y, le * 1.4]]) for (const s of [-1, 1]) { p.push(q[0] * o, y + s * FW, -q[1] * o); n.push(N[0] / nl, 0, -N[1] / nl); u.push(uu + i * .37, s > 0 ? 1 : 0) } ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) } fG.setAttribute('position', new T.Float32BufferAttribute(p, 3)); fG.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); fG.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); fG.setIndex(ix) }
  const folie = new T.Mesh(fG, fMat); folie.renderOrder = 3; PAL.add(folie);
  const frei = new T.Mesh(new T.BufferGeometry(), fMat.clone()); frei.material.opacity = .62; frei.renderOrder = 4; frei.frustumCulled = false; frei.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); frei.geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array(12), 3)); frei.geometry.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 1.4, 0, 1.4, 1]), 2)); frei.geometry.setIndex([0, 2, 1, 1, 2, 3]); PAL.add(frei);
  const FR = new T.Group(); PAL.add(FR); let fDreh;
  { fDreh = new T.Group(); FR.add(fDreh); const fl = new T.MeshStandardMaterial({ color: 0xdfeae4, roughness: .13, envMapIntensity: 1.7, normalMap: falten, normalScale: new T.Vector2(.12, .12) }); add(fDreh, new T.CylinderGeometry(.062, .062, .5, 48), fl); add(fDreh, ring(.02, .027, .58), M(0xb59468, .9)); const go = M(0xc49a4a, .38, .45), dk = M(0x1c211e, .45, .2); for (const s of [-1, 1]) { add(FR, new T.CylinderGeometry(.034, .034, .03, 32), go, 0, s * .283, 0); add(FR, new T.CapsuleGeometry(.016, .09, 6, 16), dk, 0, s * .35, 0) } fDreh.userData.frei = 1; buendeln(fDreh); buendeln(FR) }
  const wickle = (f, n) => { const c = eck(f), C = ec[c], P = [RR * cos(f), RR * sin(f)], a = lag[n], y = YR(f - F0), yA = a.y; const o = 1.006, r = .062, dx = P[0] - C[0], dv = P[1] - C[1], d = Math.hypot(dx, dv), ox = dv / d * r, ov = -dx / d * r, E = [P[0] + ox, P[1] + ov]; const A = frei.geometry.attributes.position.array; A.set([C[0] * o, yA - FW, -C[1] * o, C[0] * o, yA + FW, -C[1] * o, E[0], y - FW, -E[1], E[0], y + FW, -E[1]]); const N = frei.geometry.attributes.normal.array; for (let i = 0; i < 4; i++) N.set([dv / d, 0, dx / d], i * 3); frei.geometry.attributes.position.needsUpdate = frei.geometry.attributes.normal.needsUpdate = true; FR.position.set(P[0], y, -P[1]); fDreh.rotation.y = -f * 6 };

  /* ---------- Hubwagen ---------- */
  const HW = new T.Group(); S.add(HW);
  { const rt = M(0xc49a4a, .35, .35), dk = M(0x1b201d, .5, .3), me = M(0xaeb5b0, .3, .9); for (const x of [-.2, .2]) { box(HW, .15, .045, 1.0, rt, x, .075, -.5); cyl(HW, .038, .07, dk, x, .038, -.85, 'x') } box(HW, .55, .07, .1, rt, 0, .085, .03); box(HW, .34, .3, .13, rt, 0, .26, .1); cyl(HW, .045, .3, me, 0, .33, .17); for (const x of [-.055, .055]) cyl(HW, .09, .05, dk, x, .09, .2, 'x');
    const d = new T.Group(); d.position.set(0, .3, .2); d.rotation.x = .42; HW.add(d); cyl(d, .018, .78, dk, 0, .39, 0); const b = add(d, new T.TorusGeometry(.085, .016, 12, 40), rt, 0, .84, 0); b.scale.x = 1.35; buendeln(HW) }

  /* ---------- Kamera ---------- */
  const V = (...a) => new T.Vector3(...a);
  const KAM = [[0, V(2.35, 1.55, 3.9), V(0, .72, 0)], [.07, V(2.0, 1.5, 3.7), V(-.1, .74, 0)], [.16, V(-1.0, 1.95, 3.35), V(TX, 1.06, TZ)], [.262, V(-1.35, 2.16, 3.1), V(TX, 1.1, TZ)], [.335, V(-1.8, 1.98, 2.75), V(TX + .02, 1.13, TZ)], [.425, V(-2.2, 2.1, 2.5), V(TX + .05, 1.13, TZ)], [.53, V(1.1, 2.05, 4.3), V(-.25, .85, 0)], [.62, V(2.3, 1.75, 3.8), V(0, .8, 0)], [.72, V(3.0, .95, 2.2), V(0, .75, 0)], [.81, V(1.7, 1.9, 3.9), V(0, .75, 0)], [.88, V(1.45, 1.5, 4.4), V(0, .9, -1)], [1, V(.75, 1.4, -1.2), V(0, 1.15, -8)]];
  const cp = V(), ct = V(), tmp = V(), mm = new T.Matrix4(), Q0 = new T.Quaternion(), QY = new T.Quaternion(), AY = V(0, 1, 0), EINS = V(1, 1, 1), NULL = V(0, 0, 0);
  const KZ = KAM.map(([p, a, b]) => [p, a.x, a.y, a.z, b.x, b.y, b.z]), KS = KZ.map((k, i) => k.map((v, j) => { if (!j || !i || i == KZ.length - 1) return 0; const a = KZ[i - 1], b = KZ[i + 1], h0 = k[0] - a[0], h1 = b[0] - k[0], d0 = (v - a[j]) / h0, d1 = (b[j] - v) / h1; return d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1) })), kv = [0, 0, 0, 0, 0, 0, 0];
  const kamera = p => { let i = 0; while (i < KZ.length - 2 && p > KZ[i + 1][0]) i++; const a = KZ[i], b = KZ[i + 1], h = b[0] - a[0], t = cl((p - a[0]) / h), t2 = t * t, t3 = t2 * t; for (let j = 1; j < 7; j++) kv[j] = a[j] * (2 * t3 - 3 * t2 + 1) + b[j] * (3 * t2 - 2 * t3) + KS[i][j] * h * (t3 - 2 * t2 + t) + KS[i + 1][j] * h * (t3 - t2); cp.set(kv[1], kv[2], kv[3]); ct.set(kv[4], kv[5], kv[6]); if (hoch) { const k = 1 - es(p, .07, .15), f = es(p, .6, .66) * (1 - es(p, .8, .88)); cp.sub(ct).multiplyScalar(1 + k * .3 + f * .14).add(ct); const ab = k * (cam.aspect > .7 ? .52 : .38); ct.y -= ab; cp.y -= ab } };

  const maus = { x: 0, y: 0, tx: 0, ty: 0 };
  let w = 0, h = 0, hoch = false;
  let stufe = 0, fest = false; const grenze = opt.klein ? .9 : .6;
  const schaerfe = () => { const d = min(devicePixelRatio || 1, 1.6, Math.sqrt(2.3e6 / (w * h))); return max(min(grenze, d), d * .78 ** stufe) };
  const groesse = () => { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; R.setPixelRatio(schaerfe()); R.setSize(w, h, false); cam.aspect = w / h; hoch = cam.aspect < 1.05; cam.fov = hoch ? cl(36 / cam.aspect ** .62, 38, 58) : 34; hoch ? cam.setViewOffset(w, h, 0, h * .17, w, h) : cam.setViewOffset(w, h, -w * .17, 0, w, h); cam.updateProjectionMatrix(); pAlt = -1 };
  /* Misst die Bildrate. Ist das Gerät zu langsam, wird die Auflösung in Stufen gesenkt, damit die Bewegung flüssig bleibt. */
  let mz = 0, mn = 0, warten = 15, vorher = 0;
  const takt = ms => { if (fest || ms > 400 || ms <= 0) return; if (warten > 0) { warten--; return } mz += ms; if (++mn < 24) return; const m = mz / mn; mz = mn = 0; if (vorher && m > vorher * .93) { stufe = max(0, stufe - 1); fest = true; groesse(); return } if (m > 20.5 && schaerfe() > grenze + .01) { vorher = m; stufe++; warten = 8; groesse() } else vorher = 0 };
  let pAlt = -1;

  const KL = 15, voll = UM * 2 * PI;
  function bild(p, t) {
    /* Karton */
    const neu = abs(p - pAlt) > 1e-6, vor = p < .15; if (neu) {
    const tAuf = es(p, .15, .213), tUn = es(p, .205, .243), tOb = es(p, .285, .33), tBd = es(p, .34, .43), flug = es(p, .5, .585);
    const th0 = mix(.035, PI / 2, tAuf); falte(th0, tUn, tOb, es(p, .2, .24) * .8);
    const nw = (1 - es(p, .15, .195)) * -PI / 2; KI.rotation.x = nw;
    KI.position.y = mix(.02, W / 2, es(p, .15, .195)) * (1 - tUn) + .003; KI.position.z = nw / (PI / 2) * -.0 + (nw ? H / 2 * -nw / (PI / 2) : 0);
    KG.visible = p > .09 && p < .97 || p <= .09;
    const zx = letzter.x, zy = letzter.y - H / 2, zz = letzter.z; KG.position.set(mix(TX, zx, flug), mix(TY, zy, flug) + sin(PI * flug) * .75, mix(TZ, zz, flug)); KG.rotation.y = mix(.35, 0, flug) - .12 * es(p, .3, .42) * (1 - flug); KG.rotation.z = -sin(PI * flug) * .14; KG.scale.setScalar(mix(1, .99, flug));
    WA.visible = p > .238 && p < .34; if (WA.visible) for (let i = 0; i < 3; i++) { const q = seg(p, .24 + i * .01, .262 + i * .01), e = q * q; WA.setMatrixAt(i, mm.compose(tmp.set((i - 1) * .192, .143 + (1 - e) * .8, 0), Q0, q > 0 ? EINS : NULL)) } WA.instanceMatrix.needsUpdate = true;
    const ziel = p >= .585; 
    bandM.visible = tBd > .005; bG.setDrawRange(0, floor(tBd * nB) * 6);
    { const [x, y] = bPt(tBd * BL), a = es(p, .322, .345), b = es(p, .435, .465), s = tBd * BL, sw = s < UE ? mix(1.25, 0, ease(s / UE)) : s > UE + L - .02 ? mix(0, -1.25, ease(cl((s - UE - L + .02) / UE))) : 0; AB.visible = a > 0 && b < 1; AB.position.set(x - (1 - a) * .26 + b * .4, y + .004 + (1 - a) * .3 + b * .36, 0); AB.rotation.z = sw + .12; rolle.rotation.z = -s / .062 }
    /* Stapel: erst die volle Palette im Startbild, dann von vorn aufgebaut */
    K.forEach((k, i) => { const t = vor || i === KL ? 1 : seg(p, .44 + i * .0062, .475 + i * .0062), e = t < .8 ? (t / .8) ** 2 : 1 - sin((t - .8) / .2 * PI) * .008; const da = vor || (i === KL ? ziel : t > .01); ST.setMatrixAt(i, mm.compose(tmp.set(k.x, k.y + (1 - e) * 2.4, k.z), QY.setFromAxisAngle(AY, k.r + (1 - e) * .35 * (i % 2 ? 1 : -1)), da ? EINS : NULL)) }); ST.instanceMatrix.needsUpdate = true;
    if (!vor && ziel) KG.visible = false; FR.traverse(o => { if (o.isMesh) o.castShadow = !vor });
    }
    /* Folieren */
    const wk = seg(p, .615, .815), zeigt = vor || (p > .6 && p < .84); let f, n;
    if (vor) { const run = opt.ruhig ? 4.9 : 4.3 + t * .95; f = F0 + run % (2 * PI); n = 0; const c = eck(f); const yy = 1.0 + sin(t * .23) * .0; 
      const A = { f, c, y: yy }; fG.setDrawRange(0, Infinity); const sY = lag[0].y, k = lag[0]; k.y = yy; const alt = YRh; YRh = yy; wickleH(f); YRh = alt; k.y = sY }
    else { f = F0 + wk * (voll - .01); n = 0; while (n < lag.length - 1 && lag[n + 1].f <= f) n++; fG.setDrawRange(0, n * 6); if (wk > 0) wickle(f, n); else wickle(F0, 0) }
    folie.visible = vor || n > 0; const weg = vor ? 0 : es(p, .815, .84), da = vor ? 0 : 1 - es(p, .6, .617); FR.visible = zeigt; frei.visible = zeigt && !weg && !da; FR.position.y += da * 1.2 + weg * .4; FR.position.x *= 1 + weg * 1.2 + da; FR.position.z *= 1 + weg * 1.2;
    /* Verladen */
    if (neu) {
    const rein = es(p, .82, .87), hub = es(p, .87, .885), fahrt = seg(p, .885, 1) ** 1.6; HW.visible = p > .815; const z = -fahrt * 9.6; PAL.position.set(0, hub * .04, z); HW.position.set(0, hub * .035, mix(4.6, .47, rein) + z);
    const auf = es(p, .8, .9); tor.position.y = auf * 3.9; torLicht.material.opacity = auf * .3; gegen.position.set(mix(-3.4, 0, auf), 4, mix(-4, -12, auf)); gegen.color.lerpColors(GL[0], GL[1], auf); gegen.intensity = mix(1.5, 2, auf); gegen.target.position.set(0, .7 * (1 - auf), 0);
      if (p < .7) { wander.position.set(-2.9, 3.8, 2.9); wander.intensity = 26 * (1 - es(p, .46, .6)) } else { wander.position.set(.5, 2.1, z + 2.4); wander.intensity = auf * 5 + es(p, .9, .97) * 20 } LKW.visible = auf > 0; S.fog.far = 17 + auf * 12; himmel.visible = auf > 0 || vor; kegel.forEach(k => k.material.opacity = .13 * (1 - auf * .5));
    R.shadowMap.needsUpdate = true }
    /* Kamera */
    kamera(p); maus.x += (maus.tx - maus.x) * .05; maus.y += (maus.ty - maus.y) * .05; cam.position.copy(cp); if (vor && !opt.ruhig) { const a = sin(t * .16) * .1 * (1 - seg(p, .05, .15)); tmp.copy(cp).sub(ct).applyAxisAngle(AY, a); cam.position.copy(ct).add(tmp) } cam.position.x += maus.x * .13; cam.position.y -= maus.y * .08; cam.lookAt(ct);
    kegel.forEach(k => k.rotation.y = Math.atan2(cam.position.x - k.position.x, cam.position.z - k.position.z));
    staub.position.y = opt.ruhig ? 0 : sin(t * .1) * .25; staub.rotation.y = opt.ruhig ? 0 : t * .008;
    pAlt = p; R.render(S, cam);
  }
  let YRh = 1; const wickleH = f => { const a = lag[0], o = a.c; a.c = eck(f); const yr = a.y; wickle(f, 0); const A = frei.geometry.attributes.position.array; A[7] = yr - FW; A[10] = yr + FW; FR.position.y = yr; a.c = o };
  groesse();
  /* Alles einmal winzig vorzeichnen, damit später mitten im Film nichts nachgeladen wird */
  R.compile(S, cam); R.setScissorTest(true);
  for (const q of [.02, .13, .2, .255, .3, .38, .45, .55, .6, .7, .83, .92, 1]) { R.setViewport(0, 0, 48, 27); R.setScissor(0, 0, 48, 27); const c = []; S.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; c.push(o) } }); bild(q, 0); c.forEach(o => o.frustumCulled = true); await new Promise(r => setTimeout(r)) }
  R.setScissorTest(false); groesse();
  return { bild, groesse, maus, takt, info: () => ({ stufe, schaerfe: schaerfe(), aufrufe: R.info.render.calls }) };
};
