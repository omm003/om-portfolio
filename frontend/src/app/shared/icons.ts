import {
  LucideBrain,
  LucideChartColumn,
  LucideCloud,
  LucideCode,
  LucideCompass,
  LucideCpu,
  LucideDumbbell,
  LucideFlag,
  LucideHeart,
  LucideIcon,
  LucideLayers,
  LucideMedal,
  LucideRocket,
  LucideScanFace,
  LucideSparkles,
  LucideTarget,
  LucideTrophy,
  LucideUsers,
} from '@lucide/angular';

/** Icons referenced by name from profile.data.ts. */
export const ICONS: Record<string, LucideIcon> = {
  brain: LucideBrain,
  chart: LucideChartColumn,
  cloud: LucideCloud,
  code: LucideCode,
  compass: LucideCompass,
  cpu: LucideCpu,
  dumbbell: LucideDumbbell,
  flag: LucideFlag,
  heart: LucideHeart,
  layers: LucideLayers,
  medal: LucideMedal,
  rocket: LucideRocket,
  'scan-face': LucideScanFace,
  sparkles: LucideSparkles,
  target: LucideTarget,
  trophy: LucideTrophy,
  users: LucideUsers,
};

export function icon(name: string): LucideIcon {
  return ICONS[name] ?? LucideSparkles;
}
