import React from "react";
import { isFlagged } from "../constants/disallowedSites";

export default function StudentSummary({ summary, username }) {
  if (!summary) return null;

  const topFlagged = isFlagged(summary.top_domain);

  const stats = [
    { label: "Total Visits", value: Number(summary.total_visits).toLocaleString(), color: "#2C687B" },
    { label: "Unique Sites", value: Number(summary.unique_sites).toLocaleString(), color: "#8CC7C4" },
    { label: "Active Days", value: summary.active_days, color: "#2C687B" },
    { label: "First Seen", value: summary.first_seen || "—", color: "#6b9aaa" },
    { label: "Last Seen", value: summary.last_seen || "—", color: "#6b9aaa" },
    {
      label: "Top Domain",
      value: summary.top_domain || "—",
      color: topFlagged ? "#DB1A1A" : "#2C687B",
      badge: topFlagged ? "⚠ Disallowed" : null
    },
  ];

  return (
    <div className="panel" style={{ borderLeft: "4px solid #2C687B", marginBottom: "1.5rem" }}>
      <div className="panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span>Student Profile — User ID: {username}</span>
        <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>
          Viewing individual browsing history
        </span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem" }}>
        {stats.map(s => (
          <div key={s.label} style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
            <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {s.label}
            </span>
            <span style={{ fontSize: "1.1rem", fontWeight: 700, color: s.color, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {s.value}
              {s.badge && (
                <span style={{ fontSize: "0.68rem", background: "#fff0f0", color: "#DB1A1A", padding: "0.1rem 0.4rem", borderRadius: "4px", fontWeight: 600, border: "1px solid #fca5a5" }}>
                  {s.badge}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
