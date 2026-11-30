export default function SiteFooter({ settings }) {
  if (!settings.footer1 && !settings.footer2) return null;
  return (
    <footer className="site-footer">
      {settings.footer1 && <div className="f1">{settings.footer1}</div>}
      {settings.footer2 && <div className="f2">{settings.footer2}</div>}
    </footer>
  );
}
