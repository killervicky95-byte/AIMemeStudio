import {
  Laugh, Skull, Heart, Flame, GraduationCap, Building2, Zap,
  Clapperboard, Sparkles, Gamepad2, Briefcase, type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Laugh, Skull, Heart, Flame, GraduationCap, Building2, Zap,
  Clapperboard, Sparkles, Gamepad2, Briefcase,
};

export function getIcon(name: string): LucideIcon | undefined {
  return ICON_MAP[name];
}
