export const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Shared with the 3D loop without re-rendering React every frame.
export const rig = {
  xray: 0, // 0 solid → 1 blueprint (scanner position follows it)
  active: null, // hotspot id in focus
}
