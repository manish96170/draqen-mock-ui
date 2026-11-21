import { MermaidDiagram } from './index.jsx';

export const Flowchart = () => <MermaidDiagram label="Runtime" source={'flowchart LR\n  A[API] --> B[(DB)]\n  B --> C[Worker]\n  C -.-> D[DLQ]'} />;
export const Sequence = () => <MermaidDiagram label="Login" source={'sequenceDiagram\n  User->>API: sign in\n  API-->>User: session'} />;
export const SyntaxError = () => <MermaidDiagram label="Broken" source={'flowchart LR\n  A --> [[['} />;
