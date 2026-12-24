import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  "use strict";

  const canvas = document.getElementById("rider3D");
  const intro = document.getElementById("motionIntro");

  if (!canvas || !intro) return;

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(-5, 5, 3, -3, 0.1, 100);
  camera.position.set(0, 3, 12);
  camera.lookAt(0, 1, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x183b22, 2));

  const sunlight = new THREE.DirectionalLight(0xffffff, 3);
  sunlight.position.set(-3, 8, 7);
  sunlight.castShadow = true;
  scene.add(sunlight);

  const material = (color, roughness = 0.4, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const green = material(0x16883b, 0.38, 0.15);
  const orange = material(0xe47d4a, 0.35);
  const black = material(0x171d1a, 0.65);
  const metal = material(0xb8c8c0, 0.2, 0.85);
  const skin = material(0x925b3d, 0.8);
  const helmetMaterial = material(0xffa044, 0.25, 0.25);

  const rider = new THREE.Group();
  scene.add(rider);

  function sphere(parent, x, y, z, sx, sy, sz, mat) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 24),
      mat
    );

    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function box(parent, x, y, z, sx, sy, sz, mat) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      mat
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function rod(parent, a, b, radius, mat) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius,
        radius,
        direction.length(),
        12
      ),
      mat
    );

    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // MOTORCYCLE
  const motorcycle = new THREE.Group();
  rider.add(motorcycle);

  const wheelGroups = [];

  function makeWheel(x) {
    const wheel = new THREE.Group();
    wheel.position.set(x, 0.55, 0);
    motorcycle.add(wheel);
    wheelGroups.push(wheel);

    const tyre = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.105, 16, 48),
      black
    );

    tyre.castShadow = true;
    wheel.add(tyre);

    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.24, 24),
      metal
    );

    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);

    wheel.add(new THREE.Mesh(
      new THREE.TorusGeometry(0.31, 0.025, 8, 32),
      metal
    ));

    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5;

      rod(wheel, [0, 0, 0.02], [
        Math.cos(angle) * 0.32,
        Math.sin(angle) * 0.32,
        0.02
      ], 0.012, metal);
    }
  }

  makeWheel(-1.12);
  makeWheel(1.12);

  // MOTORCYCLE FRAME
  rod(motorcycle, [-1.12, 0.55, 0], [-0.35, 1.15, 0], 0.075, orange);
  rod(motorcycle, [-0.35, 1.15, 0], [1.12, 0.55, 0], 0.075, green);
  rod(motorcycle, [-1.12, 0.55, 0], [0.15, 0.55, 0], 0.07, metal);
  rod(motorcycle, [0.15, 0.55, 0], [-0.35, 1.15, 0], 0.07, orange);
  rod(motorcycle, [0.15, 0.55, 0], [1.12, 0.55, 0], 0.07, metal);

  box(motorcycle, -0.25, 1.22, 0, 1.05, 0.18, 0.48, black);

  sphere(motorcycle, 0.22, 1.36, 0, 0.55, 0.32, 0.34, green);
  sphere(motorcycle, 1.1, 1.05, 0, 0.23, 0.23, 0.23, orange);
  sphere(motorcycle, 1.1, 1.05, 0.18, 0.12, 0.12, 0.08, helmetMaterial);

  rod(motorcycle, [1.0, 1.0, 0], [1.38, 1.42, 0], 0.055, metal);
  rod(motorcycle, [1.38, 1.42, 0], [1.65, 1.42, 0], 0.045, black);

  // FAMILY FEAST DELIVERY BOX
  box(motorcycle, -1.0, 1.65, 0, 0.9, 0.8, 0.75, orange);

  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 256;

  const ctx = labelCanvas.getContext("2d");
  ctx.fillStyle = "#fff8e9";
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = "#08652b";
  ctx.font = "bold 62px Arial";
  ctx.textAlign = "center";
  ctx.fillText("FAMILY", 256, 105);
  ctx.fillText("FEAST", 256, 180);

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.36),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(labelCanvas)
    })
  );

  label.position.set(-1, 1.65, 0.39);
  motorcycle.add(label);

  // RIDER BODY
  const body = new THREE.Group();
  rider.add(body);

  sphere(body, -0.2, 2.0, 0, 0.43, 0.58, 0.34, green);
  sphere(body, -0.25, 2.82, 0, 0.32, 0.37, 0.31, skin);

  sphere(
    body, -0.25, 2.99, 0,
    0.37, 0.25, 0.35, helmetMaterial
  );

  box(body, -0.25, 2.84, 0.29, 0.42, 0.09, 0.08, black);

  // RIDER ARMS
  rod(body, [-0.48, 2.25, 0.1], [0.25, 1.85, 0.1], 0.13, green);
  rod(body, [0.25, 1.85, 0.1], [1.35, 1.48, 0.1], 0.11, skin);

  rod(body, [0.05, 2.3, -0.1], [0.6, 1.9, -0.1], 0.12, green);
  rod(body, [0.6, 1.9, -0.1], [1.48, 1.45, -0.1], 0.1, skin);

  // RIDER LEGS
  rod(body, [-0.25, 1.65, 0.1], [-0.65, 0.95, 0.1], 0.16, black);
  rod(body, [-0.65, 0.95, 0.1], [0.05, 0.85, 0.1], 0.12, black);

  rod(body, [0.05, 1.65, -0.1], [0.4, 1.0, -0.1], 0.16, black);
  rod(body, [0.4, 1.0, -0.1], [0.85, 0.85, -0.1], 0.12, black);

  // GROUND SHADOW
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2, 48),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.2
    })
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  shadow.scale.set(1.5, 0.35, 1);
  scene.add(shadow);

  // ANIMATION
  let startTime = performance.now();
  let previousTime = startTime;
  let lastWelcome = intro.classList.contains("welcome-mode");
  let wheelAngle = 0;

  function resize() {
    const width = Math.max(1, canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, canvas.clientHeight || 300);
    const aspect = width / height;

    const viewHeight = Math.max(5.6, 4.8 / aspect);

    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  window.addEventListener("resize", resize, { passive: true });

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(canvas);
  }

  resize();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function animate(now) {
    requestAnimationFrame(animate);

    if (intro.classList.contains("finished")) return;

    const delta = Math.min((now - previousTime) / 1000, 0.05);
    previousTime = now;

    const welcome = intro.classList.contains("welcome-mode");

    if (welcome !== lastWelcome) {
      lastWelcome = welcome;
      startTime = now;
    }

    const elapsed = (now - startTime) / 1000;
    const viewWidth = camera.right - camera.left;

    const duration = welcome ? 1.55 : 3.25;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    const startX = -viewWidth / 2 - 2.8;
    const restingX = welcome ? 0.15 : 0.05;

    rider.position.x = THREE.MathUtils.lerp(
      startX,
      restingX,
      eased
    );

    const rolling = progress < 1;

    const rideSpeed = reducedMotion.matches
      ? 0
      : rolling ? 8.5 : 1.4;

    wheelAngle -= rideSpeed * delta;

    wheelGroups.forEach(wheel => {
      wheel.rotation.z = wheelAngle;
    });

    const bounce = reducedMotion.matches
      ? 0
      : rolling
        ? Math.abs(Math.sin(elapsed * 8)) * 0.075
        : Math.sin(now * 0.003) * 0.025;

    rider.position.y = bounce;

    rider.rotation.z = reducedMotion.matches
      ? 0
      : rolling
        ? Math.sin(elapsed * 5) * 0.025
        : Math.sin(now * 0.0018) * 0.012;

    body.position.y = reducedMotion.matches
      ? 0
      : Math.sin(now * 0.006) * 0.025;

    motorcycle.position.y = reducedMotion.matches
      ? 0
      : Math.sin(now * 0.012) * 0.018;

    shadow.position.x = rider.position.x;
    shadow.material.opacity = 0.2 - bounce * 0.45;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
