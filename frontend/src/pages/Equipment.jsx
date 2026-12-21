
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Equipment() {
    const { user } = useAuth();
    const isAdmin = user?.role === "admin";

    const [equipment, setEquipment] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const emptyForm = {
        name: "",
        assetTag: "",
        category: "",
        lab: "",
        location: "",
        status: "working",
        description: "",
    };

    const [form, setForm] = useState(emptyForm);

    const loadEquipment = async () => {
        try {
            const response = await API.get("/equipment");
            setEquipment(response.data.equipment || response.data);
            setError("");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load equipment.");
        }
    };

    useEffect(() => {
        loadEquipment();
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            if (editingId) {
                await API.put(`/equipment/${editingId}`, form);
                setMessage("Equipment updated successfully.");
            } else {
                await API.post("/equipment", form);
                setMessage("Equipment added successfully.");
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadEquipment();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to save equipment.");
        }
    };

    const handleEdit = (item) => {
        setEditingId(item._id);
        setForm({
            name: item.name || "",
            assetTag: item.assetTag || "",
            category: item.category || "",
            lab: item.lab || "",
            location: item.location || "",
            status: item.status || "working",
            description: item.description || "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this equipment?")) {
            return;
        }

        try {
            await API.delete(`/equipment/${id}`);
            setMessage("Equipment deleted successfully.");
            await loadEquipment();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete equipment.");
        }
    };

    const filteredEquipment = equipment.filter((item) =>
        `${item.name} ${item.assetTag} ${item.lab} ${item.category}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="dashboard">
            <aside className="sidebar">
                <h2>🧪 LabLedger</h2>
                <p className="side-label">WORKSPACE</p>
                <Link className="nav-item" to="/dashboard">▦ Overview</Link>
                <Link className="nav-active" to="/equipment">▣ Equipment Registry</Link>
                <Link className="nav-item" to="/issues">⚠ Issue Control</Link>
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
                        <h1>Equipment Registry</h1>
                    </div>
                    <span className="user-badge">{user?.role}</span>
                </header>

                {error && <div className="error-message">{error}</div>}
                {message && <p className="success-message">{message}</p>}

                {isAdmin && (
                    <section className="content-card equipment-form-card">
                        <h2>{editingId ? "Edit Equipment" : "Add New Equipment"}</h2>

                        <form className="equipment-form" onSubmit={handleSubmit}>
                            <input name="name" placeholder="Equipment name" value={form.name} onChange={handleChange} required />
                            <input name="assetTag" placeholder="Asset tag (e.g. LAB-PC-003)" value={form.assetTag} onChange={handleChange} required />
                            <input name="category" placeholder="Category" value={form.category} onChange={handleChange} required />
                            <input name="lab" placeholder="Lab name" value={form.lab} onChange={handleChange} required />
                            <input name="location" placeholder="Location (e.g. Table 03)" value={form.location} onChange={handleChange} required />

                            <select name="status" value={form.status} onChange={handleChange}>
                                <option value="working">Working</option>
                                <option value="faulty">Faulty</option>
                                <option value="maintenance">Maintenance</option>
                            </select>

                            <textarea name="description" placeholder="Equipment description" value={form.description} onChange={handleChange} />

                            <button type="submit">
                                {editingId ? "Update Equipment" : "Add Equipment"}
                            </button>

                            {editingId && (
                                <button type="button" className="cancel-btn" onClick={() => {
                                    setEditingId(null);
                                    setForm(emptyForm);
                                }}>
                                    Cancel Edit
                                </button>
                            )}
                        </form>
                    </section>
                )}

                <section className="content-card">
                    <div className="equipment-heading">
                        <div>
                            <h2>All Equipment ({filteredEquipment.length})</h2>
                            <p>Search and manage registered laboratory equipment.</p>
                        </div>
                        <input
                            className="search-input"
                            placeholder="Search equipment..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Asset Tag</th>
                                    <th>Category</th>
                                    <th>Lab</th>
                                    <th>Location</th>
                                    <th>Status</th>
                                    {isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEquipment.map((item) => (
                                    <tr key={item._id}>
                                        <td>{item.name}</td>
                                        <td>{item.assetTag}</td>
                                        <td>{item.category}</td>
                                        <td>{item.lab}</td>
                                        <td>{item.location}</td>
                                        <td>
                                            <span className={`status ${item.status}`}>{item.status}</span>
                                        </td>
                                        {isAdmin && (
                                            <td>
                                                <button className="small-btn" onClick={() => handleEdit(item)}>Edit</button>
                                                <button className="small-btn delete-btn" onClick={() => handleDelete(item._id)}>Delete</button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {filteredEquipment.length === 0 && (
                                    <tr>
                                        <td colSpan={isAdmin ? 7 : 6}>No equipment found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Equipment;
