/**
 * Ícones do ContaCarro (app e landing), todos da Phosphor (MIT).
 *
 * Os nomes seguem os que o código já usava (vindos do Lucide), para a troca de biblioteca
 * ficar num lugar só. Ícones de significado (categorias, recursos, navegação) saem em
 * "duotone"; controles de interface (setas, fechar, mais, editar) saem em "bold".
 * Para trocar o estilo de um ícone, mude o peso aqui.
 */
import {
  ArrowCounterClockwiseIcon,
  ArrowDownRightIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowSquareOutIcon,
  ArrowUpRightIcon,
  ArrowsClockwiseIcon,
  BankIcon,
  BellIcon,
  BellRingingIcon,
  CalculatorIcon,
  CarIcon,
  CaretDownIcon,
  CaretRightIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CheckIcon,
  CloudIcon,
  ClockCounterClockwiseIcon,
  CoinsIcon,
  CreditCardIcon,
  CrosshairIcon,
  DeviceMobileIcon,
  DoorOpenIcon,
  EnvelopeIcon,
  EyeIcon,
  FileTextIcon,
  GasPumpIcon,
  GaugeIcon,
  GpsFixIcon,
  HouseIcon,
  InfinityIcon,
  LeafIcon,
  LetterCirclePIcon,
  ListIcon,
  MapPinIcon,
  MoonIcon,
  PathIcon,
  PencilSimpleIcon,
  PlusIcon,
  QrCodeIcon,
  RecordIcon,
  ShieldCheckIcon,
  SignOutIcon,
  SunIcon,
  TrashIcon,
  UserIcon,
  WarningIcon,
  WrenchIcon,
  XIcon,
  type Icon as PhosphorIcon,
  type IconProps,
  type IconWeight,
} from "@phosphor-icons/react";
import { forwardRef } from "react";

export type AppIconProps = Omit<IconProps, "weight" | "size"> & {
  /** Aceito por compatibilidade com o código antigo; a Phosphor controla a espessura pelo peso. */
  strokeWidth?: number | string;
  weight?: IconWeight;
};

export type AppIcon = React.ForwardRefExoticComponent<AppIconProps & React.RefAttributes<SVGSVGElement>>;

function make(Base: PhosphorIcon, weight: IconWeight, name: string): AppIcon {
  const Wrapped = forwardRef<SVGSVGElement, AppIconProps>(function AppIconImpl({ strokeWidth: _ignored, weight: w, ...props }, ref) {
    return <Base ref={ref} size={props.width ?? 24} weight={w ?? weight} aria-hidden={props["aria-label"] ? undefined : true} {...props} />;
  });
  Wrapped.displayName = name;
  return Wrapped;
}

const duo = (Base: PhosphorIcon, name: string) => make(Base, "duotone", name);
const bold = (Base: PhosphorIcon, name: string) => make(Base, "bold", name);

// Significado: categorias, recursos, navegação, estados.
export const Fuel = duo(GasPumpIcon, "Fuel");
export const Wrench = duo(WrenchIcon, "Wrench");
export const FileText = duo(FileTextIcon, "FileText");
export const CircleParking = duo(LetterCirclePIcon, "CircleParking");
export const Car = duo(CarIcon, "Car");
export const CarFront = duo(CarIcon, "CarFront");
export const Bell = duo(BellIcon, "Bell");
export const BellRing = duo(BellRingingIcon, "BellRing");
export const Gauge = duo(GaugeIcon, "Gauge");
export const Leaf = duo(LeafIcon, "Leaf");
export const Route = duo(PathIcon, "Route");
export const Calculator = duo(CalculatorIcon, "Calculator");
export const Coins = duo(CoinsIcon, "Coins");
export const CreditCard = duo(CreditCardIcon, "CreditCard");
export const Landmark = duo(BankIcon, "Landmark");
export const ShieldCheck = duo(ShieldCheckIcon, "ShieldCheck");
export const Smartphone = duo(DeviceMobileIcon, "Smartphone");
export const Cloud = duo(CloudIcon, "Cloud");
export const QrCode = duo(QrCodeIcon, "QrCode");
export const MapPin = duo(MapPinIcon, "MapPin");
export const House = duo(HouseIcon, "House");
export const History = duo(ClockCounterClockwiseIcon, "History");
export const BarChart3 = duo(ChartBarIcon, "BarChart3");
export const Infinity = duo(InfinityIcon, "Infinity");
export const Mail = duo(EnvelopeIcon, "Mail");
export const UserRound = duo(UserIcon, "UserRound");
export const Sun = duo(SunIcon, "Sun");
export const Moon = duo(MoonIcon, "Moon");
export const DoorOpen = duo(DoorOpenIcon, "DoorOpen");
export const Eye = duo(EyeIcon, "Eye");
export const AlertTriangle = duo(WarningIcon, "AlertTriangle");
export const CheckCircle2 = duo(CheckCircleIcon, "CheckCircle2");

// Controles de interface.
export const ArrowRight = bold(ArrowRightIcon, "ArrowRight");
export const ArrowLeft = bold(ArrowLeftIcon, "ArrowLeft");
export const ArrowUpRight = bold(ArrowUpRightIcon, "ArrowUpRight");
export const ArrowDownRight = bold(ArrowDownRightIcon, "ArrowDownRight");
export const ChevronDown = bold(CaretDownIcon, "ChevronDown");
export const ChevronRight = bold(CaretRightIcon, "ChevronRight");
export const Check = bold(CheckIcon, "Check");
export const Plus = bold(PlusIcon, "Plus");
export const X = bold(XIcon, "X");
export const Menu = bold(ListIcon, "Menu");
export const Pencil = bold(PencilSimpleIcon, "Pencil");
export const Trash2 = bold(TrashIcon, "Trash2");
export const RefreshCw = bold(ArrowsClockwiseIcon, "RefreshCw");
export const RotateCcw = bold(ArrowCounterClockwiseIcon, "RotateCcw");
export const ExternalLink = bold(ArrowSquareOutIcon, "ExternalLink");
export const LogOut = bold(SignOutIcon, "LogOut");
export const Crosshair = bold(CrosshairIcon, "Crosshair");
export const LocateFixed = bold(GpsFixIcon, "LocateFixed");
export const CircleDot = bold(RecordIcon, "CircleDot");
