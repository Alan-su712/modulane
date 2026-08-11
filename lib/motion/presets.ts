import type { Transition } from "motion/react";

export type MotionPreset = "micro" | "menu" | "control" | "panel" | "drawer" | "layout" | "hero" | "spatialFocus";

export const motionPresets: Record<MotionPreset, Transition> = {
  micro: { type: "spring", visualDuration: 0.18, bounce: 0.02 },
  menu: { type: "tween", duration: 0.22, ease: [0.16, 1, 0.3, 1] },
  control: { type: "spring", visualDuration: 0.25, bounce: 0.035 },
  panel: { type: "spring", visualDuration: 0.32, bounce: 0.025 },
  drawer: { type: "spring", visualDuration: 0.36, bounce: 0.025 },
  layout: { type: "spring", visualDuration: 0.34, bounce: 0.025 },
  hero: { type: "spring", visualDuration: 0.42, bounce: 0.02 },
  spatialFocus: { type: "tween", duration: 0.58, ease: [0.16, 1, 0.3, 1] },
};

export function getMotionPreset(name: MotionPreset, reduceMotion: boolean | null): Transition {
  return reduceMotion ? { duration: 0 } : motionPresets[name];
}
