import { useEffect, useState } from 'react';

export const FONT_SCALE_STORAGE_KEY = 'lizfy_font_scale_v1';

export type FontScaleLevel = 'small' | 'normal' | 'large' | 'xlarge';

export interface FontScaleOption {
  readonly id: FontScaleLevel;
  readonly label: string;
  readonly percentText: string;
  readonly scale: number;
}

export const FONT_SCALE_OPTIONS: readonly FontScaleOption[] = [
  { id: 'small', label: '紧凑', percentText: '90%', scale: 0.9 },
  { id: 'normal', label: '标准', percentText: '100%', scale: 1 },
  { id: 'large', label: '大号', percentText: '112%', scale: 1.125 },
  { id: 'xlarge', label: '特大', percentText: '125%', scale: 1.25 },
] as const;

const DEFAULT_INDEX = 1; // 'normal' (100%)

export function getFontScaleOption(level: FontScaleLevel): FontScaleOption {
  return FONT_SCALE_OPTIONS.find((opt) => opt.id === level) ?? FONT_SCALE_OPTIONS[DEFAULT_INDEX];
}

export function loadFontScaleLevel(): FontScaleLevel {
  try {
    const saved = window.localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    if (FONT_SCALE_OPTIONS.some((opt) => opt.id === saved)) {
      return saved as FontScaleLevel;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'normal';
}

export function applyFontScale(level: FontScaleLevel): void {
  const option = getFontScaleOption(level);
  document.documentElement.style.setProperty('--font-scale', String(option.scale));
  document.documentElement.dataset.fontScale = option.id;
}

export function saveFontScaleLevel(level: FontScaleLevel): void {
  try {
    window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, level);
  } catch {
    // Ignore storage quota or privacy errors
  }
  applyFontScale(level);
}

export function stepFontScale(current: FontScaleLevel, delta: -1 | 1): FontScaleLevel {
  const index = FONT_SCALE_OPTIONS.findIndex((opt) => opt.id === current);
  const safeIndex = index === -1 ? DEFAULT_INDEX : index;
  const nextIndex = Math.max(0, Math.min(FONT_SCALE_OPTIONS.length - 1, safeIndex + delta));
  return FONT_SCALE_OPTIONS[nextIndex].id;
}

export function useFontScale() {
  const [level, setLevel] = useState<FontScaleLevel>(() => loadFontScaleLevel());

  useEffect(() => {
    applyFontScale(level);
  }, [level]);

  const updateLevel = (next: FontScaleLevel) => {
    setLevel(next);
    saveFontScaleLevel(next);
  };

  const option = getFontScaleOption(level);
  const index = FONT_SCALE_OPTIONS.findIndex((opt) => opt.id === level);

  return {
    level,
    option,
    canDecrease: index > 0,
    canIncrease: index < FONT_SCALE_OPTIONS.length - 1,
    decrease: () => updateLevel(stepFontScale(level, -1)),
    increase: () => updateLevel(stepFontScale(level, 1)),
    reset: () => updateLevel('normal'),
    setLevel: updateLevel,
  };
}
