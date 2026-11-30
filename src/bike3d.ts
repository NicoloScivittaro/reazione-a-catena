import * as T from "three";
export type BikeRig = {
  root: T.Group;
  parts: Record<string, T.Group>;
  wheels: T.Group[];
  crank: T.Group;
  gear: T.Group;
  chain: T.InstancedMesh;
  moveChain: (distance: number) => void;
};
export function buildBike(): BikeRig {
  const root = new T.Group(),
    parts: Record<string, T.Group> = {};
  const carbon = new T.MeshStandardMaterial({
      color: 0x343a40,
      roughness: 0.34,
      metalness: 0.64,
    }),
    metal = new T.MeshStandardMaterial({
      color: 0xa7adb2,
      roughness: 0.3,
      metalness: 0.9,
    }),
    black = new T.MeshStandardMaterial({
      color: 0x111315,
      roughness: 0.8,
      metalness: 0.12,
    }),
    lime = new T.MeshStandardMaterial({
      color: 0xc4ff00,
      roughness: 0.4,
      metalness: 0.3,
    }),
    darkMetal = new T.MeshStandardMaterial({
      color: 0x555d65,
      roughness: 0.35,
      metalness: 0.85,
    });
  const v = (x: number, y: number, z = 0) => new T.Vector3(x, y, z);
  function part(name: string) {
    const g = new T.Group();
    g.name = name;
    g.userData.part = name;
    parts[name] = g;
    root.add(g);
    return g;
  }
  function mesh(
    geo: T.BufferGeometry,
    mat: T.Material,
    parent: T.Object3D,
    pos?: T.Vector3,
  ) {
    const m = new T.Mesh(geo, mat);
    if (pos) m.position.copy(pos);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function tube(
    points: T.Vector3[],
    r: number,
    mat: T.Material,
    parent: T.Object3D,
  ) {
    return mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        Math.max(6, points.length * 9),
        r,
        10,
        false,
      ),
      mat,
      parent,
    );
  }
  function bar(
    a: T.Vector3,
    b: T.Vector3,
    r: number,
    mat: T.Material,
    parent: T.Object3D,
  ) {
    const m = mesh(
      new T.CylinderGeometry(r, r, a.distanceTo(b), 10),
      mat,
      parent,
      a.clone().add(b).multiplyScalar(0.5),
    );
    m.quaternion.setFromUnitVectors(v(0, 1), b.clone().sub(a).normalize());
    return m;
  }
  function ring(
    radius: number,
    width: number,
    mat: T.Material,
    parent: T.Object3D,
    z = 0,
  ) {
    return mesh(
      new T.TorusGeometry(radius, width, 8, 80),
      mat,
      parent,
      v(0, 0, z),
    );
  }
  const frame = part("frame"),
    fork = part("fork"),
    cockpit = part("cockpit"),
    saddle = part("saddle"),
    front = part("front"),
    rear = part("rear"),
    drive = part("drive"),
    brakes = part("brakes");
  const R = v(-1, 0),
    B = v(-0.18, -0.16),
    S = v(-0.42, 0.9),
    H = v(0.64, 0.95),
    L = v(0.73, 0.65),
    F = v(1.05, 0);
  tube([B, v(0.18, 0.18), L], 0.052, carbon, frame);
  tube([S, v(0.04, 0.95), H], 0.042, carbon, frame);
  tube([B, v(-0.28, 0.38), S], 0.038, carbon, frame);
  tube([H, L], 0.05, carbon, frame);
  for (const z of [-0.065, 0.065]) {
    tube(
      [
        R.clone().add(v(0, 0, z)),
        v(-0.64, 0.36, z),
        S.clone().add(v(0, 0, z * 0.5)),
      ],
      0.018,
      carbon,
      frame,
    );
    tube(
      [
        R.clone().add(v(0, 0, z)),
        v(-0.58, -0.12, z),
        B.clone().add(v(0, 0, z * 0.5)),
      ],
      0.022,
      carbon,
      frame,
    );
    tube(
      [L.clone().add(v(0, 0, z)), v(0.87, 0.33, z), F.clone().add(v(0, 0, z))],
      0.03,
      carbon,
      fork,
    );
  }
  tube([v(0.1, 0.12, 0.046), v(0.29, 0.33, 0.046)], 0.055, lime, frame);
  bar(v(-0.42, 0.88), v(-0.48, 1.17), 0.024, metal, saddle);
  const seatShape = new T.Shape();
  seatShape.moveTo(-0.22, -0.1);
  seatShape.bezierCurveTo(-0.29, 0.03, -0.17, 0.14, 0.02, 0.12);
  seatShape.lineTo(0.29, 0.035);
  seatShape.quadraticCurveTo(0.32, 0, 0.27, -0.025);
  seatShape.lineTo(-0.22, -0.1);
  const seat = mesh(
    new T.ExtrudeGeometry(seatShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.012,
      bevelThickness: 0.012,
    }),
    black,
    saddle,
    v(-0.48, 1.18),
  );
  seat.rotation.x = Math.PI / 2;
  tube(
    [v(-0.63, 1.14, -0.04), v(-0.43, 1.1, -0.04), v(-0.28, 1.15, -0.04)],
    0.007,
    metal,
    saddle,
  );
  tube(
    [v(-0.63, 1.14, 0.04), v(-0.43, 1.1, 0.04), v(-0.28, 1.15, 0.04)],
    0.007,
    metal,
    saddle,
  );
  bar(H, v(0.59, 1.1), 0.027, darkMetal, cockpit);
  bar(v(0.59, 1.1), v(0.86, 1.13), 0.026, carbon, cockpit);
  bar(v(0.86, 1.13, -0.22), v(0.86, 1.13, 0.22), 0.022, carbon, cockpit);
  for (const z of [-0.22, 0.22]) {
    tube(
      [v(0.86, 1.13, z), v(1.08, 1.05, z), v(1.09, 0.84, z), v(0.91, 0.8, z)],
      0.024,
      black,
      cockpit,
    );
    tube(
      [v(0.89, 1.09, z), v(0.95, 0.99, z), v(0.94, 0.94, z)],
      0.034,
      black,
      cockpit,
    );
    tube(
      [v(0.9, 1.04, z), v(0.88, 0.9, z * 0.5), v(0.72, 0.62, z * 0.4)],
      0.003,
      black,
      cockpit,
    );
  }
  function wheel(group: T.Group, center: T.Vector3) {
    group.position.copy(center);
    const tire = new T.Group();
    tire.name = "Pneumatico";
    group.add(tire);
    ring(0.64, 0.028, black, tire);
    ring(0.609, 0.017, carbon, group);
    ring(0.591, 0.006, metal, group);
    bar(v(0, 0, -0.085), v(0, 0, 0.085), 0.035, darkMetal, group);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2,
        offset = i % 2 === 0 ? -0.052 : 0.052;
      bar(
        v(0.035 * Math.cos(a + 0.6), 0.035 * Math.sin(a + 0.6), offset),
        v(Math.cos(a) * 0.599, Math.sin(a) * 0.599, 0),
        0.0018,
        metal,
        group,
      );
    }
    const rotor = new T.Group();
    group.add(rotor);
    rotor.position.z = 0.083;
    mesh(new T.RingGeometry(0.103, 0.145, 48), metal, rotor);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      bar(
        v(Math.cos(a) * 0.025, Math.sin(a) * 0.025),
        v(Math.cos(a + 0.3) * 0.11, Math.sin(a + 0.3) * 0.11),
        0.006,
        metal,
        rotor,
      );
      mesh(
        new T.CylinderGeometry(0.006, 0.006, 0.008, 6),
        darkMetal,
        group,
        v(Math.cos(a) * 0.078, Math.sin(a) * 0.078, 0.087),
      ).rotation.x = Math.PI / 2;
    }
    group.userData.tire = tire;
    return group;
  }
  wheel(front, F);
  wheel(rear, R);
  for (const center of [F, R]) {
    const caliper = mesh(
      new T.BoxGeometry(0.07, 0.05, 0.045),
      black,
      brakes,
      center.clone().add(v(0.075, 0.12, 0.1)),
    );
    caliper.rotation.z = -0.5;
    bar(
      center.clone().add(v(0.06, 0.1, 0.09)),
      center.clone().add(v(0.02, 0.2, 0.09)),
      0.008,
      metal,
      brakes,
    );
  }
  tube(
    [v(0.7, 0.72, 0.08), v(0.83, 0.4, 0.09), v(1.08, 0.14, 0.1)],
    0.003,
    black,
    brakes,
  );
  const crank = new T.Group();
  drive.add(crank);
  crank.position.copy(B.clone().add(v(0, 0, 0.13)));
  function toothed(
    radius: number,
    teeth: number,
    parent: T.Object3D,
    mat: T.Material,
  ) {
    const shape = new T.Shape();
    for (let i = 0; i < teeth * 4; i++) {
      const a = (i / (teeth * 4)) * Math.PI * 2,
        r = radius * (i % 4 === 1 || i % 4 === 2 ? 1.05 : 0.97);
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const hole = new T.Path();
    hole.absarc(0, 0, radius * 0.69, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    mesh(
      new T.ExtrudeGeometry(shape, { depth: 0.012, bevelEnabled: false }),
      mat,
      parent,
    );
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      bar(
        v(0, 0, 0.006),
        v(Math.cos(a) * radius * 0.8, Math.sin(a) * radius * 0.8, 0.006),
        0.008,
        mat,
        parent,
      );
    }
  }
  toothed(0.16, 44, crank, darkMetal);
  bar(v(0, 0, 0.02), v(0.04, -0.18, 0.03), 0.015, metal, crank);
  bar(v(0, 0, -0.22), v(-0.04, 0.18, -0.22), 0.015, metal, crank);
  for (const sign of [-1, 1]) {
    const pedal = mesh(
      new T.BoxGeometry(0.105, 0.025, 0.065),
      black,
      crank,
      v(sign * 0.04, -sign * 0.18, sign > 0 ? 0.09 : -0.28),
    );
    for (let i = 0; i < 3; i++)
      bar(
        v(
          sign * 0.04 - 0.04 + i * 0.04,
          -sign * 0.18 + 0.015,
          sign > 0 ? 0.065 : -0.305,
        ),
        v(
          sign * 0.04 - 0.04 + i * 0.04,
          -sign * 0.18 + 0.015,
          sign > 0 ? 0.115 : -0.255,
        ),
        0.002,
        metal,
        pedal.parent!,
      );
  }
  const gear = new T.Group();
  drive.add(gear);
  gear.position.copy(R.clone().add(v(0, 0, 0.13)));
  for (let i = 0; i < 6; i++) {
    const g = new T.Group();
    gear.add(g);
    g.position.z = -i * 0.009;
    toothed(0.08 - i * 0.007, 22 - i * 2, g, i % 2 ? metal : darkMetal);
  }
  tube(
    [
      R.clone().add(v(0.05, -0.03, 0.18)),
      v(-0.88, -0.2, 0.18),
      v(-0.95, -0.35, 0.18),
    ],
    0.012,
    darkMetal,
    drive,
  );
  ring(0.033, 0.008, black, drive, 0.18).position.set(-0.95, -0.35, 0.18);
  ring(0.028, 0.006, black, drive, 0.18).position.set(-0.87, -0.19, 0.18);
  const centerA = B.clone().add(v(0, 0, 0.155)),
    centerB = R.clone().add(v(0, 0, 0.155)),
    dx = centerB.x - centerA.x,
    dy = centerB.y - centerA.y,
    angle = Math.atan2(dy, dx),
    alpha = Math.acos((0.16 - 0.08) / Math.hypot(dx, dy)),
    aTop = angle - alpha,
    aBottom = angle + alpha;
  const points: T.Vector3[] = [];
  const point = (center: T.Vector3, r: number, a: number) =>
    v(center.x + Math.cos(a) * r, center.y + Math.sin(a) * r, 0.158);
  const at = point(centerA, 0.16, aTop),
    bt = point(centerB, 0.08, aTop),
    bb = point(centerB, 0.08, aBottom),
    ab = point(centerA, 0.16, aBottom);
  for (let i = 0; i < 40; i++) points.push(at.clone().lerp(bt, i / 40));
  for (let i = 0; i < 40; i++)
    points.push(point(centerB, 0.08, aTop + ((aBottom - aTop) * i) / 40));
  for (let i = 0; i < 40; i++) points.push(bb.clone().lerp(ab, i / 40));
  for (let i = 0; i <= 40; i++)
    points.push(
      point(centerA, 0.16, aBottom + ((aTop + Math.PI * 2 - aBottom) * i) / 40),
    );
  const lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  const total = lengths.at(-1)!;
  const chain = new T.InstancedMesh(
    new T.BoxGeometry(0.018, 0.009, 0.012),
    metal,
    116,
  );
  chain.castShadow = true;
  drive.add(chain);
  const dummy = new T.Object3D();
  function moveChain(distance: number) {
    for (let i = 0; i < 116; i++) {
      const d = ((((i / 116) * total + distance) % total) + total) % total;
      let lo = 0,
        hi = lengths.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (lengths[mid] < d) lo = mid;
        else hi = mid;
      }
      const t = (d - lengths[lo]) / (lengths[hi] - lengths[lo] || 1),
        p = points[lo].clone().lerp(points[hi], t),
        dir = points[hi].clone().sub(points[lo]);
      dummy.position.copy(p);
      dummy.rotation.set(0, 0, Math.atan2(dir.y, dir.x));
      dummy.updateMatrix();
      chain.setMatrixAt(i, dummy.matrix);
    }
    chain.instanceMatrix.needsUpdate = true;
    crank.rotation.z = distance / 0.16;
    gear.rotation.z = distance / 0.08;
  }
  moveChain(0);
  return { root, parts, wheels: [front, rear], crank, gear, chain, moveChain };
}
