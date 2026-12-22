type BrandLogoProps = {
  className?: string;
  onDark?: boolean;
  /** Use apenas em espaços compactos que já deixam claro que o usuário está no ContaCarro. */
  markOnly?: boolean;
};

/**
 * Único ponto de uso da marca no app.
 * Logo completa: landing page, autenticação e navegação desktop.
 * Símbolo: cabeçalho mobile, favicons e espaços compactos com contexto suficiente.
 */
export function BrandLogo({ className = "", onDark = false, markOnly = false }: BrandLogoProps) {
  // Mesma arte do símbolo original, redimensionada (192px = 3x do maior uso, 64px) só para pesar menos.
  const symbol = "/brand/simbolo/contacarro-simbolo-novo-192.png";

  if (markOnly) return <img className={`object-contain ${className}`} src={symbol} width={192} height={192} alt="" />;

  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="img" aria-label="ContaCarro">
      <img className="h-full w-auto shrink-0 object-contain" src={symbol} width={192} height={192} alt="" />
      <span className={`text-xl leading-none font-bold tracking-[-0.03em] ${onDark ? "text-white" : "text-[#102f50]"}`}>ContaCarro</span>
    </span>
  );
}
