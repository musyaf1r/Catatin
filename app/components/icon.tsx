import {
  ArrowRight,
  CalendarDays,
  Check,
  Eye,
  House,
  Leaf,
  LockKeyhole,
  LogOut,
  Mail,
  Mic,
  Plus,
  Settings,
  ShoppingBag,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

const icons = {
  home: House,
  calendar: CalendarDays,
  settings: Settings,
  plus: Plus,
  mic: Mic,
  arrow: ArrowRight,
  sparkle: Sparkles,
  check: Check,
  close: X,
  wallet: Wallet,
  bag: ShoppingBag,
  leaf: Leaf,
  logout: LogOut,
  lock: LockKeyhole,
  eye: Eye,
  mail: Mail,
};

type IconName = keyof typeof icons;

export function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  const LucideIcon = icons[name];
  return <LucideIcon size={size} strokeWidth={1.8} aria-hidden="true" focusable="false" />;
}
