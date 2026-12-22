import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  "use strict";

  const canvas = document.getElementById("rider3D");
  const intro = document.getElementById("motionIntro");

  if (!canvas || !intro) return;

  const scene = new THREE.Scene();

  const camera = new THREE.OrthographicCamera(
    -5, 5, 3, -3, 0.1, 100
  );

  camera.position.set(0, 3, 12);
  camera.lookAt(0, 1, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x183b22, 2));

  const sunlight = new THREE.DirectionalLight(0xffffff, 3);
  sunlight.position.set(-3, 8, 7);
  sunlight.castShadow = true;
  scene.add(sunlight);

  const green = new THREE.MeshStandardMaterial({
    color: 0x16883b,
    roughness: 0.38,
    metalness: 0.15
  });

  const darkGreen = new THREE.MeshStandardMaterial({
    color: 0x075b29,
    roughness: 0.4
  });

  const orange = new THREE.MeshStandardMaterial({
    color: 0xe47d4a,
    roughness: 0.35
  });

  const black = new THREE.MeshStandardMaterial({
    color: 0x171d1a,
    roughness: 0.65
  });

  const metal = new THREE.MeshStandardMaterial({
    color: 0xb8c8c0,
    metalness: 0.85,
    roughness: 0.2
  });

  const skin = new THREE.MeshStandardMaterial({
    color: 0x925b3d,
    roughness: 0.8
  });

  const helmetMaterial = new THREE.MeshStandardMaterial({
    color: 0xffa044,
    metalness: 0.25,
    roughness: 0.25
  });

  const rider = new THREE.Group();
  scene.add(rider);

  function sphere(parent, x, y, z, sx, sy, sz, material) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 24),
      material
    );

    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function box(parent, x, y, z, sx, sy, sz, material) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function rod(parent, a, b, radius, material) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const direction = new THREE.Vector3().subVectors(end, start);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radius, radius, direction.length(), 12
      ),
      material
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

  // Motorcycle body.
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

    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.31, 0.025, 8, 32),
      metal
    );

    wheel.add(inner);

    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5;

      rod(
        wheel,
        [0, 0, 0.02],
        [
          Math.cos(angle) * 0.32,
          Math.sin(angle) * 0.32,
          0.02
        ],
        0.012,
        metal
      );
    }

    return wheel;
  }

  makeWheel(-1.12);
  makeWheel(1.12);

  // Motorcycle frame.
  rod(motorcycle, [-1.12, .55, 0], [-.35, 1.15, 0], .075, orange);
  rod(motorcycle, [-.35, 1.15, 0], [1.12, .55, 0], .075, green);
  rod(motorcycle, [-1.12, .55, 0], [.15, .55, 0], .07, metal);
  rod(motorcycle, [.15, .55, 0], [-.35, 1.15, 0], .07, orange);
  rod(motorcycle, [.15, .55, 0], [1.12, .55, 0], .07, metal);

  // Seat and fuel tank.
  box(motorcycle, -.25, 1.22, 0, 1.05, .18, .48, black);

  const tank = sphere(
    motorcycle, .22, 1.36, 0, .55, .32, .34, green
  );

  // Headlight and handlebars.
  sphere(motorcycle, 1.1, 1.05, 0, .23, .23, .23, orange);
  sphere(motorcycle, 1.1, 1.05, .18, .12, .12, .08, helmetMaterial);

  rod(motorcycle, [1.0, 1.0, 0], [1.38, 1.42, 0], .055, metal);
  rod(motorcycle, [1.38, 1.42, 0], [1.65, 1.42, 0], .045, black);

  // Rear delivery box.
  const deliveryBox = box(
    motorcycle, -1.0, 1.65, 0, .9, .8, .75, orange
  );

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

  const labelTexture = new THREE.CanvasTexture(labelCanvas);

  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(.72, .36),
    new THREE.MeshBasicMaterial({ map: labelTexture })
  );

  label.position.set(-1, 1.65, .39);
  motorcycle.add(label);

  // Rider's body.
  const body = new THREE.Group();
  rider.add(body);

  sphere(body, -.2, 2.0, 0, .43, .58, .34, green);

  // Rider's head and helmet.
  sphere(body, -.25, 2.82, 0, .32, .37, .31, skin);

  sphere(
    body, -.25, 2.99, 0,
    .37, .25, .35, helmetMaterial
  );

  // Helmet visor.
  box(body, -.25, 2.84, .29, .42, .09, .08, black);

  // Arms reaching the handlebars.
  rod(body, [-.48, 2.25, .1], [.25, 1.85, .1], .13, green);
  rod(body, [.25, 1.85, .1], [1.35, 1.48, .1], .11, skin);

  rod(body, [.05, 2.3, -.1], [.6, 1.9, -.1], .12, green);
  rod(body, [.6, 1.9, -.1], [1.48, 1.45, -.1], .1, skin);

  // Legs.
  rod(body, [-.25, 1.65, .1], [-.65, .95, .1], .16, black);
  rod(body, [-.65, .95, .1], [.05, .85, .1], .12, black);

  rod(body, [.05, 1.65, -.1], [.4, 1.0, -.1], .16, black);
  rod(body, [.4, 1.0, -.1], [.85, .85, -.1], .12, black);

  // Ground shadow.
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.0, 48),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.2
    })
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  shadow.scale.set(1.5, .35, 1);
  scene.add(shadow);

  let startTime = performance.now();
  let lastWelcome = intro.classList.contains("welcome-mode");

  function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || 300;
    const aspect = width / height;

    const viewHeight = Math.max(5.6, 4.8 / aspect);

    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  window.addEventListener("resize", resize);
  resize();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function animate(now) {
    requestAnimationFrame(animate);

    if (intro.classList.contains("finished")) return;

    const welcome = intro.classList.contains("welcome-mode");

    if (welcome !== lastWelcome) {
      lastWelcome = welcome;
      startTime = now;
    }

    const elapsed = (now - startTime) / 1000;

    const duration = welcome ? 1.8 : 3.8;
    const progress = Math.min(elapsed / duration, 1);

    const ease = 1 - Math.pow(1 - progress, 3);

    const viewWidth = camera.right - camera.left;

    const startX = -viewWidth / 2 - 3;
    const endX = welcome ? .2 : 0;

    rider.position.x = THREE.MathUtils.lerp(
      startX, endX, ease
    );

    const hop = progress > .55 && progress < .88
      ? Math.sin((progress - .55) / .33 * Math.PI) * .55
      : 0;

    rider.position.y = reducedMotion.matches ? 0 : hop;

    rider.rotation.z = progress < .5
      ? 0
      : Math.sin(progress * Math.PI) * -.09;

    body.position.y = reducedMotion.matches
      ? 0
      : Math.sin(now * .006) * .025;

    wheelGroups.forEach(wheel => {
      wheel.rotation.z -= reducedMotion.matches ? 0 : .12;
    });

    shadow.position.x = rider.position.x;
    shadow.material.opacity = .2 - hop * .15;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
