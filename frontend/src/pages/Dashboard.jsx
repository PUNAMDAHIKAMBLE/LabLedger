
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [equipment, setEquipment] = useState([]);
  const [issues, setIssues] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [equipmentRes, issueRes] = await Promise.all([
          API.get("/equipment"),
          API.get("/issues"),
        ]);

        setEquipment(
          equipmentRes.data.equipment || equipmentRes.data || []
        );
        setIssues(issueRes.data.issues || issueRes.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const working = equipment.filter((e) => e.status === "working").length;
  const faulty = equipment.filter((e) => e.status === "faulty").length;
  const maintenance = equipment.filter((e) => e.status === "maintenance").length;
  const activeIssues = issues.filter((i) => i.status !== "resolved").length;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>🧪 LabLedger</h2>
        <p className="side-label">WORKSPACE</p>

        <Link className="nav-active" to="/dashboard">▦ Overview</Link>
        <Link className="nav-item" to="/equipment">▣ Equipment Registry</Link>
        <Link className="nav-item" to="/issues">⚠ Issue Control</Link>
        <Link className="nav-item" to="/analytics">▤ Analytics</Link>

        <div className="sidebar-bottom">
          <p>{user?.name}</p>
          <span>{user?.role}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <p className="side-label">LABORATORY MANAGEMENT</p>
            <h1>Overview Dashboard</h1>
          </div>
          <span className="user-badge">{user?.name} · {user?.role}</span>
        </header>

        <section className="welcome-section">
          <h2>Welcome back, {user?.name}!</h2>
          <p>Here's what's happening in your laboratory today.</p>
        </section>

        {error && <div className="error-message">{error}</div>}

        {loading ? <p>Loading dashboard...</p> : (
          <>
            <section className="stats-grid">
              <div className="stat-card"><span>Total Equipment</span><h2>{equipment.length}</h2><small>Registered equipment</small></div>
              <div className="stat-card"><span>Working</span><h2 className="green">{working}</h2><small>Operational equipment</small></div>
              <div className="stat-card"><span>Faulty</span><h2 className="red">{faulty}</h2><small>Needs attention</small></div>
              <div className="stat-card"><span>Maintenance</span><h2 className="yellow">{maintenance}</h2><small>Under maintenance</small></div>
              <div className="stat-card"><span>Active Issues</span><h2>{activeIssues}</h2><small>Unresolved reports</small></div>
            </section>

            <section className="content-card">
              <div className="equipment-heading">
                <h2>Recent Equipment</h2>
                <Link to="/equipment">View all equipment →</Link>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Asset Tag</th><th>Lab</th><th>Status</th></tr></thead>
                  <tbody>
                    {equipment.slice(0, 5).map((item) => (
                      <tr key={item._id}>
                        <td>{item.name}</td><td>{item.assetTag}</td><td>{item.lab}</td>
                        <td><span className={`status ${item.status}`}>{item.status}</span></td>
                      </tr>
                    ))}
                    {equipment.length === 0 && <tr><td colSpan="4">No equipment registered.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="content-card">
              <div className="equipment-heading">
                <h2>Recent Issues</h2>
                <Link to="/issues">Open issue control →</Link>
              </div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Issue</th><th>Priority</th><th>Status</th></tr></thead>
                  <tbody>
                    {issues.slice(0, 5).map((issue) => (
                      <tr key={issue._id}>
                        <td>{issue.title}</td><td>{issue.priority}</td><td>{issue.status}</td>
                      </tr>
                    ))}
                    {issues.length === 0 && <tr><td colSpan="3">No issues reported.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
