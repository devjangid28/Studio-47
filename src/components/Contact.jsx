import { useState } from "react";
import { SITE } from "../data/content.js";

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", type: "Wedding", date: "", message: "" });

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <section className="section" id="contact" aria-label="Contact">
      <div className="section-head">
        <span className="section-num">05 — Contact</span>
        <h2 className="section-title">Inquire</h2>
      </div>

      <div className="ct-grid">
        <div className="ct-info">
          <p>
            Tell me about your day, your project or your idea. I reply to every
            inquiry within 48 hours.
          </p>
          <ul className="ct-list">
            <li>
              <span className="lab">Email</span>
              {SITE.email}
            </li>
            <li>
              <span className="lab">Based in</span>
              {SITE.location} — {SITE.sub}
            </li>
            <li>
              <span className="lab">Social</span>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                Instagram ↗
              </a>
            </li>
          </ul>
        </div>

        <form className="ct-form" onSubmit={submit}>
          <div className="ct-row">
            <div className="field">
              <label htmlFor="ct-name">Name</label>
              <input id="ct-name" name="name" required value={form.name} onChange={update} />
            </div>
            <div className="field">
              <label htmlFor="ct-email">Email</label>
              <input id="ct-email" name="email" type="email" required value={form.email} onChange={update} />
            </div>
          </div>

          <div className="ct-row">
            <div className="field">
              <label htmlFor="ct-type">I'm interested in</label>
              <select id="ct-type" name="type" value={form.type} onChange={update}>
                <option>Wedding</option>
                <option>Engagement</option>
                <option>Commercial</option>
                <option>Editorial</option>
                <option>Something else</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="ct-date">Date (optional)</label>
              <input id="ct-date" name="date" type="date" value={form.date} onChange={update} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="ct-msg">Message</label>
            <textarea id="ct-msg" name="message" required value={form.message} onChange={update} />
          </div>

          <button type="submit" className="lab ct-submit">Send inquiry</button>

          {sent ? (
            <p className="ct-note ok" role="status">
              Thank you — your inquiry has been noted. I'll be in touch within 48 hours.
            </p>
          ) : (
            <p className="ct-note">No spam, ever. Your details stay private.</p>
          )}
        </form>
      </div>
    </section>
  );
}
