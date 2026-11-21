import { Stack } from './index.jsx';

export const Row = () => <Stack gap="4"><span>One</span><span>Two</span><span>Three</span></Stack>;
export const Column = () => <Stack dir="col" gap="2" align="stretch"><span>One</span><span>Two</span></Stack>;
export const BetweenWrapped = () => <Stack justify="between" wrap><span>Left</span><span>Right</span></Stack>;
export const FixedHeight = () => <Stack dir="col" height="120px"><span>Scrolls inside a fixed height</span></Stack>;
