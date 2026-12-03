import { PRICING } from "../data/content.js";

export default function Pricing({ onNavigate }) {
  return (
    <section className="section" id="pricing" aria-label="Pricing">
      <div className="section-head">
        <span className="section-num">04 — Pricing</span>
        <h2 className="section-title">Collections &amp; packages</h2>
        <p className="section-sub">
          Every project is scoped individually. The numbers below are a starting
          point — say hello and we will shape something for you.
        </p>
      </div>

      <div className="pr-grid">
        {PRICING.map((tier) => (
          <div key={tier.name} className={`pr-card ${tier.featured ? "is-featured" : ""}`}>
            <h3 className="pr-name">{tier.name}</h3>
            <div className="pr-price">
              {tier.price} <span className="pr-unit">{tier.unit}</span>
            </div>
            <ul className="pr-features">
              {tier.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <button
              className="lab ct-submit"
              onClick={() => onNavigate("contact")}
            >
              {tier.cta}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
