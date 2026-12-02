type BrandLogoProps = {
  className?: string;
  onDark?: boolean;
  markOnly?: boolean;
};

export function BrandLogo({ className = "", onDark = false, markOnly = false }: BrandLogoProps) {
  const src = markOnly
    ? onDark
      ? "/brand/simbolo/contacarro-simbolo-negativo.svg"
      : "/brand/simbolo/contacarro-simbolo.svg"
    : onDark
      ? "/brand/logo/contacarro-horizontal-negativa.svg"
      : "/brand/logo/contacarro-horizontal.svg";

  return <img className={className} src={src} alt={markOnly ? "" : "ContaCarro"} />;
}
