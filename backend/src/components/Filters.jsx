import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function Filters({
  users, username, setUsername,
  startDate, setStartDate,
  endDate, setEndDate,
  onWeekSelect, onApply,
  onHome
}) {
  const [weekDate, setWeekDate] = useState(null);

  const handleWeekChange = (date) => {
    setWeekDate(date);
    if (date) onWeekSelect(date);
  };

  const clearFilters = () => {
    setUsername("");
    setStartDate(null);
    setEndDate(null);
    setWeekDate(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onApply();
    }
  };

  const goHome = () => {
    clearFilters();
    // Use a small timeout to ensure state updates before applying
    setTimeout(() => {
      if (onHome) onHome();
      else onApply();
    }, 0);
  };

  return (
    <div className="filters-container">

      {/* Row 1: User + Date range */}
      <div className="filter-row" style={{ padding: "0.5rem 1.25rem" }}>
        <button onClick={goHome} className="btn-clear" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.3rem 0.6rem' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
          Home
        </button>

        <div className="input-group">
          <select 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            onKeyDown={handleKeyDown}
            className="custom-input"
            style={{ width: "130px" }}
          >
            <option value="">All Users</option>
            {users.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>

        <div className="input-group">
          <input
            type="number"
            value={username || ""}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
            className="custom-input"
            placeholder="User ID..."
            style={{ width: "100px" }}
          />
        </div>

        <div className="input-group">
          <DatePicker 
            selected={startDate} 
            onChange={setStartDate} 
            className="custom-input" 
            placeholderText="Start Date"
            style={{ width: "110px" }}
          />
        </div>

        <div className="input-group">
          <DatePicker 
            selected={endDate} 
            onChange={setEndDate} 
            className="custom-input" 
            placeholderText="End Date"
            style={{ width: "110px" }}
          />
        </div>

        <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
          <button onClick={clearFilters} className="btn-clear">Reset</button>
          <button onClick={onApply} className="btn-primary">Apply</button>
        </div>
      </div>

      {/* Row 2: Week picker - Collapsed/Slimmer */}
      <div className="filter-row" style={{ padding: "0.4rem 1.25rem", background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
        <div className="input-group">
          <label className="input-label" style={{ fontSize: "0.75rem" }}>Week:</label>
          <DatePicker
            selected={weekDate}
            onChange={handleWeekChange}
            onKeyDown={handleKeyDown}
            className="custom-input"
            placeholderText="Pick Week"
            dateFormat="yyyy-MM-dd"
            showWeekNumbers
            calendarStartDay={1}
            style={{ width: "110px" }}
          />
        </div>

        {weekDate && (
          <span style={{ fontSize: "0.75rem", color: "var(--accent)", fontWeight: 500 }}>
            {(() => {
              const d = new Date(weekDate);
              const day = d.getDay();
              const mon = new Date(d);
              mon.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
              const sun = new Date(mon);
              sun.setDate(mon.getDate() + 6);
              return `${mon.toLocaleDateString()} – ${sun.toLocaleDateString()}`;
            })()}
          </span>
        )}

        <button onClick={onApply} className="btn-primary" style={{ marginLeft: "auto", height: "28px", fontSize: "0.75rem" }}>Apply Week</button>
      </div>

    </div>
  );
}