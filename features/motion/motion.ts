export type MotionSettings = {
  enabled: boolean;
  fast: number;
  base: number;
  slow: number;
};

export function getMotionSettings(reduced: boolean): MotionSettings {
  if (reduced) return { enabled: false, fast: 0, base: 0, slow: 0 };

  return { enabled: true, fast: 120, base: 180, slow: 280 };
}
