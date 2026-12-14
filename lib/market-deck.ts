/** Shared geometry for the retained web/native discovery cards. */
export const MARKET_DECK = { inset: 12, rearInset: 4, top: 8, gap: 56, bottom: 8, duration: 360, compactHeight: 240, compactTextScale: 1.3, dragSlop: 8, liftThreshold: 48, liftTravel: 112 } as const;
export const MARKET_DECK_STOPS = [0, 0.5, 1];

/** The exposed edge lifts toward the content, regardless of the current view. */
export function marketDeckLift(dx: number, dy: number) {
 return -dy > Math.abs(dx) * 1.3 ? -dy : 0;
}
export function marketDeckFrames(width: number, gap: number = MARKET_DECK.gap) {
 const rearScale = Math.max(1, (width - MARKET_DECK.rearInset * 2) / Math.max(1, width - MARKET_DECK.inset * 2));
 const shift = Math.min(42, width * 0.075);
 return {
  map: { x: [0, -shift, 0], y: [0, -6, gap], scale: [1, 0.97, rearScale], rotate: [0, -1, 0] },
  products: { x: [0, shift, 0], y: [gap, 12, 0], scale: [rearScale, 0.97, 1], rotate: [0, 1, 0] },
 };
}
function interpolate(values: number[], progress: number) {
 const p = Math.max(0, Math.min(1, progress)), segment = p < 0.5 ? 0 : 1;
 return values[segment] + (values[segment + 1] - values[segment]) * (p * 2 - segment);
}
export function marketDeckTransforms(progress: number, width: number, gap: number = MARKET_DECK.gap) {
 const frames = marketDeckFrames(width, gap);
 const transform = (frame: typeof frames.map) => `translate(${interpolate(frame.x, progress)}px, ${interpolate(frame.y, progress)}px) scaleX(${interpolate(frame.scale, progress)}) rotate(${interpolate(frame.rotate, progress)}deg)`;
 return { map: transform(frames.map), products: transform(frames.products) };
}
