import { CameraControls, ContactShadows, Edges } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import {
  FRONT_DOOR,
  FRONT_GLASS,
  HALF,
  HATCH_GLASS,
  HATCH_LINE,
  HINGE,
  HOOD_LINE,
  P,
  QUARTER_GLASS,
  REAR_DOOR,
  REAR_GLASS,
  S,
  WINDSHIELD,
  bodyGeometry,
  panelGeometry,
  ribbonGeometry,
  toPlan,
} from "./carGeometry";
import { MOVABLE, PART_LABEL, SEVERITY, type DamagePin, type PartKey } from "./damage";

export type ViewerMode = "abrir" | "marcar";

export type DamageViewerProps = {
  pins: DamagePin[];
  mode: ViewerMode;
  open: Partial<Record<PartKey, boolean>>;
  selectedId: string | null;
  focus: { id: string; nonce: number } | null;
  resetNonce: number;
  onToggle: (part: PartKey) => void;
  onAdd: (part: PartKey, label: string, local: [number, number, number]) => void;
  onSelect: (id: string) => void;
};

const PAINT = "#2d5f9e";
const CAMERA_HOME: [number, number, number, number, number, number] = [4.4, 2.1, 4.9, 0, 0.6, 0];

type Ctx = Pick<DamageViewerProps, "pins" | "mode" | "open" | "selectedId" | "onToggle" | "onAdd" | "onSelect"> & {
  anchors: Map<string, THREE.Object3D>;
  labels: Map<string, HTMLButtonElement>;
};
const ViewerContext = createContext<Ctx | null>(null);
const useViewer = () => useContext(ViewerContext)!;

function side(z: number, feminine = false) {
  if (z >= 0) return feminine ? "direita" : "direito";
  return feminine ? "esquerda" : "esquerdo";
}

/** Nome legível da região clicada na carroceria e nos vidros fixos. */
function regionLabel(part: PartKey, point: THREE.Vector3, normal: THREE.Vector3 | null) {
  if (part !== "body" && part !== "glass") return PART_LABEL[part];
  const { x, y } = toPlan(point);
  const onSide = normal ? Math.abs(normal.z) > 0.6 : Math.abs(point.z) > HALF - 0.06;
  if (part === "glass") return onSide ? `Vidro lateral traseiro ${side(point.z)}` : "Para-brisa";
  if (y < 95 || (!onSide && y < 100)) return "Teto";
  if (!onSide && x >= 415 && x <= 550) return `Coluna dianteira ${side(point.z, true)}`;
  if (x > 690) return "Para-choque dianteiro";
  if (x < 112) return "Para-choque traseiro";
  if (!onSide && x > 540) return "Capô";
  if (x >= 520) return `Para-lama dianteiro ${side(point.z)}`;
  if (x <= 258) return `Lateral traseira ${side(point.z, true)}`;
  if (y > 268) return `Soleira ${side(point.z, true)}`;
  return `Coluna lateral ${side(point.z, true)}`;
}

function useClick(part: PartKey, group: RefObject<THREE.Object3D | null>) {
  const { mode, onToggle, onAdd } = useViewer();
  return (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return;
    e.stopPropagation();
    if (mode === "abrir") {
      if (MOVABLE.includes(part)) onToggle(part);
      return;
    }
    const target = group.current;
    if (!target) return;
    const local = target.worldToLocal(e.point.clone());
    const normal = e.face ? e.face.normal.clone().transformDirection(e.object.matrixWorld) : null;
    onAdd(part, regionLabel(part, e.point, normal), [local.x, local.y, local.z]);
  };
}

function Pins({ part }: { part: PartKey | "static" }) {
  const { pins, selectedId, anchors } = useViewer();
  const list = pins.filter((pin) => (part === "static" ? !MOVABLE.includes(pin.part) : pin.part === part));
  return (
    <>
      {list.map((pin) => (
        <group
          key={pin.id}
          position={pin.local}
          ref={(obj) => {
            if (obj) anchors.set(pin.id, obj);
            else anchors.delete(pin.id);
          }}
        >
          <mesh>
            <sphereGeometry args={[pin.id === selectedId ? 0.034 : 0.024, 16, 16]} />
            <meshBasicMaterial color={SEVERITY[pin.severity].bg} />
          </mesh>
        </group>
      ))}
    </>
  );
}

const CENTER = new THREE.Vector3(0, 0.6, 0);
const tmp = new THREE.Vector3();
const toCam = new THREE.Vector3();
const outward = new THREE.Vector3();

/** Projeta cada pin na tela a cada quadro e move o rótulo HTML correspondente. */
function LabelTracker() {
  const { anchors, labels } = useViewer();
  useFrame(({ camera, size }) => {
    labels.forEach((el, id) => {
      const obj = anchors.get(id);
      if (!obj) {
        el.style.visibility = "hidden";
        return;
      }
      obj.getWorldPosition(tmp);
      outward.copy(tmp).sub(CENTER).normalize();
      toCam.copy(camera.position).sub(tmp).normalize();
      const facing = outward.dot(toCam) > -0.15;
      tmp.project(camera);
      const x = ((tmp.x + 1) / 2) * size.width;
      const y = ((1 - tmp.y) / 2) * size.height;
      el.style.visibility = tmp.z < 1 ? "visible" : "hidden";
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -135%)`;
      el.style.opacity = facing ? "1" : "0.35";
    });
  });
  return null;
}

/** Peça com dobradiça: gira suavemente até o ângulo de aberta/fechada. */
function Hinged({
  part,
  position,
  axis,
  angle,
  children,
}: {
  part: PartKey;
  position: [number, number, number];
  axis: "y" | "z";
  angle: number;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const { open, mode } = useViewer();
  const onClick = useClick(part, ref);
  const target = open[part] ? angle : 0;
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.rotation[axis] = THREE.MathUtils.damp(g.rotation[axis], target, 7, dt);
  });
  return (
    <group
      ref={ref}
      name={part}
      position={position}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = mode === "abrir" ? "pointer" : "crosshair";
      }}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {children}
      <Pins part={part} />
    </group>
  );
}

function Paint() {
  return <meshStandardMaterial color={PAINT} metalness={0.35} roughness={0.38} />;
}
function Glass() {
  return <meshStandardMaterial color="#0d1826" metalness={0.3} roughness={0.08} side={THREE.DoubleSide} />;
}
function Dark() {
  return <meshStandardMaterial color="#1a2029" roughness={0.9} side={THREE.DoubleSide} />;
}

function Door({ part, front, sign }: { part: PartKey; front: boolean; sign: 1 | -1 }) {
  const hinge = front ? 523 : 343;
  const panel = useMemo(() => panelGeometry(front ? FRONT_DOOR : REAR_DOOR, hinge, 0.026, sign), [front, hinge, sign]);
  const glass = useMemo(() => panelGeometry(front ? FRONT_GLASS : REAR_GLASS, hinge, 0.014, sign), [front, hinge, sign]);
  return (
    <Hinged part={part} position={[P(hinge, 0).x, 0, sign * (HALF + 0.004)]} axis="y" angle={sign * 1.05}>
      <mesh geometry={panel} castShadow>
        <Paint />
        <Edges color="#0c1b2e" threshold={20} />
      </mesh>
      <mesh geometry={glass}>
        <Glass />
      </mesh>
      <mesh position={[P(front ? 372 : 285, 0).x - P(hinge, 0).x, P(0, 182).y, sign * 0.03]}>
        <boxGeometry args={[0.17, 0.03, 0.02]} />
        <meshStandardMaterial color="#9aa7b4" metalness={0.7} roughness={0.3} />
      </mesh>
    </Hinged>
  );
}

function Wheel({ part, x, sign }: { part: PartKey; x: number; sign: 1 | -1 }) {
  const ref = useRef<THREE.Group>(null);
  const onClick = useClick(part, ref);
  const c = P(x, 256);
  return (
    <group ref={ref} name={part} position={[c.x, c.y, sign * (HALF - 0.14)]} onClick={onClick}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[44 * S, 44 * S, 0.22, 40]} />
        <meshStandardMaterial color="#15181c" roughness={0.85} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, sign * 0.112]}>
        <cylinderGeometry args={[30 * S, 30 * S, 0.01, 32]} />
        <meshStandardMaterial color="#a7b3bf" metalness={0.75} roughness={0.25} />
      </mesh>
    </group>
  );
}

function Car() {
  const root = useRef<THREE.Group>(null);
  const body = useMemo(() => bodyGeometry(), []);
  const hood = useMemo(() => ribbonGeometry(HOOD_LINE, 0.05), []);
  const bay = useMemo(() => ribbonGeometry(HOOD_LINE, 0.12, [0, 0.004]), []);
  const hatch = useMemo(() => ribbonGeometry(HATCH_LINE, 0.05, [-0.012, 0.01]), []);
  const hatchGlass = useMemo(() => ribbonGeometry(HATCH_GLASS, 0.14, [-0.016, 0.016], HATCH_LINE[0]), []);
  const cargo = useMemo(() => ribbonGeometry(HATCH_LINE, 0.12, [-0.004, 0.004]), []);
  const windshield = useMemo(() => ribbonGeometry(WINDSHIELD, 0.12, [0, 0.014]), []);
  const apertures = useMemo(
    () =>
      ([1, -1] as const).flatMap((sign) => [
        { sign, geo: panelGeometry([[350, 95], [410, 94], [520, 166], [523, 166], [519, 276], [341, 276], [343, 166], [343, 96]], 403, 0.002, sign) },
        { sign, geo: panelGeometry([[262, 92], [336, 93], [341, 166], [341, 276], [268, 276], [262, 252], [255, 230], [251, 215], [256, 166]], 403, 0.002, sign) },
      ]),
    [],
  );
  const quarter = useMemo(() => ([1, -1] as const).map((sign) => ({ sign, geo: panelGeometry(QUARTER_GLASS, 403, 0.012, sign) })), []);
  const onBody = useClick("body", root);
  const onGlass = useClick("glass", root);
  const ws = P(...WINDSHIELD[0]);
  const engine = P(622, 186);

  return (
    <group ref={root} name="car">
      <mesh geometry={body} castShadow receiveShadow onClick={onBody}>
        <Paint />
      </mesh>
      <mesh geometry={windshield} position={[ws.x, ws.y, 0]} onClick={onGlass}>
        <Glass />
      </mesh>
      {quarter.map(({ sign, geo }) => (
        <mesh key={`q${sign}`} geometry={geo} position={[0, 0, sign * (HALF + 0.003)]} onClick={onGlass}>
          <Glass />
        </mesh>
      ))}
      {apertures.map(({ sign, geo }, i) => (
        <mesh key={`a${i}`} geometry={geo} position={[0, 0, sign * (HALF + 0.001)]}>
          <Dark />
        </mesh>
      ))}

      {/* compartimento do motor e porta-malas, visíveis com capô ou tampa abertos */}
      <mesh geometry={bay} position={[HINGE.hood.x, HINGE.hood.y, 0]}>
        <Dark />
      </mesh>
      <mesh position={[engine.x, engine.y - 0.045, 0]} rotation={[0, 0, -0.21]}>
        <boxGeometry args={[0.5, 0.09, 0.9]} />
        <meshStandardMaterial color="#59636f" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh geometry={cargo} position={[HINGE.hatch.x, HINGE.hatch.y, 0]}>
        <Dark />
      </mesh>

      {/* faróis e lanternas */}
      {([1, -1] as const).map((sign) => (
        <group key={`l${sign}`}>
          <mesh position={[P(702, 214).x, P(702, 214).y, sign * 0.56]}>
            <boxGeometry args={[0.05, 0.07, 0.34]} />
            <meshStandardMaterial color="#e8f4ff" emissive="#cfe6ff" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[P(99, 182).x, P(99, 182).y, sign * 0.6]}>
            <boxGeometry args={[0.04, 0.12, 0.28]} />
            <meshStandardMaterial color="#b3122a" emissive="#7a0818" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}

      <Hinged part="hood" position={[HINGE.hood.x, HINGE.hood.y, 0]} axis="z" angle={0.95}>
        <mesh geometry={hood} castShadow>
          <meshStandardMaterial color={PAINT} metalness={0.35} roughness={0.38} side={THREE.DoubleSide} />
        </mesh>
      </Hinged>
      <Hinged part="hatch" position={[HINGE.hatch.x, HINGE.hatch.y, 0]} axis="z" angle={-1.15}>
        <mesh geometry={hatch} castShadow>
          <meshStandardMaterial color={PAINT} metalness={0.35} roughness={0.38} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={hatchGlass}>
          <Glass />
        </mesh>
      </Hinged>

      <Door part="frontDoorR" front sign={1} />
      <Door part="rearDoorR" front={false} sign={1} />
      <Door part="frontDoorL" front sign={-1} />
      <Door part="rearDoorL" front={false} sign={-1} />

      <Wheel part="wheelRR" x={215} sign={1} />
      <Wheel part="wheelFR" x={585} sign={1} />
      <Wheel part="wheelRL" x={215} sign={-1} />
      <Wheel part="wheelFL" x={585} sign={-1} />

      <Pins part="static" />
    </group>
  );
}

function CameraRig({ focus, resetNonce, pins }: Pick<DamageViewerProps, "focus" | "resetNonce" | "pins">) {
  const controls = useRef<CameraControls>(null);
  const scene = useThree((s) => s.scene);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));

  useEffect(() => {
    // tela estreita (celular): afasta a câmera para o carro caber inteiro
    const k = aspect < 1.1 ? 1.5 : 1;
    const [x, y, z, tx, ty, tz] = CAMERA_HOME;
    controls.current?.setLookAt(x * k, y * k, z * k, tx, ty, tz, resetNonce > 0);
  }, [resetNonce, aspect]);

  useEffect(() => {
    if (!focus) return;
    const pin = pins.find((p) => p.id === focus.id);
    const holder = pin && scene.getObjectByName(MOVABLE.includes(pin.part) ? pin.part : "car");
    if (!pin || !holder) return;
    const world = holder.localToWorld(new THREE.Vector3(...pin.local));
    const dir = world.clone().sub(new THREE.Vector3(0, 0.5, 0));
    dir.y = Math.max(dir.y, 0.35);
    dir.normalize();
    const cam = world.clone().add(dir.multiplyScalar(3.2));
    controls.current?.setLookAt(cam.x, cam.y + 0.3, cam.z, world.x, world.y, world.z, true);
    // só reage a um novo pedido de foco
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.nonce]);

  return <CameraControls ref={controls} makeDefault minDistance={1.6} maxDistance={9} maxPolarAngle={Math.PI / 2 - 0.06} />;
}

export default function DamageViewer(props: DamageViewerProps) {
  const anchors = useRef(new Map<string, THREE.Object3D>()).current;
  const labels = useRef(new Map<string, HTMLButtonElement>()).current;
  const ctx: Ctx = {
    pins: props.pins,
    mode: props.mode,
    open: props.open,
    selectedId: props.selectedId,
    onToggle: props.onToggle,
    onAdd: props.onAdd,
    onSelect: props.onSelect,
    anchors,
    labels,
  };
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: CAMERA_HOME.slice(0, 3) as [number, number, number], fov: 34, near: 0.1, far: 60 }}
        onPointerMissed={() => (document.body.style.cursor = "")}
      >
        <ViewerContext.Provider value={ctx}>
          <hemisphereLight args={["#e4eefa", "#232c36", 0.9]} />
          <directionalLight position={[5, 8, 4]} intensity={1.7} castShadow shadow-mapSize={[1024, 1024]} />
          <directionalLight position={[-6, 4, -4]} intensity={0.7} />
          <Car />
          <ContactShadows position={[0, 0.001, 0]} opacity={0.45} scale={9} blur={2.4} far={2} />
          <CameraRig focus={props.focus} resetNonce={props.resetNonce} pins={props.pins} />
          <LabelTracker />
        </ViewerContext.Provider>
      </Canvas>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {props.pins.map((pin) => {
          const tone = SEVERITY[pin.severity];
          const selected = pin.id === props.selectedId;
          return (
            <button
              key={pin.id}
              type="button"
              ref={(el) => {
                if (el) labels.set(pin.id, el);
                else labels.delete(pin.id);
              }}
              onClick={() => props.onSelect(pin.id)}
              aria-label={`Avaria ${pin.n}: ${pin.label}, ${tone.label.toLowerCase()}`}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                visibility: "hidden",
                pointerEvents: "auto",
                display: "grid",
                placeItems: "center",
                minWidth: selected ? 30 : 24,
                height: selected ? 30 : 24,
                padding: "0 6px",
                borderRadius: 999,
                border: "2px solid #ffffff",
                background: tone.bg,
                color: tone.fg,
                font: "700 12px/1 Roboto, system-ui, sans-serif",
                boxShadow: selected ? "0 0 0 4px rgb(255 255 255 / 0.35), 0 6px 14px rgb(0 0 0 / 0.35)" : "0 4px 10px rgb(0 0 0 / 0.3)",
                cursor: "pointer",
                transition: "opacity .2s ease",
                zIndex: selected ? 2 : 1,
              }}
            >
              {pin.n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
