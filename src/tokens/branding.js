/** Apply a workspace accent override (design-system 3.3, simplified ramp derivation). */
export function brandingVars(hex) {
  if (!hex) return {};
  return {
    '--dq-accent-9': hex,
    '--dq-accent-10': `color-mix(in oklab, ${hex} 88%, black)`,
    '--dq-accent-11': `color-mix(in oklab, ${hex} 75%, black)`,
    '--dq-accent-3': `color-mix(in oklab, ${hex} 12%, white)`,
    '--dq-accent-4': `color-mix(in oklab, ${hex} 18%, white)`,
  };
}
