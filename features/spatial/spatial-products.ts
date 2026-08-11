import { products } from "../../lib/catalog/products";
import type { Product, ProductSlug } from "../../lib/catalog/types";

type Vector3Tuple = [number, number, number];
type SpatialSlug = Exclude<ProductSlug, "all-access-bundle">;
export type SpatialFocusProfile = { position: Vector3Tuple; target: Vector3Tuple };

export type SpatialModuleType = "launch" | "metrics" | "ai" | "developer" | "fintech" | "admin";

export type SpatialProduct = Product & {
  accent: string;
  moduleType: SpatialModuleType;
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  size: Vector3Tuple;
  focus: SpatialFocusProfile;
  slug: SpatialSlug;
};

export const spatialOverview = {
  position: [0, 2.35, 12.6] as Vector3Tuple,
  target: [0, 0.45, -0.45] as Vector3Tuple,
};

const spatialConfig: Record<SpatialSlug, Pick<SpatialProduct, "accent" | "moduleType" | "position" | "rotation" | "size" | "focus">> = {
  "saas-launch-kit": { accent: "#b7cfba", moduleType: "launch", position: [-4.75, 0.25, -1.65], rotation: [0.05, 0.42, -0.04], size: [2.25, 1.45, 0.22], focus: { position: [-4.25, 0.55, 5.1], target: [-4.75, 0.25, -1.65] } },
  "metric-dashboard": { accent: "#2e744e", moduleType: "metrics", position: [-2.9, 0.68, -0.42], rotation: [-0.02, 0.24, 0.02], size: [2.55, 1.55, 0.24], focus: { position: [-2.65, 0.9, 6.4], target: [-2.9, 0.68, -0.42] } },
  "ai-startup-kit": { accent: "#5f9ca1", moduleType: "ai", position: [-0.95, 0.98, 0.3], rotation: [0.02, 0.07, -0.015], size: [2.35, 1.6, 0.24], focus: { position: [-0.85, 1.12, 6.85], target: [-0.95, 0.98, 0.3] } },
  "developer-tool-kit": { accent: "#65736a", moduleType: "developer", position: [1.08, 0.95, 0.27], rotation: [-0.02, -0.08, 0.015], size: [2.45, 1.48, 0.26], focus: { position: [0.98, 1.08, 6.85], target: [1.08, 0.95, 0.27] } },
  "fintech-launch": { accent: "#43858b", moduleType: "fintech", position: [3.02, 0.65, -0.48], rotation: [0.03, -0.25, -0.02], size: [2.3, 1.5, 0.23], focus: { position: [2.7, 0.85, 6.35], target: [3.02, 0.65, -0.48] } },
  "admin-workspace": { accent: "#c4bd98", moduleType: "admin", position: [4.78, 0.22, -1.72], rotation: [-0.04, -0.43, 0.04], size: [2.5, 1.42, 0.24], focus: { position: [4.25, 0.52, 5.1], target: [4.78, 0.22, -1.72] } },
};

export const spatialProducts: SpatialProduct[] = products
  .filter((product): product is Product & { slug: SpatialSlug } => product.kind === "single")
  .map((product) => ({ ...product, ...spatialConfig[product.slug] }));

export function getSpatialFallback({ webgl, hardwareConcurrency, viewportWidth = 1440 }: { webgl: boolean; hardwareConcurrency: number; viewportWidth?: number }) {
  return !webgl || hardwareConcurrency <= 2 || viewportWidth <= 700;
}
