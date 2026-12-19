import { SOON_BENEFITS } from "@/data/plans";

/** Texto de um benefício do plano pago; os que ainda não existem levam o selo "Em breve". */
export function BenefitText({ text }: { text: string }) {
  return (
    <>
      {text}
      {SOON_BENEFITS.includes(text) && (
        <span className="ml-1.5 whitespace-nowrap rounded-full border border-current/25 px-1.5 py-px align-middle text-[10px] font-semibold uppercase tracking-wide opacity-70">Em breve</span>
      )}
    </>
  );
}
