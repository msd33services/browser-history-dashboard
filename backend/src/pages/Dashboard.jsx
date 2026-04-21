import React, { useState, useEffect } from "react";
import Filters from "../components/Filters";
import ActivityTable from "../components/ActivityTable";
import TopWebsites from "../components/TopWebsites";
import Pagination from "../components/Pagination";
import DailyChart from "../components/DailyChart";
import StudentSummary from "../components/StudentSummary";
import { getUsers, getActivities, getTopWebsites, getDailyActivity, getStudentSummary } from "../api/api";

// Returns Monday of the week containing `date`
function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun, 1=Mon...
  const diff = day === 0 ? -6 : 1 - day; // shift back to Monday
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Returns Sunday of the week containing `date`
function getWeekEnd(date) {
  const start = getWeekStart(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [activities, setActivities] = useState([]);
  const [topSites, setTopSites] = useState([]);
  const [dailyData, setDailyData] = useState([]);
  const [studentStats, setStudentStats] = useState(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // UI States
  const [isSticky, setIsSticky] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeTab, setActiveTab] = useState("overview"); // "overview" or "activity"
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    getUsers().then(res => setUsers(res.data));

    const handleScroll = () => {
      setIsSticky(window.scrollY > 10);
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle auto-refresh
  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchData();
        setLastUpdated(new Date());
      }, 30000); // 30 seconds
    }
    return () => clearInterval(interval);
  }, [autoRefresh, username, startDate, endDate, page]);

  const fetchData = () => {
    setLastUpdated(new Date());
    const sStr = startDate ? startDate.toISOString().split("T")[0] : "2023-01-01";
    const eStr = endDate ? endDate.toISOString().split("T")[0] : "2026-12-31";

    const params = {
      username: username || undefined,
      start_date: startDate ? startDate.toISOString().split("T")[0] : undefined,
      end_date: endDate ? endDate.toISOString().split("T")[0] : undefined,
      page,
      page_size: 50
    };

    getActivities(params).then(res => {
      setActivities(res.data.data);
      setTotalCount(res.data.count);
    });

    getTopWebsites({
      username: username || undefined,
      start_date: sStr,
      end_date: eStr,
      limit: 20
    }).then(res => setTopSites(res.data));

    getDailyActivity({
      username: username || undefined,
      start_date: sStr,
      end_date: eStr,
    }).then(res => setDailyData(res.data));

    if (username) {
      getStudentSummary(username).then(res => setStudentStats(res.data));
    } else {
      setStudentStats(null);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const handleWeekSelect = (weekDate) => {
    const mon = getWeekStart(weekDate);
    const sun = getWeekEnd(weekDate);
    setStartDate(mon);
    setEndDate(sun);
  };

  const analysisDays = startDate && endDate
    ? Math.max(1, Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1)
    : null;

  const topDomain = topSites.length > 0
    ? topSites[0].website_domain.replace('https://', '').replace('http://', '').replace('www.', '').split('/')[0]
    : 'N/A';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleApply = () => {
    setPage(1);
    fetchData();
    // If we're searching for a specific user, ensure we show their stats
    // No tab change needed necessarily, but Overview is good for first look
  };

  const handleHome = () => {
    setActiveTab("overview");
    setPage(1);
    fetchData();
  };

  return (
    <div className="container" style={{ paddingTop: 0 }}>
      
      {/* Sticky Header and Filters */}
      <header className={`sticky-header ${isSticky ? 'is-sticky' : ''}`}>
        <div className="header-row">
          <div style={{ display: "flex", flexDirection: "column", gap: "0.1rem" }}>
            <div className="app-title" style={{ fontSize: "1.1rem" }}>
              Student History Dashboard
            </div>
            <div className="app-title-subtitle" style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
              {analysisDays
                ? `${startDate.toLocaleDateString()} – ${endDate.toLocaleDateString()}`
                : "All time records"}
            </div>
          </div>
          <div className="header-right" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.4rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <label 
                style={{ 
                  fontSize: "0.72rem", 
                  fontWeight: 600, 
                  color: autoRefresh ? "var(--accent)" : "var(--muted)", 
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem"
                }}
              >
                <input 
                  type="checkbox" 
                  checked={autoRefresh} 
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                Live Refresh (30s)
              </label>
            </div>
            <div style={{ fontSize: "0.68rem", opacity: 0.8, color: "var(--muted)" }}>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          </div>
        </div>

        <div className="sticky-content">
          <Filters
            users={users}
            username={username} setUsername={setUsername}
            startDate={startDate} setStartDate={setStartDate}
            endDate={endDate} setEndDate={setEndDate}
            onWeekSelect={handleWeekSelect}
            onApply={handleApply}
            onHome={handleHome}
          />
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-nav">
        <button 
          className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          📊 Dashboard Overview
        </button>
        <button 
          className={`tab-btn ${activeTab === "activity" ? "active" : ""}`}
          onClick={() => setActiveTab("activity")}
        >
          📄 Detailed Activity 
          <span className="tab-badge">{totalCount > 0 ? totalCount.toLocaleString() : 0}</span>
        </button>
      </nav>

      {/* Conditional Content Rendering */}
      {activeTab === "overview" ? (
        <div className="tab-fade-in">
          {/* Summary Cards */}
          <div className="cards-grid">
            <div className="summary-card">
              <div className="card-icon" style={{ background: '#FFF6F6', color: '#DB1A1A' }}>👣</div>
              <div className="card-content">
                <span className="card-label">Total Visits</span>
                <span className="card-value">{totalCount > 0 ? totalCount.toLocaleString() : "..."}</span>
              </div>
            </div>
            <div className="summary-card">
              <div className="card-icon" style={{ background: '#edf7f7', color: '#2C687B' }}>🏢</div>
              <div className="card-content">
                <span className="card-label">Top Domain</span>
                <span className="card-value">{topDomain}</span>
              </div>
            </div>
            <div className="summary-card">
              <div className="card-icon" style={{ background: '#edf7f7', color: '#8CC7C4' }}>🕓</div>
              <div className="card-content">
                <span className="card-label">Daily Avg</span>
                <span className="card-value">
                  {analysisDays && analysisDays > 0
                    ? (totalCount / analysisDays).toFixed(1)
                    : totalCount > 0 ? (totalCount / 365).toFixed(1) : "..."}
                </span>
              </div>
            </div>
            <div className="summary-card">
              <div className="card-icon" style={{ background: '#FFF6F6', color: '#DB1A1A' }}>👥</div>
              <div className="card-content">
                <span className="card-label">Total Users</span>
                <span className="card-value">{users.length}</span>
              </div>
            </div>
          </div>

          {/* Conditional Student Summary */}
          {username && studentStats && (
            <StudentSummary summary={studentStats} username={username} />
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "1.5rem" }}>
            {/* Leaderboard Table */}
            <div className="panel" style={{ marginBottom: 0 }}>
              <div className="panel-header">Domain Leaderboard</div>
              <TopWebsites data={topSites} totalActivities={totalCount} />
            </div>

            {/* Activity Trends panel */}
            <div className="panel" style={{ marginBottom: 0 }}>
              <div className="panel-header">Activity Trends</div>
              <div style={{ height: "300px" }}>
                <DailyChart data={dailyData} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="tab-fade-in">
           {/* Detailed Activity Log */}
           <div className="panel">
            <div className="panel-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>Detailed Browsing History</span>
              {username && <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "none" }}>Filtering User ID: {username}</span>}
            </div>
            <ActivityTable data={activities} />
            <Pagination page={page} setPage={setPage} total={totalCount} />
          </div>
        </div>
      )}

      <footer style={{ textAlign: "center", padding: "2rem 1rem", color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "2rem" }}>
        &copy; 2026 Student History Dashboard | Professional Teacher Edition
      </footer>

      {/* Floating Back to Top Button */}
      <button 
        className={`back-to-top ${showScrollTop ? 'visible' : ''}`} 
        onClick={scrollToTop}
        title="Go to top"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      </button>
    </div>
  );
}