import { useState } from 'react';
import { DiffToolbar } from './index.jsx';

const commits = [{ sha: 'a1b2c3d', title: 'Add stub' }, { sha: 'b2c3d4e', title: 'Cover retries' }];
export const Default = () => {
  const [mode, setMode] = useState('unified'); const [structural, setS] = useState(false); const [hide, setHide] = useState({ generated: true }); const [commit, setCommit] = useState(null);
  return <DiffToolbar mode={mode} onMode={setMode} structural={structural} onStructural={setS} hide={hide} onHide={(k, v) => setHide({ ...hide, [k]: v })} commits={commits} commit={commit} onCommit={setCommit} size={{ add: 98, del: 27, implAdd: 28, implDel: 10 }} files={3} />;
};
