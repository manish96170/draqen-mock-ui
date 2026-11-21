import { useState } from 'react';
import { LayerContext, CapabilityContext } from './_core/layers.jsx';
import { cx } from './_core/cx.js';
import { LabelContext, useMergedLabels } from './_core/labels.jsx';

/**
 * Root of every Draqen tree: theme/density/contrast attributes + portal layer.
 * @param {{theme?:'light'|'dark', density?:'compact'|'comfortable', contrast?:'more'|'', vars?:object, capabilities?:object, labels?:Record<string,string>, dir?:'ltr'|'rtl', className?:string, style?:object, children?:any}} props
 */
export function UiKitRoot({ theme = 'light', density = 'compact', contrast = '', vars, capabilities, labels, dir, className, style, children }) {
  const [layer, setLayer] = useState(null);
  const merged = useMergedLabels(labels);
  const inner = (
    <LayerContext.Provider value={layer}><LabelContext.Provider value={merged}>{children}</LabelContext.Provider></LayerContext.Provider>
  );
  return (
    <div className={cx('dq-root', className)} data-theme={theme} data-density={density}
      data-contrast={contrast || undefined} dir={dir} style={{ ...vars, ...style }}>
      {capabilities ? <CapabilityContext.Provider value={capabilities}>{inner}</CapabilityContext.Provider> : inner}
      <div className="dq-layers" ref={setLayer} />
    </div>
  );
}
