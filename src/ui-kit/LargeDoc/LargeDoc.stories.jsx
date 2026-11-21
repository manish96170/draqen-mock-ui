import { LargeDoc } from './index.jsx';

const sample = ['# Big document', 'Intro paragraph.', ...Array.from({ length: 8 }, (_, i) => `## Section ${i + 1}\n\n${'Some text for the section. '.repeat(40)}\n\n| a | b |\n|---|---|\n| 1 | 2 |`)].join('\n\n');
export const TableOfContentsAndLazySections = () => <LargeDoc source={sample} label="Sample" />;
