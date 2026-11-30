import * as T from "three";
import { buildBike } from "./bike3d";
import { bikeDiagram } from "./diagram";
export function createEngineering(
  host: HTMLElement,
  onPick: (id: string) => void,
) {
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
  } catch {
    host.innerHTML = bikeDiagram();
    host.dataset.renderer = "svg-fallback";
    return {
      update: (_p: number) => {},
      select: (_id: string) => {},
      dispose: () => {},
    };
  }
  host.dataset.renderer = "webgl";
  host.append(renderer.domElement);
  renderer.domElement.setAttribute(
    "aria-label",
    "Modello tecnico tridimensionale illustrativo della bicicletta",
  );
  renderer.domElement.setAttribute("role", "img");
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, innerWidth < 700 ? 1.2 : 1.6),
  );
  renderer.setClearColor(0x101113, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.55;
  renderer.shadowMap.enabled = innerWidth > 700;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 60);
  const hemi = new T.HemisphereLight(0xf4f4f4, 0x222a2b, 2);
  scene.add(hemi);
  const key = new T.DirectionalLight(0xffffff, 4.2);
  key.position.set(2, 5, 4);
  key.castShadow = innerWidth > 700;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.normalBias = 0.035;
  scene.add(key);
  const rim = new T.DirectionalLight(0xdfff9f, 2.4);
  rim.position.set(-3, 2, -3);
  scene.add(rim);
  const fill = new T.DirectionalLight(0xa5bacb, 1.2);
  fill.position.set(-4, 1, 4);
  scene.add(fill);
  const rig = buildBike();
  scene.add(rig.root);
  const ground = new T.Mesh(
    new T.PlaneGeometry(20, 20),
    new T.ShadowMaterial({ color: 0x000000, opacity: 0.22 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.68;
  ground.receiveShadow = true;
  scene.add(ground);
  const base = Object.fromEntries(
    Object.entries(rig.parts).map(([id, g]) => [id, g.position.clone()]),
  );
  const offset: Record<string, T.Vector3> = {
    frame: new T.Vector3(),
    fork: new T.Vector3(0.5, 0.35, 0.25),
    cockpit: new T.Vector3(0.25, 0.72, 0),
    saddle: new T.Vector3(-0.2, 0.65, 0),
    front: new T.Vector3(0.85, -0.12, 0),
    rear: new T.Vector3(-0.85, -0.12, 0),
    drive: new T.Vector3(0, -0.42, 0.5),
    brakes: new T.Vector3(0.12, 0.1, 0.65),
  };
  const box = new T.BoxHelper(rig.parts.frame, 0xc4ff00);
  box.visible = false;
  (box.material as T.LineBasicMaterial).transparent = true;
  (box.material as T.LineBasicMaterial).opacity = 0.5;
  scene.add(box);
  let selected = "",
    progress = 0;
  const clamp = (p: number) => Math.max(0, Math.min(1, p)),
    smooth = (p: number) => {
      const t = clamp(p);
      return t * t * (3 - 2 * t);
    };
  function update(p: number) {
    progress = p;
    const e =
        p < 0.16
          ? 0
          : p < 0.34
            ? smooth((p - 0.16) / 0.18)
            : p < 0.66
              ? 1
              : 1 - smooth((p - 0.66) / 0.18),
      zoom = Math.sin(clamp((p - 0.32) / 0.2) * Math.PI),
      final = clamp((p - 0.84) / 0.16);
    Object.entries(rig.parts).forEach(([id, g]) => {
      g.position.copy(base[id]).addScaledVector(offset[id], e);
    });
    rig.wheels.forEach((w) => {
      w.rotation.z = final * 6 * Math.PI;
      const tire = w.userData.tire as T.Group;
      tire.position.z = e * 0.2;
    });
    rig.root.rotation.y = -0.15 + Math.sin(p * Math.PI * 2) * 0.18;
    rig.moveChain(p * 1.5);
    const aspect = camera.aspect,
      fit = Math.max(1, 1.65 / aspect),
      far = 4.2 + e * 1.2;
    camera.position.set(
      1.6 * (1 - zoom) - 0.45 * zoom,
      1.35 * (1 - zoom) + 0.12 * zoom,
      (far * (1 - zoom) + 2.8 * zoom) * fit,
    );
    camera.lookAt(
      -0.05 * (1 - zoom) - 0.58 * zoom,
      0.3 * (1 - zoom) - 0.58 * zoom,
      0.1 + e * 0.1,
    );
    if (selected) {
      box.setFromObject(rig.parts[selected]);
      box.visible = true;
    }
    renderer.render(scene, camera);
    host.dataset.progress = p.toFixed(3);
  }
  function resize() {
    const rect = host.getBoundingClientRect();
    renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
    camera.aspect = rect.width / Math.max(1, rect.height);
    camera.updateProjectionMatrix();
    update(progress);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  const raycaster = new T.Raycaster(),
    pointer = new T.Vector2();
  host.addEventListener("click", (e) => {
    const r = host.getBoundingClientRect();
    pointer.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      (-(e.clientY - r.top) / r.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(rig.root.children, true)[0];
    if (!hit) return;
    let obj: T.Object3D | null = hit.object;
    while (obj && !obj.userData.part) obj = obj.parent;
    if (obj?.userData.part) {
      selected = obj.userData.part;
      onPick(selected);
      update(progress);
    }
  });
  resize();
  return {
    update,
    select: (id: string) => {
      if (rig.parts[id]) {
        selected = id;
        update(progress);
      }
    },
    dispose: () => {
      resizeObserver.disconnect();
      renderer.dispose();
      rig.root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          if (o.material instanceof T.Material) o.material.dispose();
        }
      });
    },
  };
}
