/* 3D body model. Needs THREE (r128). Exposes one global: HormoneModel.show() */
window.HormoneModel = (() => {
  'use strict';
  let renderer, scene, camera, body, o, frame, now = { signs: [] }, turn = 0;
  const parts = {}, organs = {};
  function init() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(35, .75, .1, 50);
    camera.position.set(0, .2, 11);
    const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(3, 4, 6);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, .8), sun);
    body = new THREE.Group(); scene.add(body);
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const skin = mat(0xd9a57b), shirt = mat(0x2f8f96), shorts = mat(0x34495e), hair = mat(0x3b2a22), dark = mat(0x1b1b1b), red = mat(0xc0392b), water = mat(0x4bb3f0), bone = mat(0xe8f6ff);
    o = { skin, shirt, shorts };
    const add = (geo, m, x, y, z, parent = body) => { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); parent.add(n); return n; };
    const ball = r => new THREE.SphereGeometry(r, 20, 16), tube = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 24);
    const group = name => { const g = new THREE.Group(); body.add(g); return (parts[name] = g); };
    add(ball(.55), skin, 0, 2.35, 0); add(tube(.18, .2, .3), skin, 0, 1.85, 0);
    parts.torso = add(tube(.68, .45, 1.4), shirt, 0, 1, 0); parts.torso.scale.z = .65;
    parts.hips = add(tube(.45, .52, .7), shorts, 0, 0, 0); parts.hips.scale.z = .65;
    parts.arms = [-1, 1].map(s => { const a = add(tube(.15, .11, 1.8), skin, s * .85, .8, 0); a.rotation.z = s * .12; return a; });
    [-1, 1].forEach(s => add(tube(.23, .13, 2.5), skin, s * .27, -1.55, 0));
    add(ball(.57), hair, 0, 2.48, -.09);
    parts.longHair = add(tube(.5, .6, 1), hair, 0, 2, -.32); parts.longHair.scale.z = .5;
    parts.eyes = [-1, 1].map(s => add(ball(.06), dark, s * .19, 2.4, .51));
    add(tube(.02, .02, .22), red, 0, 2.08, .53).rotation.z = Math.PI / 2;
    const m = group('moustache'); [-1, 1].forEach(s => { add(ball(.1), hair, s * .09, 2.17, .53, m).scale.set(1.3, .45, .4); });
    const a = group('acne'); [[-.3, 2.23], [-.22, 2.1], [.3, 2.27], [.23, 2.11], [.1, 2.68]].forEach(([x, y]) => add(ball(.035), red, x, y, Math.sqrt(Math.max(0, .31 - x * x - (y - 2.35) ** 2)), a));
    const d = group('sweat'); [[-.52, 2.6], [.54, 2.45], [.2, 2.85], [-.3, 1.5]].forEach(([x, y]) => { add(ball(.07), water, x, y, .5, d).userData.y = y; });
    const b = group('bones'); add(tube(.07, .07, 2.4), bone, 0, .9, -.05, b);
    [1.55, 1.3, 1.05].forEach(y => { const r = add(new THREE.TorusGeometry(.4, .025, 8, 32), bone, 0, y, 0, b); r.rotation.x = Math.PI / 2; r.scale.y = .6; });
    const spots = { pituitary: [[0, 2.35, .15, .08]], thyroid: [[0, 1.82, .18, .11]], heart: [[.14, 1.35, .18, .17]], liver: [[-.22, .92, .15, .24]], pancreas: [[.12, .7, .14, .14]], adrenal: [[-.28, .68, -.05, .08], [.28, .68, -.05, .08]], kidney: [[-.27, .43, -.08, .13], [.27, .43, -.08, .13]], muscle: [[-.87, 1.15, 0, .2], [.87, 1.15, 0, .2]], bone: [[-.27, -1.5, 0, .16], [.27, -1.5, 0, .16]], uterus: [[0, .05, .15, .14]], ovary: [[-.24, .12, .15, .08], [.24, .12, .15, .08]], testis: [[-.1, -.3, .25, .08], [.1, -.3, .25, .08]] };
    for (const [id, list] of Object.entries(spots)) {
      const own = mat(0x9db5b9), g = new THREE.Group(); body.add(g);
      list.forEach(([x, y, z, r]) => { const n = add(ball(r), own, x, y, z, g); if (id === 'bone') n.scale.y = 5; });
      organs[id] = { g, own };
    }
    parts.cup = new THREE.Group(); scene.add(parts.cup); parts.cup.position.set(1.8, -2.4, 0);
    add(tube(.4, .4, 1.6), new THREE.MeshLambertMaterial({ color: 0xbbddee, transparent: true, opacity: .3, depthWrite: false }), 0, 0, 0, parts.cup);
    parts.urine = add(tube(.34, .34, 1), mat(0xf5d547), 0, 0, 0, parts.cup);
    const el = renderer.domElement; let x = null;
    el.style.cssText = 'width:100%;max-width:30rem;margin:auto;display:block;touch-action:pan-y;cursor:grab;border-radius:8px';
    el.tabIndex = 0;
    el.addEventListener('pointerdown', e => { x = e.clientX; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (x !== null) { turn += (e.clientX - x) * .01; x = e.clientX; } });
    ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { x = null; }));
    el.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') turn -= .25; if (e.key === 'ArrowRight') turn += .25; });
  }
  function apply() {
    const { level, view, source, targets, hormone, signs, urine } = now, g = level / 100;
    const has = k => signs.includes(k), outer = view !== 'inside', male = hormone === 'testosterone', female = hormone === 'oestrogen';
    const opacity = { outside: 1, both: .38, inside: .18, xray: .12 }[view];
    [o.skin, o.shirt, o.shorts].forEach(m => { m.transparent = opacity < 1; m.opacity = opacity; m.depthWrite = opacity === 1; m.needsUpdate = true; });
    o.skin.color.set(has('pale') ? 0xeee0d6 : has('hot') ? 0xe8907a : has('cold') ? 0xb9c4dc : 0xd9a57b);
    const wide = male ? 1 + .35 * g : 1;
    parts.torso.scale.x = wide;
    parts.arms.forEach((a, i) => { a.position.x = (i ? 1 : -1) * (.85 * wide + (male ? .03 : 0)); });
    parts.hips.scale.x = female ? 1 + .55 * g : 1;
    parts.longHair.visible = female && outer; parts.longHair.scale.y = .4 + g;
    parts.moustache.visible = male && outer && g >= .35; parts.moustache.scale.setScalar(1);
    parts.acne.visible = outer && has('acne');
    parts.sweat.visible = outer && has('sweat');
    parts.bones.visible = view === 'xray';
    parts.eyes.forEach(e => e.scale.setScalar(has('wide') ? 1.8 : 1));
    body.scale.setScalar(hormone === 'gh' ? .85 + .25 * g : .98);
    for (const [id, { g: node, own }] of Object.entries(organs)) {
      const src = id === source, tgt = targets.includes(id);
      node.visible = view !== 'outside' && (src || tgt || !['uterus', 'ovary', 'testis'].includes(id));
      own.color.set(src ? 0xff9d1e : tgt ? 0xe2459e : 0x9db5b9);
      own.emissive.set(src ? 0x553000 : tgt ? 0x4a0f30 : 0);
    }
    parts.cup.visible = !!urine && outer;
    if (urine) {
      const h = 1.5 * urine[0] / 100;
      parts.urine.scale.y = h; parts.urine.position.y = -.8 + h / 2;
      parts.urine.material.color.setHSL(.13, .9, .85 - urine[1] / 200);
    }
    renderer.domElement.style.background = view === 'xray' ? '#04131c' : 'transparent';
  }
  function loop(ms) {
    const el = renderer.domElement;
    if (!el.isConnected) { frame = null; return; }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, s = ms / 1000;
    const w = el.parentNode.clientWidth, cw = Math.min(w, 480);
    if (cw && el.width !== Math.floor(cw * renderer.getPixelRatio())) renderer.setSize(cw, cw / .75, false);
    body.rotation.y = turn;
    body.position.x = !still && now.signs.includes('shake') ? Math.sin(s * 45) * .035 : 0;
    if (!still) {
      const fast = ['adrenaline', 'thyroxine'].includes(now.hormone) ? 2 + now.level / 12 : 5;
      organs.heart.g.children[0].scale.setScalar(1 + Math.max(0, Math.sin(s * fast)) * .25);
      parts.sweat.children.forEach((d, i) => { d.position.y = d.userData.y - ((s * .7 + i * .25) % 1) * .6; });
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  }
  /* Login page decoration: a turning adrenaline molecule */
  let mol, molScene, molCam, molecule;
  function initHero() {
    mol = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    mol.setPixelRatio(Math.min(devicePixelRatio, 2));
    molScene = new THREE.Scene();
    molCam = new THREE.PerspectiveCamera(35, 1.5, .1, 50); molCam.position.z = 11;
    const sun = new THREE.DirectionalLight(0xffffff, .7); sun.position.set(3, 4, 6);
    molScene.add(new THREE.HemisphereLight(0xffffff, 0x334455, .8), sun);
    molecule = new THREE.Group(); molScene.add(molecule);
    const C = 0x7b8794, O = 0xe0433b, N = 0x3b6fe0;
    const atoms = [[-2, .5], [-1, 1], [0, .5], [0, -.5], [-1, -1], [-2, -.5], [-3, 1, O], [-3, -1, O], [1, 1], [1, 2, O], [2, .5], [3, 1, N], [4, .5]]
      .map(([x, y, c = C], i) => ({ p: new THREE.Vector3((x - .5) * 1.05, y * 1.1, Math.sin(i * 2) * .2), c }));
    atoms.forEach(a => { const n = new THREE.Mesh(new THREE.SphereGeometry(a.c === C ? .33 : .4, 24, 18), new THREE.MeshPhongMaterial({ color: a.c, shininess: 80 })); n.position.copy(a.p); molecule.add(n); });
    const stick = new THREE.MeshPhongMaterial({ color: 0xb8c7cc });
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [5, 7], [2, 8], [8, 9], [8, 10], [10, 11], [11, 12]].forEach(([i, j]) => {
      const a = atoms[i].p, d = atoms[j].p.clone().sub(a);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, d.length(), 10), stick);
      n.position.copy(a).addScaledVector(d, .5);
      n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      molecule.add(n);
    });
    mol.domElement.style.cssText = 'width:100%;display:block';
    mol.domElement.setAttribute('role', 'img');
  }
  function spin(ms) {
    const el = mol.domElement;
    if (!el.isConnected) return;
    const w = el.parentNode.clientWidth;
    if (w && el.width !== Math.floor(w * mol.getPixelRatio())) mol.setSize(w, w / 1.5, false);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { molecule.rotation.y = Math.sin(ms / 1800) * .9; molecule.rotation.x = Math.sin(ms / 2600) * .25; }
    mol.render(molScene, molCam);
    requestAnimationFrame(spin);
  }
  return {
    hero(container, label) {
      try {
        if (!window.THREE) return false;
        if (!mol) { try { initHero(); } catch (e) { mol = null; throw e; } }
        mol.domElement.setAttribute('aria-label', label);
        if (container.firstChild !== mol.domElement) { container.replaceChildren(mol.domElement); requestAnimationFrame(spin); }
        return true;
      } catch (e) { console.error(e); return false; }
    },
    show(container, options) {
      try {
        if (!window.THREE) return false;
        if (!renderer) { try { init(); } catch (e) { renderer = null; throw e; } }
        now = options;
        if (container.firstChild !== renderer.domElement) container.replaceChildren(renderer.domElement);
        renderer.domElement.setAttribute('aria-label', options.label);
        apply();
        if (!frame) frame = requestAnimationFrame(loop);
        return true;
      } catch (e) { console.error(e); return false; }
    }
  };
})();
