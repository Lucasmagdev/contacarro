import * as THREE from "three";

/**
 * Hatch gerado em código a partir de um perfil lateral (coordenadas em "unidades de planta",
 * as mesmas do desenho do hero). Assim não dependemos de um modelo .glb de terceiros.
 */
export const S = 0.0065; // 1 unidade de planta ≈ 6,5 mm → carro com ~4 m
const CX = 403;
const GROUND = 300;
export const WIDTH = 1.72;
export const HALF = WIDTH / 2;

export const P = (x: number, y: number) => new THREE.Vector2((x - CX) * S, (GROUND - y) * S);
/** Converte um ponto do carro de volta para a planta (para dar nome à região clicada). */
export const toPlan = (p: THREE.Vector3) => ({ x: p.x / S + CX, y: GROUND - p.y / S });

const ARC_START = -Math.atan2(24, 48);
const ARC_END = Math.PI - ARC_START;

export function bodyGeometry() {
  const s = new THREE.Shape();
  const m = (x: number, y: number) => s.moveTo(P(x, y).x, P(x, y).y);
  const l = (x: number, y: number) => s.lineTo(P(x, y).x, P(x, y).y);
  const b = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const a = P(x1, y1);
    const c = P(x2, y2);
    const d = P(x3, y3);
    s.bezierCurveTo(a.x, a.y, c.x, c.y, d.x, d.y);
  };
  const arch = (cx: number) => {
    const c = P(cx, 256);
    s.absarc(c.x, c.y, 54 * S, ARC_START, ARC_END, false);
  };

  m(98, 280);
  l(96, 214);
  b(96, 190, 100, 172, 106, 156);
  l(150, 108);
  b(160, 96, 172, 88, 192, 86);
  b(270, 80, 360, 80, 420, 84);
  l(548, 166);
  b(600, 172, 650, 182, 696, 198);
  l(708, 206);
  l(710, 262);
  l(702, 280);
  l(633, 280);
  arch(585);
  l(263, 280);
  arch(215);
  l(98, 280);

  const bevel = 0.04;
  const depth = WIDTH - bevel * 2;
  const geometry = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 28,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

/** Painel plano (porta, vidro) a partir de pontos da planta, relativo a uma dobradiça em x. */
export function panelGeometry(points: [number, number][], hingeX: number, thickness: number, side: 1 | -1) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(P(x, y).x - P(hingeX, 0).x, P(x, y).y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  if (side === -1) geometry.translate(0, 0, -thickness);
  geometry.computeVertexNormals();
  return geometry;
}

/** Faixa que acompanha uma linha da planta, de um lado a outro do carro (capô, tampa, para-brisa). */
export function ribbonGeometry(points: [number, number][], inset: number, lift: [number, number] = [0, 0.012], origin: [number, number] = points[0]) {
  const hinge = P(origin[0], origin[1]);
  const half = HALF - inset;
  const positions: number[] = [];
  const indices: number[] = [];
  points.forEach(([x, y], i) => {
    const p = P(x, y);
    const px = p.x - hinge.x + lift[0];
    const py = p.y - hinge.y + lift[1];
    positions.push(px, py, half, px, py, -half);
    if (i > 0) {
      const a = (i - 1) * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function bezierPoints(p0: [number, number], p1: [number, number], p2: [number, number], p3: [number, number], n = 14) {
  const curve = new THREE.CubicBezierCurve(new THREE.Vector2(...p0), new THREE.Vector2(...p1), new THREE.Vector2(...p2), new THREE.Vector2(...p3));
  return curve.getPoints(n).map((v) => [v.x, v.y] as [number, number]);
}

export const HINGE = {
  frontDoor: 523,
  rearDoor: 343,
  hood: P(548, 166),
  hatch: P(196, 86),
};

export const FRONT_DOOR: [number, number][] = [
  [343, 166], [523, 166], [519, 276], [341, 276],
];
export const FRONT_GLASS: [number, number][] = [
  [350, 95], [410, 94], [518, 166], [350, 166],
];
export const REAR_DOOR: [number, number][] = [
  [256, 166], [341, 166], [341, 276], [268, 276], [262, 252], [255, 230], [251, 215],
];
export const REAR_GLASS: [number, number][] = [
  [262, 92], [336, 93], [336, 166], [262, 166],
];
export const QUARTER_GLASS: [number, number][] = [
  [128, 166], [158, 120], [166, 108], [178, 100], [198, 96], [250, 92], [250, 166],
];

export const HOOD_LINE: [number, number][] = [...bezierPoints([548, 166], [600, 172], [650, 182], [696, 198]), [708, 206]];
export const HATCH_LINE: [number, number][] = [[196, 86], [178, 90], [162, 98], [150, 108], [106, 156], [100, 172], [97, 192], [96, 214]];
export const HATCH_GLASS: [number, number][] = [[178, 92], [162, 100], [150, 110], [112, 152]];
export const WINDSHIELD: [number, number][] = [[424, 86], [546, 165]];
