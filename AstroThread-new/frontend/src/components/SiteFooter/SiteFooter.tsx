import "./SiteFooter.css";

interface SiteFooterProps {
  note?: string;
}

const DEFAULT_NOTE =
  "Searches astronomy and physics papers. Every result links to its original source.";



const FOOTER_LINKS = [
  { label: "About Us", href: "/AstroThread-Landing/index.html" },
  { label: "FAQ", href: "/info#faq" },
  { label: "Contact", href: "mailto:bothainaalaadana@gmail.com" },
];

export function SiteFooter({ note = DEFAULT_NOTE }: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__note">{note}</p>

        <div className="site-footer__bottom">
          <p className="site-footer__copyright">
            <small>&copy; {currentYear} AstroThread</small>
          </p>

          <nav className="site-footer__nav" aria-label="Footer">
            <ul className="site-footer__links">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a className="site-footer__link" href={link.href}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
