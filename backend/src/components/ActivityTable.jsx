import React, { useState, useMemo } from "react";
import { isFlagged } from "../constants/disallowedSites";

export default function ActivityTable({ data }) {
  const [showAll, setShowAll] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "day_of_month", direction: "desc" });

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const processedData = useMemo(() => {
    let filtered = data.filter((item) => {
      const searchStr = `${item.username} ${item.website_domain} ${item.day_of_month}`.toLowerCase();
      return searchStr.includes(searchTerm.toLowerCase());
    });

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }
    return filtered;
  }, [data, searchTerm, sortConfig]);

  const exportToCSV = () => {
    const headers = ["#", "Username", "Website", "Date"];
    const rows = processedData.map((row, i) => [
      i + 1,
      row.username,
      row.website_domain,
      row.day_of_month
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(e => e.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `browsing_history_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!data || data.length === 0) return <div style={{ color: "var(--text-muted)", padding: "1rem" }}>No data available.</div>;

  const displayedData = showAll ? processedData : processedData.slice(0, 10);

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return "↕";
    return sortConfig.direction === "asc" ? "↑" : "↓";
  };

  return (
    <div className="table-container">
      {/* Table Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", gap: "1rem", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1", minWidth: "200px", maxWidth: "400px" }}>
          <input
            type="text"
            placeholder="Live search by website or user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="custom-input"
            style={{ width: "100%", paddingLeft: "2.5rem" }}
          />
          <svg style={{ position: "absolute", left: "0.8rem", top: "50%", transform: "translateY(-50%)", color: "var(--muted)" }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </div>
        
        <button onClick={exportToCSV} className="btn-clear" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Export CSV
        </button>
      </div>

      <table className="custom-table" style={{ marginBottom: "1rem" }}>
        <thead>
          <tr>
            <th className="col-left" style={{ width: "50px" }}>#</th>
            <th className="col-left" onClick={() => handleSort("username")} style={{ cursor: "pointer" }}>
              Username {getSortIcon("username")}
            </th>
            <th className="col-left" onClick={() => handleSort("website_domain")} style={{ cursor: "pointer" }}>
              Website {getSortIcon("website_domain")}
            </th>
            <th className="col-left" onClick={() => handleSort("day_of_month")} style={{ cursor: "pointer" }}>
              Date {getSortIcon("day_of_month")}
            </th>
          </tr>
        </thead>
        <tbody>
          {displayedData.map((row, i) => {
            const rawDomain = row.website_domain || "";
            const href = rawDomain.startsWith("http") ? rawDomain : `https://${rawDomain}`;
            const flagged = isFlagged(rawDomain);
            
            return (
              <tr key={i} style={flagged ? { borderLeft: "4px solid var(--accent)", background: "rgba(219, 26, 26, 0.03)" } : {}}>
                <td className="col-left" style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>{i + 1}</td>
                <td className="col-left">
                  {row.username}
                  {flagged && <span style={{ marginLeft: "0.5rem", fontSize: "0.7rem", background: "var(--accent)", color: "white", padding: "0.1rem 0.3rem", borderRadius: "3px" }}>Flagged</span>}
                </td>
                <td className="col-left">
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <img 
                      src={`https://www.google.com/s2/favicons?domain=${rawDomain.replace(/^(https?:\/\/)?(www\.)?/, "").split("/")[0]}&sz=32`} 
                      alt="" 
                      style={{ width: "16px", height: "16px", borderRadius: "3px", flexShrink: 0 }} 
                    />
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: flagged ? "var(--accent)" : "var(--accent)",
                        fontWeight: flagged ? "600" : "400",
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        transition: "color 0.2s"
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.textDecoration = "underline";
                        e.currentTarget.style.color = "var(--ink-dark)";
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.textDecoration = "none";
                        e.currentTarget.style.color = "var(--accent)";
                      }}
                    >
                      {rawDomain}
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/>
                        <line x1="10" y1="14" x2="21" y2="3"/>
                      </svg>
                    </a>
                  </div>
                </td>
                <td className="col-left">{row.day_of_month}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {processedData.length > 10 && (
        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
          <button 
            className="btn-primary" 
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show Less" : `Show More (${processedData.length - 10} hidden)`}
          </button>
        </div>
      )}
      
      {processedData.length === 0 && (
        <div style={{ textAlign: "center", padding: "2rem", color: "var(--muted)" }}>
          No records found matching "{searchTerm}"
        </div>
      )}
    </div>
  );
}