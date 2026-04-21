import React from "react";
import { isFlagged } from "../constants/disallowedSites";

export default function TopWebsites({ data, totalActivities }) {
  if (!data || data.length === 0) return <div>No data available.</div>;

  const maxVisits = data[0].visits;

  return (
    <div className="table-container">
      <table className="custom-table" style={{ textAlign: "left" }}>
        <thead>
          <tr>
            <th className="col-left" style={{ width: '60px' }}>#</th>
            <th className="col-left">Domain</th>
            <th className="col-left">Visits</th>
            <th className="col-left">% of Total Visits</th>
            <th className="col-center">Social / Entertainment</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const domainName = row.website_domain.replace('https://', '').replace('http://', '').replace('www.', '').split('/')[0];
            const percentage = totalActivities > 0 ? ((row.visits / totalActivities) * 100).toFixed(0) : 0;
            const flagged = isFlagged(row.website_domain);
            
            return (
              <tr key={i}>
                <td className="col-left" style={{ color: "var(--text-muted)" }}>{i + 1}.</td>
                <td className="col-left domain-cell">
                  <img className="favicon" src={`https://www.google.com/s2/favicons?domain=${domainName}&sz=32`} alt="icon" />
                  <span style={{ color: flagged ? "var(--accent)" : "inherit", fontWeight: flagged ? 600 : 400 }}>
                    {domainName}
                  </span>
                </td>
                <td className="col-left">
                  <div className="bar-cell">
                    <div className="bar-bg" style={{ width: `${Math.min((row.visits / maxVisits) * 100, 100)}%` }}></div>
                    <span className="bar-text" style={{ paddingLeft: '8px' }}>{row.visits.toLocaleString()}</span>
                  </div>
                </td>
                <td className="col-left">
                  <div className="bar-cell">
                    <div className="bar-bg blue-fill" style={{ width: `${percentage}%` }}></div>
                    <span className="bar-text" style={{ paddingLeft: '8px', color: percentage > 12 ? 'white' : 'var(--text-main)' }}>{percentage}%</span>
                  </div>
                </td>
                <td className="col-center">
                  {flagged ? (
                    <span style={{ fontSize: "0.7rem", background: "var(--accent)", color: "white", padding: "0.15rem 0.5rem", borderRadius: "10px", fontWeight: 600 }}>
                      ⚠ Restricted
                    </span>
                  ) : (
                    <span style={{ fontSize: "0.7rem", color: "var(--muted)" }}>Allowed</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}