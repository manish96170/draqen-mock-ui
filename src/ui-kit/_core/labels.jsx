import { createContext, useContext, useMemo } from 'react';

/** English defaults for the strings the kit renders itself. The app overrides them (translated) through <UiKitRoot labels={...}>. */
export const KIT_LABELS = {
  close: 'Close',
  remove: 'Remove',
  search_placeholder: 'Search…',
  no_results: 'No results',
  search: 'Search',
  breadcrumb: 'Breadcrumb',
  primary: 'Primary',
  clear: 'Clear',
  reset: 'Reset',
  open_full: 'Open full page',
  set_date: 'Set date',
  show_more: 'Show more',
  copy: 'Copy',
  drop_files: 'Drop files or click to attach',
  rating: 'Rating',
  reorder: 'Reorder',
  moved_pos: '{item}: {n} of {total}', moved_col: '{item}: {column}', moved_grid: '{item}: column {x}, row {y}, {w} by {h}',
  moved_tree: '{item} under {parent}', moved_root: '{item}: top level', moved_date: '{item}: {start} to {end}',
  no_permission: 'You do not have permission',
  exit_tv: 'Exit TV mode',
  no_milestones: 'No milestones yet',
  overdue: 'Overdue',
  nothing_to_show: 'Nothing to show',
  changes: 'Changes',
  query: 'Query',
  preview: 'Preview',
  over_capacity: 'Over capacity',
  search_settings: 'Search settings',
  settings: 'Settings',
  no_settings: 'No settings match',
  add_text_condition: 'Add text condition',
  filter: 'Filter',
  unread: 'Unread',
  back: 'Back', next: 'Next', finish: 'Finish', steps: 'Steps', sections: 'Sections', properties: 'Properties', review_changes: 'Review changes',
};

export const LabelContext = createContext(KIT_LABELS);
export const useKitLabels = () => useContext(LabelContext);
export const useMergedLabels = (labels) => useMemo(() => ({ ...KIT_LABELS, ...labels }), [labels]);
