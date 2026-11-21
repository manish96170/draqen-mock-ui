import { useMemo, useState } from 'react';
import { visibleFiles } from '../../ui-kit/DiffFileTree/index.jsx';
import { categorize, parseAttrs } from '../../ui-kit/AttrRules/index.jsx';
import { usePrefs } from '../../store/usePrefs.js';

/**
 * State of the Files tab: review categories from the repository's `.gitattributes` rules, hide filters, grouping, commit range filter,
 * layout, structural highlighting, selected file, and the files that survive the filters. Defaults come from the personal diff preferences.
 */
export function useFilesState(allFiles, viewed, initial = null, rules = '') {
  const [prefs] = usePrefs();
  const [hide, setHide] = useState({ test: prefs.hideTest, generated: prefs.hideGenerated, reviewed: prefs.hideReviewed });
  const [commit, setCommit] = useState(null);
  const [sel, setSel] = useState(initial);
  const [mode, setMode] = useState(prefs.diffLayout);
  const [structural, setStructural] = useState(prefs.structural);
  const [groupBy, setGroupBy] = useState('type');
  const parsed = useMemo(() => parseAttrs(rules), [rules]);
  const categorised = useMemo(() => allFiles.map((f) => ({ ...f, category: categorize(f.path, parsed) })), [allFiles, parsed]);
  const inRange = (f) => !commit || (f.commit >= commit.from && f.commit <= commit.to);
  const files = visibleFiles(categorised.filter(inRange), hide, viewed);
  const file = files.find((f) => f.path === sel) || files[0] || null;
  const step = (d) => { if (!files.length) return; const i = files.indexOf(file); setSel(files[(i + d + files.length) % files.length].path); };
  return { hide, setHide: (k, v) => setHide((h) => ({ ...h, [k]: v })), commit, setCommit, setSel, mode, setMode, structural, setStructural, groupBy, setGroupBy, all: categorised.filter(inRange), files, file, step };
}
