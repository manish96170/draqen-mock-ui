import { ReviewStepper } from './index.jsx';

const steps = [{ id: 'a', n: 1, title: 'Product and plan', blurb: 'What and why', done: 2, total: 5 }, { id: 'b', n: 2, title: 'UX mock', done: 3, total: 3 }];
export const ReviewOrder = () => <ReviewStepper label="Review order" steps={steps} onSelect={() => {}} />;
export const DemoTour = () => <ReviewStepper label="Demo" orientation="vertical" steps={[{ id: 1, n: 1, time: '0:00', title: 'Shell and keyboard', blurb: 'Press Mod+K' }]} />;
