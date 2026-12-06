export type PartKey =
  | "body"
  | "hood"
  | "hatch"
  | "frontDoorR"
  | "rearDoorR"
  | "frontDoorL"
  | "rearDoorL"
  | "wheelFR"
  | "wheelRR"
  | "wheelFL"
  | "wheelRL"
  | "glass";

export const MOVABLE: PartKey[] = ["hood", "hatch", "frontDoorR", "rearDoorR", "frontDoorL", "rearDoorL"];

export const PART_LABEL: Record<PartKey, string> = {
  body: "Carroceria",
  hood: "Capô",
  hatch: "Tampa traseira",
  frontDoorR: "Porta dianteira direita",
  rearDoorR: "Porta traseira direita",
  frontDoorL: "Porta dianteira esquerda",
  rearDoorL: "Porta traseira esquerda",
  wheelFR: "Roda dianteira direita",
  wheelRR: "Roda traseira direita",
  wheelFL: "Roda dianteira esquerda",
  wheelRL: "Roda traseira esquerda",
  glass: "Para-brisa",
};

export type Severity = "leve" | "moderada" | "grave";

export const SEVERITY: Record<Severity, { label: string; bg: string; fg: string }> = {
  leve: { label: "Leve", bg: "#f5c542", fg: "#1b1300" },
  moderada: { label: "Moderada", bg: "#ec7a1c", fg: "#1b0a00" },
  grave: { label: "Grave", bg: "#c42b2b", fg: "#ffffff" },
};

export type DamagePin = {
  id: string;
  n: number;
  part: PartKey;
  label: string;
  /** Posição no espaço da peça: o pin acompanha a porta quando ela abre. */
  local: [number, number, number];
  severity: Severity;
  note: string;
  createdAt: string;
};

const key = (vehicleId: string) => `contacarro:avarias:${vehicleId || "sem-carro"}`;

export function loadPins(vehicleId: string): DamagePin[] {
  try {
    const raw = localStorage.getItem(key(vehicleId));
    const parsed = raw ? (JSON.parse(raw) as DamagePin[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePins(vehicleId: string, pins: DamagePin[]) {
  try {
    localStorage.setItem(key(vehicleId), JSON.stringify(pins));
  } catch {
    /* sem armazenamento local: segue só na memória */
  }
}
