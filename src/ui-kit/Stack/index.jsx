import { cx } from '../_core/cx.js';
import './styles.css';

/**
 * Layout primitive: flex row/column with token gaps. Pages use it instead of inline styles.
 * @param {{dir?:'row'|'col', gap?:'1'|'2'|'3'|'4'|'5'|'6', wrap?:boolean, align?:'start'|'center'|'end'|'stretch', justify?:'start'|'between'|'end', grow?:boolean, height?:string, as?:any, className?:string, children?:any} & Record<string, any>} props
 */
export function Stack({ dir = 'row', gap = '3', wrap, align = 'center', justify = 'start', grow, height, as: As = 'div', className, style, children, ...rest }) {
  return (
    <As className={cx('dq-stack', `dq-stack--${dir}`, `dq-stack--g${gap}`, `dq-stack--a-${align}`, `dq-stack--j-${justify}`, wrap && 'dq-stack--wrap', grow && 'dq-stack--grow', className)}
      style={height ? { height, ...style } : style} {...rest}>{children}</As>
  );
}
