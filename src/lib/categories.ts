import { CircleParking, FileText, Fuel, Wrench, type LucideIcon } from "lucide-react";
import type { ExpenseCategory } from "@/data/types";

export const CATEGORY_ORDER: ExpenseCategory[] = ["fuel", "maintenance", "documents", "fines"];

type CategoryMeta = {
  label: string;
  /** What falls in the group, shown as helper text. */
  hint: string;
  icon: LucideIcon;
  /** CSS variable of the brand fill, for SVG strokes and bars. */
  fill: string;
  /** Full Tailwind class strings (kept literal so Tailwind can see them). */
  dot: string;
  soft: string;
  text: string;
  kinds: string[];
  titlePlaceholder: string;
};

export const CATEGORIES: Record<ExpenseCategory, CategoryMeta> = {
  fuel: {
    label: "Combustível",
    hint: "Abastecimentos",
    icon: Fuel,
    fill: "var(--cat-fuel)",
    dot: "bg-fuel",
    soft: "bg-fuel/12 text-fuel-fg",
    text: "text-fuel-fg",
    kinds: ["Abastecimento"],
    titlePlaceholder: "Ex.: Posto Avenida",
  },
  maintenance: {
    label: "Manutenção",
    hint: "Revisão, peças, pneus e lavagem",
    icon: Wrench,
    fill: "var(--cat-maintenance)",
    dot: "bg-maintenance",
    soft: "bg-maintenance/16 text-maintenance-fg",
    text: "text-maintenance-fg",
    kinds: ["Revisão", "Troca de óleo", "Pneus", "Freios", "Alinhamento", "Lavagem", "Outro serviço"],
    titlePlaceholder: "Ex.: Oficina Motor Center",
  },
  documents: {
    label: "Documentos",
    hint: "IPVA, licenciamento e seguro",
    icon: FileText,
    fill: "var(--cat-documents)",
    dot: "bg-documents",
    soft: "bg-documents/14 text-documents-fg",
    text: "text-documents-fg",
    kinds: ["IPVA", "Licenciamento", "Seguro"],
    titlePlaceholder: "Ex.: Seguro · parcela 3",
  },
  fines: {
    label: "Multas e pedágios",
    hint: "Multas, pedágio e estacionamento",
    icon: CircleParking,
    fill: "var(--cat-fines)",
    dot: "bg-fines",
    soft: "bg-fines/14 text-fines-fg",
    text: "text-fines-fg",
    kinds: ["Pedágio", "Estacionamento", "Multa"],
    titlePlaceholder: "Ex.: Sem Parar",
  },
};
