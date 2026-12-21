
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Analytics() {
  const { user } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [eqRes, issueRes] = await Promise.all([
          API.get("/equipment"),
          API.get("/issues"),
        ]);
        setEquipment(eqRes.data.equipment || eqRes.data || []);
        setIssues(issueRes.data.issues || issueRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load analytics.");
      }
    };
    load();
  }, []);

  const countEquipment = (status) =>
    equipment.filter((item) => item.status === status).length;

  const countIssues = (status) =>
    issues.filter((item) => item.status === status).length;

  const resolved = countIssues("resolved");
  const active = issues.length - resolved;
  const percentage = issues.length
    ? Math.round((resolved / issues.length) * 100)
    : 0;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>🧪 LabLedger</h2>
        <p className="side-label">WORKSPACE</p>
        <Link className="nav-item" to="/dashboard">▦ Overview</Link>
        <Link className="nav-item" to="/equipment">▣ Equipment Registry</Link>
        <Link className="nav-item" to="/issues">⚠ Issue Control</Link>
        <Link className="nav-active" to="/analytics">▤ Analytics</Link>
        <div className="sidebar-bottom">
          <p>{user?.name}</p>
          <span>{user?.role}</span>
          <Link className="logout-btn" to="/dashboard">Back to Dashboard</Link>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <p className="side-label">LABORATORY MANAGEMENT</p>
            <h1>Analytics & Reports</h1>
          </div>
          <span className="user-badge">{user?.role}</span>
        </header>

        {error && <div className="error-message">{error}</div>}

        <section className="stats-grid">
          <div className="stat-card"><span>Total Equipment</span><h2>{equipment.length}</h2></div>
          <div className="stat-card"><span>Working</span><h2 className="green">{countEquipment("working")}</h2></div>
          <div className="stat-card"><span>Faulty</span><h2 className="red">{countEquipment("faulty")}</h2></div>
          <div className="stat-card"><span>Maintenance</span><h2 className="yellow">{countEquipment("maintenance")}</h2></div>
          <div className="stat-card"><span>Total Issues</span><h2>{issues.length}</h2></div>
          <div className="stat-card"><span>Active Issues</span><h2>{active}</h2></div>
          <div className="stat-card"><span>Resolved Issues</span><h2 className="green">{resolved}</h2></div>
        </section>

        <section className="content-card">
          <h2>Equipment Status Distribution</h2>
          {["working", "faulty", "maintenance"].map((status) => {
            const count = countEquipment(status);
            const percent = equipment.length
              ? (count / equipment.length) * 100
              : 0;

            return (
              <div className="analytics-row" key={status}>
                <div className="analytics-label">
                  <span>{status}</span>
                  <strong>{count}</strong>
                </div>
                <div className="analytics-track">
                  <div
                    className={`analytics-fill ${status}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        <section className="content-card">
          <h2>Issue Resolution Progress</h2>
          <h1 className="green">{percentage}%</h1>
          <p>{resolved} of {issues.length} issues resolved.</p>
          <div className="analytics-track">
            <div className="analytics-fill working" style={{ width: `${percentage}%` }} />
          </div>
          <p className="analytics-note">
            These reports are calculated from the current equipment and issue records.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Analytics;
