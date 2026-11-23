import './styles.css';

/**
 * Personal preferences content column. The side navigation comes from the settings shell (src/pages/settings-shell), not from here.
 * @param {{title:string, description?:string, children:any}} props
 */
export function PreferencesPage({ title, description, children }) {
  return (
    <div className="dq-prefs">
      <header><h1 className="dq-prefs__title">{title}</h1>{description && <p className="dq-prefs__desc">{description}</p>}</header>
      {children}
    </div>
  );
}
