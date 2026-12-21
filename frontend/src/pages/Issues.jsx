
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Issues() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [equipment, setEquipment] = useState([]);
  const [issues, setIssues] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [equipmentRes, issueRes] = await Promise.all([
        API.get("/equipment"),
        API.get("/issues"),
      ]);

      setEquipment(equipmentRes.data.equipment || equipmentRes.data || []);
      setIssues(issueRes.data.issues || issueRes.data || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load issues.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const reportIssue = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await API.post("/issues", {
        title,
        description,
        equipment: equipmentId,
        priority,
      });

      setTitle("");
      setDescription("");
      setEquipmentId("");
      setPriority("medium");
      setMessage("Issue reported successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to report issue.");
    }
  };

  const updateIssue = async (id, status, priorityValue) => {
    setError("");
    setMessage("");

    try {
      await API.put(`/issues/${id}`, {
        status,
        priority: priorityValue,
        ...(status === "resolved"
          ? { resolutionNote: "Issue resolved by administrator." }
          : {}),
      });

      setMessage("Issue updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update issue.");
    }
  };

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>🧪 LabLedger</h2>
        <p className="side-label">WORKSPACE</p>
        <Link className="nav-item" to="/dashboard">▦ Overview</Link>
        <Link className="nav-item" to="/equipment">▣ Equipment Registry</Link>
        <Link className="nav-active" to="/issues">⚠ Issue Control</Link>
        <Link className="nav-item" to="/analytics">▤ Analytics</Link>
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
            <h1>Issue Control Room</h1>
          </div>
          <span className="user-badge">{user?.role}</span>
        </header>

        {error && <div className="error-message">{error}</div>}
        {message && <p className="success-message">{message}</p>}

        {!isAdmin && (
          <section className="content-card">
            <h2>Report a Laboratory Issue</h2>
            <form className="equipment-form" onSubmit={reportIssue}>
              <input
                placeholder="Issue title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <select
                value={equipmentId}
                onChange={(e) => setEquipmentId(e.target.value)}
                required
              >
                <option value="">Select equipment</option>
                {equipment.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name} - {item.assetTag}
                  </option>
                ))}
              </select>

              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="critical">Critical Priority</option>
              </select>

              <textarea
                placeholder="Describe the problem..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              <button type="submit">Submit Issue Report</button>
            </form>
          </section>
        )}

        <section className="content-card">
          <h2>{isAdmin ? "All Reported Issues" : "My Reported Issues"} ({issues.length})</h2>

          {loading ? (
            <p>Loading issues...</p>
          ) : issues.length === 0 ? (
            <p>No issues found.</p>
          ) : (
            <div className="issue-list">
              {issues.map((issue) => (
                <article className="issue-card" key={issue._id}>
                  <div className="issue-card-heading">
                    <div>
                      <h3>{issue.title}</h3>
                      <p>{issue.equipment?.name || "Equipment"} · {issue.equipment?.assetTag || ""}</p>
                    </div>
                    <span className={`status ${issue.status === "resolved" ? "working" : issue.status === "in-progress" ? "maintenance" : "faulty"}`}>
                      {issue.status}
                    </span>
                  </div>

                  <p className="issue-description">{issue.description}</p>
                  <p className="issue-meta">
                    Priority: <strong>{issue.priority}</strong>
                    {isAdmin && issue.reportedBy?.name
                      ? ` · Reported by: ${issue.reportedBy.name}`
                      : ""}
                  </p>

                  {isAdmin && (
                    <div className="issue-actions">
                      <select
                        value={issue.status}
                        onChange={(e) =>
                          updateIssue(issue._id, e.target.value, issue.priority)
                        }
                      >
                        <option value="reported">Reported</option>
                        <option value="assigned">Assigned</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>

                      <select
                        value={issue.priority}
                        onChange={(e) =>
                          updateIssue(issue._id, issue.status, e.target.value)
                        }
                      >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  )}

                  {issue.resolutionNote && (
                    <p className="resolution-note">
                      Resolution: {issue.resolutionNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Issues;
