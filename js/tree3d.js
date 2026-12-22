/* ============================================================================
   js/tree3d.js
   Three.js WebGL 3D Interactive Christmas Tree Engine + Automatic 2D Fallback
   - 8 Sculpted Foliage Tiers + Snow Tips + Glowing Top Star + Instanced LEDs
   - 3-Point Warm Hearth / Cool Window Atmospheric Lighting
   - Golden-Angle Fibonacci 3D Slot System (Zero Overlap Across Users)
   - Smooth Bézier Spawn Animation, Raycast Tap Detection, Own-Ornament Glow Ring
   ============================================================================ */

import { getOrnamentById, renderOrnamentSVG } from './ornaments.js';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~2.39996 rad (137.508 deg)

/**
 * Deterministic 3D position on the Christmas tree cone surface from slot_index.
 * Ensures every connected user sees identical non-overlapping placement.
 */
export function computeSlotPosition(slotIndex) {
  const idx = Math.max(0, Number(slotIndex) || 0);
  // Distribute nicely from upper-mid (t=0.14) down to lower tier (t=0.90)
  const band = (idx % 48) + 1;
  const ringOffset = Math.floor(idx / 48) * 0.618;
  const t = 0.14 + Math.sqrt(band / 49) * 0.76;
  const y = 2.65 - t * 4.45; // Tree spans roughly y = -1.9 to +2.85
  const coneRadius = 0.24 + t * 1.72;
  const theta = idx * GOLDEN_ANGLE + ringOffset;

  return {
    pos_x: Number((Math.cos(theta) * coneRadius).toFixed(4)),
    pos_y: Number(y.toFixed(4)),
    pos_z: Number((Math.sin(theta) * coneRadius).toFixed(4)),
    rot_y: Number((-theta + Math.PI / 2).toFixed(4))
  };
}

export class ChristmasTreeController {
  constructor(container, fallbackCanvas, options = {}) {
    this.container = container;
    this.fallbackCanvas = fallbackCanvas;
    this.onSelectDecoration = options.onSelectDecoration || (() => {});
    this.isMinePredicate = options.isMinePredicate || (() => false);

    this.mode = 'webgl'; // or 'fallback2d'
    this.decorations = new Map(); // id -> { data, group, spawnProgress, startPos, targetPos, isMine }
    this.perf = 'high';
    this.isIdleAutoRotate = true;
    this.lastInteractionTime = performance.now();

    // Pointer tracking to separate drag from tap
    this.pointerDownPos = { x: 0, y: 0 };
    this.hoveredId = null;
  }

  async init() {
    try {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      this.THREE = THREE;
      this.OrbitControls = OrbitControls;
      this.initWebGL();
    } catch (err) {
      console.warn('[Tree3D] WebGL/Three.js unavailable, activating 2D Canvas fallback:', err);
      this.mode = 'fallback2d';
      this.initFallback2D();
    }
  }

  /* --------------------------------------------------------------------------
     WEBGL THREE.JS IMPLEMENTATION
     -------------------------------------------------------------------------- */
  initWebGL() {
    const THREE = this.THREE;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();

    const fov = w < 640 ? 48 : 42;
    this.camera = new THREE.PerspectiveCamera(fov, w / h, 0.1, 60);
    this.defaultCamPos = new THREE.Vector3(0, 1.35, w < 640 ? 9.8 : 8.4);
    this.camera.position.copy(this.defaultCamPos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    // Controls: 360 drag rotate + zoom + smooth damping
    this.controls = new this.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.target.set(0, 0.55, 0);
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 13.5;
    this.controls.minPolarAngle = Math.PI * 0.22;
    this.controls.maxPolarAngle = Math.PI * 0.56;
    this.controls.addEventListener('start', () => {
      this.lastInteractionTime = performance.now();
      this.isIdleAutoRotate = false;
    });

    // 3-Point Atmospheric Lighting (Warm Hearth Right + Cool Window Left + Tree Core)
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.55);
    this.scene.add(ambient);

    this.hearthLight = new THREE.PointLight(0xff9e5e, 3.6, 18);
    this.hearthLight.position.set(5.2, 1.4, 3.2);
    this.scene.add(this.hearthLight);

    const coolRimLight = new THREE.DirectionalLight(0x7dd3fc, 1.55);
    coolRimLight.position.set(-5.5, 4.2, 2.5);
    this.scene.add(coolRimLight);

    const topStarLight = new THREE.PointLight(0xfde047, 2.8, 9);
    topStarLight.position.set(0, 3.25, 0.2);
    this.scene.add(topStarLight);
    this.topStarLight = topStarLight;

    const coreWarmLight = new THREE.PointLight(0xfbbf24, 1.3, 6.5);
    coreWarmLight.position.set(0, 0.4, 1.6);
    this.scene.add(coreWarmLight);

    // Master Tree Group
    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    this.buildChristmasTreeMesh();
    this.buildSpiralLights();
    this.buildTopStar();
    this.buildBaseGiftsAndTrack();
    this.buildMagicParticles();

    // Ornament container group
    this.ornamentsGroup = new THREE.Group();
    this.treeGroup.add(this.ornamentsGroup);

    // Raycaster for ornament tap & hover
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.bindWebGLEvents();
  }

  buildChristmasTreeMesh() {
    const THREE = this.THREE;

    // Trunk
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 1.2, 12);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452312, roughness: 0.9 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = -2.0;
    this.treeGroup.add(trunk);

    // 8 Sculpted Organic Pine Foliage Tiers with subtle scalloped edges
    const tierCount = 8;
    for (let i = 0; i < tierCount; i++) {
      const frac = i / (tierCount - 1); // 0 = bottom, 1 = top
      const radius = 2.02 - frac * 1.62;
      const height = 1.22 - frac * 0.32;
      const y = -1.42 + frac * 3.82;

      const geo = new THREE.ConeGeometry(radius, height, 18, 3, false);
      const pos = geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const vx = pos.getX(v);
        const vy = pos.getY(v);
        const vz = pos.getZ(v);
        const r = Math.hypot(vx, vz);
        if (r > 0.05 && vy < height * 0.35) {
          const angle = Math.atan2(vz, vx);
          const scallop = 1 + 0.11 * Math.sin(angle * (7 + (i % 3)) + i * 1.4);
          const droop = -0.09 * (r / radius);
          pos.setXYZ(v, vx * scallop, vy + droop, vz * scallop);
        }
      }
      geo.computeVertexNormals();

      const shade = new THREE.Color().setHSL(0.415, 0.62, 0.12 + frac * 0.07);
      const mat = new THREE.MeshStandardMaterial({
        color: shade,
        roughness: 0.78,
        metalness: 0.06,
        flatShading: true
      });
      const cone = new THREE.Mesh(geo, mat);
      cone.position.y = y;
      cone.rotation.y = i * 0.45;
      this.treeGroup.add(cone);

      // Subtle Frost / Snow Dust Ring along tier edge
      const snowGeo = new THREE.TorusGeometry(radius * 0.84, 0.032, 6, 24);
      const snowMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.14,
        roughness: 0.5
      });
      const snowRing = new THREE.Mesh(snowGeo, snowMat);
      snowRing.rotation.x = Math.PI / 2;
      snowRing.position.y = y - height * 0.42;
      this.treeGroup.add(snowRing);
    }
  }

  buildSpiralLights() {
    const THREE = this.THREE;
    const bulbCount = 150;
    const bulbGeo = new THREE.SphereGeometry(0.044, 8, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const inst = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);

    const palette = [
      new THREE.Color(0xfde047),
      new THREE.Color(0xfffbeb),
      new THREE.Color(0xf97316),
      new THREE.Color(0xf43f5e),
      new THREE.Color(0x7dd3fc)
    ];

    const dummy = new THREE.Object3D();
    this.ledData = [];

    for (let i = 0; i < bulbCount; i++) {
      const strand = i % 2;
      const t = (i / bulbCount);
      const y = 2.68 - t * 4.55;
      const r = 0.2 + t * 1.82;
      const angle = t * Math.PI * 11.5 + strand * Math.PI;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      inst.setColorAt(i, palette[i % palette.length]);

      this.ledData.push({ x, y, z, phase: Math.random() * Math.PI * 2, speed: 2.2 + Math.random() * 2.5 });
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    this.ledInstanced = inst;
    this.ledDummy = dummy;
    this.treeGroup.add(inst);
  }

  buildTopStar() {
    const THREE = this.THREE;
    const starShape = new THREE.Shape();
    const outerR = 0.36, innerR = 0.15;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 + Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2
    });
    extrudeGeo.center();

    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      metalness: 0.85,
      roughness: 0.18
    });
    this.topStar = new THREE.Mesh(extrudeGeo, starMat);
    this.topStar.position.set(0, 3.05, 0);
    this.treeGroup.add(this.topStar);

    // Soft Halo Sprite behind Star
    const glowTex = this.createRadialGlowTexture('#fde047', '#ffffff');
    const spriteMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85
    });
    this.starHalo = new THREE.Sprite(spriteMat);
    this.starHalo.scale.set(1.65, 1.65, 1);
    this.starHalo.position.set(0, 3.05, 0);
    this.treeGroup.add(this.starHalo);
  }

  buildBaseGiftsAndTrack() {
    const THREE = this.THREE;
    // Festive golden toy train rail ring around base
    const railGeo = new THREE.TorusGeometry(2.15, 0.025, 8, 64);
    const railMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 });
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = -2.52;
    this.treeGroup.add(rail);

    // Cozy Base Gift Boxes
    const gifts = [
      { x: -0.9, z: 1.15, w: 0.52, h: 0.44, c: 0xdc2626, r: 0xfde047, ry: 0.4 },
      { x: 0.82, z: 1.05, w: 0.48, h: 0.56, c: 0x059669, r: 0xfef08a, ry: -0.35 },
      { x: 0.1, z: 1.42, w: 0.42, h: 0.36, c: 0xf59e0b, r: 0xb91c1c, ry: 0.18 },
      { x: -1.15, z: -0.55, w: 0.55, h: 0.46, c: 0x2563eb, r: 0xe2e8f0, ry: 0.7 },
      { x: 1.18, z: -0.42, w: 0.46, h: 0.4, c: 0xbe185d, r: 0xfde047, ry: -0.6 }
    ];

    gifts.forEach((g) => {
      const grp = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(g.w, g.h, g.w),
        new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.45, metalness: 0.15 })
      );
      const ribMat = new THREE.MeshStandardMaterial({ color: g.r, roughness: 0.25, metalness: 0.65 });
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(g.w + 0.02, g.h + 0.02, 0.08), ribMat);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, g.h + 0.02, g.w + 0.02), ribMat);
      grp.add(box, rib1, rib2);
      grp.position.set(g.x, -2.52 + g.h / 2, g.z);
      grp.rotation.y = g.ry;
      this.treeGroup.add(grp);
    });
  }

  buildMagicParticles() {
    const THREE = this.THREE;
    const count = 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const pal = [new THREE.Color(0xfde047), new THREE.Color(0xbae6fd), new THREE.Color(0x6ee7b7), new THREE.Color(0xffffff)];

    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 2.4;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -2.4 + Math.random() * 5.8;
      positions[i * 3 + 2] = Math.sin(a) * r;
      const col = pal[i % pal.length];
      colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.11,
      map: this.createRadialGlowTexture('#ffffff', '#fde047'),
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.magicPoints = new THREE.Points(geo, mat);
    this.treeGroup.add(this.magicPoints);
  }

  createRadialGlowTexture(outerHex, innerHex) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.35, outerHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new this.THREE.CanvasTexture(c);
  }

  buildOrnament3DGroup(ornDef, isMine) {
    const THREE = this.THREE;
    const grp = new THREE.Group();
    const primary = new THREE.Color(ornDef.color);
    const accent = new THREE.Color(ornDef.accent);

    const shinyMat = new THREE.MeshStandardMaterial({
      color: primary,
      emissive: primary,
      emissiveIntensity: ornDef.tier === 'starlight' ? 0.55 : ornDef.tier === 'wonder' ? 0.35 : 0.18,
      metalness: ornDef.tier === 'sparkle' ? 0.35 : 0.72,
      roughness: ornDef.tier === 'sparkle' ? 0.38 : 0.16
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.25,
      metalness: 0.75,
      roughness: 0.2
    });

    let mesh;
    switch (ornDef.meshType) {
      case 'gift_box':
      case 'gift_bag': {
        mesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), shinyMat);
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.26), accentMat);
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.26), accentMat);
        grp.add(mesh, r1, r2);
        break;
      }
      case 'bell':
      case 'double_bell': {
        mesh = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.24, 14), shinyMat);
        const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), accentMat);
        clapper.position.y = -0.13;
        grp.add(mesh, clapper);
        break;
      }
      case 'crystal':
      case 'snowflake':
      case 'phoenix': {
        mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), shinyMat);
        mesh.scale.set(0.85, 1.35, 0.85);
        grp.add(mesh);
        break;
      }
      case 'star':
      case 'star_lamp':
      case 'lantern': {
        mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), shinyMat);
        grp.add(mesh);
        break;
      }
      case 'snowman': {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), shinyMat);
        body.position.y = -0.06;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), shinyMat);
        head.position.y = 0.09;
        const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 16), accentMat);
        scarf.rotation.x = Math.PI / 2; scarf.position.y = 0.02;
        grp.add(body, head, scarf);
        break;
      }
      case 'wreath': {
        mesh = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 10, 20), shinyMat);
        const bow = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), accentMat);
        bow.position.y = 0.13;
        grp.add(mesh, bow);
        break;
      }
      default: {
        mesh = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), shinyMat);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 10), accentMat);
        cap.position.y = 0.16;
        grp.add(mesh, cap);
        break;
      }
    }

    // Starlight Gala subtle orbiting ring
    if (ornDef.tier === 'starlight') {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.014, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = Math.PI / 2.6;
      ring.userData.isSpinRing = true;
      grp.add(ring);
    }

    // Own-Ornament Champagne Highlight Halo (Helps user spot their own wishes easily)
    if (isMine) {
      const ownHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.createRadialGlowTexture('#fde047', '#ffffff'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.72
      }));
      ownHalo.scale.set(0.72, 0.72, 1);
      grp.add(ownHalo);
    }

    return grp;
  }

  /* --------------------------------------------------------------------------
     PUBLIC DECORATION SYNC API (Shared between WebGL & 2D Fallback)
     -------------------------------------------------------------------------- */
  setDecorations(list) {
    // Clear existing
    if (this.mode === 'webgl' && this.ornamentsGroup) {
      while (this.ornamentsGroup.children.length > 0) {
        this.ornamentsGroup.remove(this.ornamentsGroup.children[0]);
      }
    }
    this.decorations.clear();
    list.forEach((dec) => this.addDecoration(dec, false));
  }

  addDecoration(dec, animateSpawn = true) {
    if (this.decorations.has(dec.id)) return;
    const ornDef = getOrnamentById(dec.ornament_id);
    const isMine = this.isMinePredicate(dec);
    const coords = (typeof dec.pos_x === 'number' && typeof dec.pos_y === 'number')
      ? dec
      : computeSlotPosition(dec.slot_index ?? this.decorations.size);

    if (this.mode === 'webgl' && this.THREE) {
      const grp = this.buildOrnament3DGroup(ornDef, isMine);
      const targetPos = new this.THREE.Vector3(coords.pos_x, coords.pos_y, coords.pos_z);
      const startPos = animateSpawn
        ? new this.THREE.Vector3(coords.pos_x * 2.1, coords.pos_y + 2.4, coords.pos_z * 2.1)
        : targetPos.clone();

      grp.position.copy(startPos);
      grp.rotation.y = coords.rot_y || 0;
      grp.scale.setScalar(animateSpawn ? 0.01 : 1);
      grp.userData.decorationId = dec.id;
      grp.traverse((child) => { child.userData.decorationId = dec.id; });

      this.ornamentsGroup.add(grp);
      this.decorations.set(dec.id, {
        data: { ...dec, ...coords },
        group: grp,
        ornDef,
        isMine,
        spawnProgress: animateSpawn ? 0 : 1,
        startPos,
        targetPos,
        pulse: animateSpawn ? 1 : 0,
        swayPhase: Math.random() * Math.PI * 2
      });
    } else {
      // 2D Fallback storage
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderOrnamentSVG(ornDef));
      this.decorations.set(dec.id, {
        data: { ...dec, ...coords },
        ornDef,
        isMine,
        img,
        spawnProgress: animateSpawn ? 0 : 1,
        screenX: 0,
        screenY: 0,
        screenR: 22
      });
    }
  }

  removeDecoration(id) {
    const entry = this.decorations.get(id);
    if (!entry) return;
    if (this.mode === 'webgl' && entry.group) {
      this.ornamentsGroup.remove(entry.group);
    }
    this.decorations.delete(id);
  }

  pulseDecoration(id) {
    const entry = this.decorations.get(id);
    if (entry) entry.pulse = 1;
  }

  focusDecoration(id) {
    const entry = this.decorations.get(id);
    if (!entry) return;
    entry.pulse = 1;
    if (this.mode === 'webgl' && this.camera && this.controls) {
      const p = entry.targetPos;
      const angle = Math.atan2(p.x, p.z);
      const dist = 5.4;
      this.camera.position.set(Math.sin(angle) * dist, Math.max(0.2, p.y + 0.6), Math.cos(angle) * dist);
      this.controls.target.set(0, p.y, 0);
      this.controls.update();
      this.lastInteractionTime = performance.now();
      this.isIdleAutoRotate = false;
    }
  }

  resetCamera() {
    if (this.mode === 'webgl' && this.camera && this.controls) {
      this.camera.position.copy(this.defaultCamPos);
      this.controls.target.set(0, 0.55, 0);
      this.controls.update();
    }
  }

  setPerformance(level) {
    this.perf = level;
    if (this.mode === 'webgl' && this.renderer) {
      const pr = level === 'high' ? Math.min(window.devicePixelRatio || 1, 2)
        : level === 'balanced' ? Math.min(window.devicePixelRatio || 1, 1.4) : 1;
      this.renderer.setPixelRatio(pr);
      if (this.magicPoints) this.magicPoints.visible = level !== 'lite';
    }
  }

  bindWebGLEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointermove', (e) => {
      const hitId = this.pickDecorationAt(e.clientX, e.clientY);
      this.hoveredId = hitId;
      dom.style.cursor = hitId ? 'pointer' : 'grab';
    });

    dom.addEventListener('pointerup', (e) => {
      const moveDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moveDist > 9) return; // User was dragging to rotate
      const hitId = this.pickDecorationAt(e.clientX, e.clientY);
      if (hitId) {
        const entry = this.decorations.get(hitId);
        if (entry) {
          this.pulseDecoration(hitId);
          this.onSelectDecoration(entry.data, { x: e.clientX, y: e.clientY });
        }
      }
    });

    window.addEventListener('resize', () => this.resize());
  }

  pickDecorationAt(clientX, clientY) {
    if (!this.raycaster || !this.ornamentsGroup) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.ornamentsGroup.children, true);
    for (const h of hits) {
      if (h.object.userData && h.object.userData.decorationId) {
        return h.object.userData.decorationId;
      }
    }
    return null;
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (this.mode === 'webgl' && this.renderer && this.camera) {
      this.camera.fov = w < 640 ? 48 : 42;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    } else if (this.mode === 'fallback2d') {
      this.fallbackCanvas.width = w;
      this.fallbackCanvas.height = h;
    }
  }

  easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  step(time) {
    if (this.mode === 'fallback2d') {
      this.stepFallback2D(time);
      return;
    }
    if (!this.renderer || !this.scene) return;

    // Gentle auto-rotate after 5s idle
    if (!this.isIdleAutoRotate && performance.now() - this.lastInteractionTime > 5000) {
      this.isIdleAutoRotate = true;
    }
    if (this.isIdleAutoRotate && this.treeGroup) {
      this.treeGroup.rotation.y += 0.0022;
    }

    // Flickering fireplace light & pulsing top star
    if (this.hearthLight) {
      this.hearthLight.intensity = 3.3 + Math.sin(time * 0.008) * 0.38 + Math.cos(time * 0.017) * 0.18;
    }
    if (this.topStar) {
      this.topStar.rotation.y = time * 0.0008;
      const p = 1 + Math.sin(time * 0.004) * 0.08;
      this.topStar.scale.setScalar(p);
      this.starHalo.scale.set(1.65 * p, 1.65 * p, 1);
      this.topStarLight.intensity = 2.5 + Math.sin(time * 0.004) * 0.5;
    }

    // Twinkling spiral LEDs
    if (this.ledInstanced && this.ledData) {
      const tSec = time * 0.001;
      for (let i = 0; i < this.ledData.length; i++) {
        const d = this.ledData[i];
        const s = 0.72 + 0.42 * Math.sin(tSec * d.speed + d.phase);
        this.ledDummy.position.set(d.x, d.y, d.z);
        this.ledDummy.scale.setScalar(s);
        this.ledDummy.updateMatrix();
        this.ledInstanced.setMatrixAt(i, this.ledDummy.matrix);
      }
      this.ledInstanced.instanceMatrix.needsUpdate = true;
    }

    // Rising magic particles
    if (this.magicPoints && this.magicPoints.visible) {
      this.magicPoints.rotation.y = time * 0.00018;
      const pos = this.magicPoints.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + 0.0038;
        if (y > 3.4) y = -2.4;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }

    // Animate ornaments (spawn arc, gentle sway, hover/tap pulse)
    this.decorations.forEach((entry, id) => {
      const grp = entry.group;
      if (!grp) return;

      if (entry.spawnProgress < 1) {
        entry.spawnProgress = Math.min(1, entry.spawnProgress + 0.025);
        const eased = this.easeOutBack(entry.spawnProgress);
        grp.position.lerpVectors(entry.startPos, entry.targetPos, Math.min(1, entry.spawnProgress * 1.1));
        grp.scale.setScalar(Math.max(0.01, eased));
      } else {
        const hoverScale = this.hoveredId === id ? 1.22 : 1.0;
        const pulseScale = entry.pulse > 0 ? 1 + Math.sin(entry.pulse * Math.PI) * 0.35 : 1;
        if (entry.pulse > 0) entry.pulse = Math.max(0, entry.pulse - 0.035);
        grp.scale.setScalar(hoverScale * pulseScale);
      }

      grp.rotation.z = Math.sin(time * 0.002 + entry.swayPhase) * 0.08;
      grp.children.forEach((ch) => {
        if (ch.userData.isSpinRing) ch.rotation.z = time * 0.0025;
      });
    });

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  /* --------------------------------------------------------------------------
     2D CANVAS FALLBACK (For devices without WebGL support)
     -------------------------------------------------------------------------- */
  initFallback2D() {
    this.fallbackCanvas.classList.remove('hidden');
    this.fbCtx = this.fallbackCanvas.getContext('2d');
    this.fbRot = 0;
    this.fbDragging = false;
    this.fbLastX = 0;
    this.resize();

    this.fallbackCanvas.addEventListener('pointerdown', (e) => {
      this.fbDragging = true;
      this.fbLastX = e.clientX;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.fbDragging) return;
      this.fbRot += (e.clientX - this.fbLastX) * 0.008;
      this.fbLastX = e.clientX;
    });
    window.addEventListener('pointerup', (e) => {
      if (!this.fbDragging) return;
      this.fbDragging = false;
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 9) return;
      for (const [, entry] of this.decorations) {
        if (Math.hypot(e.clientX - entry.screenX, e.clientY - entry.screenY) <= entry.screenR) {
          this.onSelectDecoration(entry.data, { x: e.clientX, y: e.clientY });
          break;
        }
      }
    });
  }

  stepFallback2D(time) {
    const ctx = this.fbCtx;
    const w = this.fallbackCanvas.width, h = this.fallbackCanvas.height;
    ctx.clearRect(0, 0, w, h);
    if (!this.fbDragging) this.fbRot += 0.004;

    const cx = w * 0.5;
    const baseY = h * 0.74;
    const treeH = Math.min(h * 0.52, 420);
    const maxW = Math.min(w * 0.34, 190);

    // Sculpted 2D Pine Tiers
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      const tierY = baseY - f * treeH * 0.85;
      const tierW = maxW * (1 - f * 0.65);
      const tierH = treeH * 0.34;
      const grad = ctx.createLinearGradient(cx, tierY - tierH, cx, tierY);
      grad.addColorStop(0, '#14532d');
      grad.addColorStop(1, '#072a1d');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, tierY - tierH);
      ctx.lineTo(cx - tierW, tierY);
      ctx.lineTo(cx + tierW, tierY);
      ctx.closePath();
      ctx.fill();
    }

    // Top Star
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(cx, baseY - treeH * 1.06, 14, 0, Math.PI * 2); ctx.fill();

    // Project ornaments in pseudo-3D sorted back-to-front
    const items = [];
    this.decorations.forEach((entry) => {
      const c = entry.data;
      const rx = c.pos_x * Math.cos(this.fbRot) - c.pos_z * Math.sin(this.fbRot);
      const rz = c.pos_x * Math.sin(this.fbRot) + c.pos_z * Math.cos(this.fbRot);
      const scale = 1 + rz * 0.14;
      entry.screenX = cx + rx * (maxW / 1.9);
      entry.screenY = baseY - ((c.pos_y + 2.1) / 4.9) * treeH;
      entry.screenR = 18 * Math.max(0.75, scale);
      items.push({ entry, rz });
    });

    items.sort((a, b) => a.rz - b.rz).forEach(({ entry }) => {
      if (entry.isMine) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(entry.screenX, entry.screenY, entry.screenR + 3, 0, Math.PI * 2); ctx.stroke();
      }
      if (entry.img && entry.img.complete) {
        const s = entry.screenR * 2;
        ctx.drawImage(entry.img, entry.screenX - s / 2, entry.screenY - s / 2, s, s);
      }
    });
  }
}
