import { useEffect, useRef } from "react";

const CONTENT = {
  terms: [
    "These terms govern your use of the Krishna Photography website and services.",
    "All photographs remain the property of Krishna Photography or the relevant client and may not be reproduced, edited or resold without written permission.",
    "Session and event bookings are confirmed upon payment of the retainer. The retainer is non-refundable but is transferable to a new date with at least 14 days notice.",
    "Deliveries are provided digitally via private online gallery. Physical products are shipped with tracking once fully paid."
  ],
  privacy: [
    "We only collect the information you give us through the contact form: name, email, event date and message.",
    "Your details are used solely to respond to your inquiry and prepare a quote. We never sell or share your data with third parties.",
    "This site does not use advertising trackers. Basic, privacy-friendly analytics may be used to improve performance.",
    "You may request deletion of your data at any time by emailing hello@krishnaphotography.in."
  ]
};

export default function Modal({ kind, onClose }) {
  const rootRef = useRef(null);
  const open = Boolean(kind);

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector(".modal-close")?.focus();
  }, [open]);

  const body = open ? CONTENT[kind] : [];

  return (
    <div
      className={`modal ${open ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={kind}
      ref={rootRef}
    >
      <div className="modal-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="modal-card">
        <button className="modal-close" onClick={onClose} aria-label={`Close ${kind}`}>
          ✕
        </button>
        <h3 className="modal-title">{open ? kind[0].toUpperCase() + kind.slice(1) : ""}</h3>
        <div className="modal-body">
          {body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
