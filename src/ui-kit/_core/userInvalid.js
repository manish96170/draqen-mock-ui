/** Wrap a handler so aria-invalid follows native `:user-invalid` (set only after interaction) or the state-driven `invalid` flag. */
export const withSync = (fn, invalid) => (e) => {
  let native = false;
  try { native = e.currentTarget.matches(':user-invalid'); } catch { /* Safari < 16.5 */ }
  e.currentTarget.setAttribute('aria-invalid', invalid || native ? 'true' : 'false');
  fn?.(e);
};
