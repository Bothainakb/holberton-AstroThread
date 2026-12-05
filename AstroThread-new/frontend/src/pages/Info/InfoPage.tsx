import { HomeInfo } from "../../components/HomeInfo/HomeInfo";
import logo from "../../assets/brand/astrothread-logo.svg";
import "./InfoPage.css";

export function InfoPage() {
  return (
    <main className="info-page">
      <nav className="info-page__navigation" aria-label="Main navigation">
        <a href="/" className="info-page__brand" aria-label="AstroThread Home">
          <img src={logo} alt="" className="info-page__logo" />
          <span>AstroThread</span>
        </a>
      </nav>

      <HomeInfo />
    </main>
  );
}
