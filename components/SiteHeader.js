/* eslint-disable @next/next/no-img-element */
export default function SiteHeader({ settings, variant = 'check' }) {
  return (
    <header className={`site-header ${variant === 'result' ? 'result-header' : ''}`}>
      {settings.logo ? (
        <img className="site-logo" src={settings.logo} alt="Logo" />
      ) : (
        <div className="site-logo-placeholder">Logo I will<br />Enter</div>
      )}
      <h1 className="site-title">{settings.title}</h1>
      <p className="site-subtitle">{settings.subtitle}</p>
    </header>
  );
}
