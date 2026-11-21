import { MarkdownDoc } from './index.jsx';

const src = '# Title\n\nSome *prose* with `code`.\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n- one\n- two\n\n```mermaid\nflowchart LR\n  A --> B\n```\n\nAfter the diagram.';
export const WithTableAndDiagram = () => <MarkdownDoc source={src} label="Sample" />;
