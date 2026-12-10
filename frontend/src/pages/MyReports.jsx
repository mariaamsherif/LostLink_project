
import { useEffect, useState } from "react";
import "./MyReports.css";

const API_URL = "http://localhost:3000/api/items";

const CATEGORIES = [
    "Electronics",
    "Bags",
    "Clothing",
    "Accessories",
    "Documents",
    "Other"
];

const toInputDate = (date) => new Date(date).toISOString().split("T")[0];

function MyReports({ onBack }) {
    const token = localStorage.getItem("token");

    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(Boolean(token));
    const [error, setError] = useState(
        token ? "" : "Please log in to see your reports."
    );
    const [notice, setNotice] = useState(null);

    // Search, filters and sorting
    const [search, setSearch] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState("newest");

    // Editing
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const showNotice = (type, text) => {
        setNotice({ type, text });
        setTimeout(() => setNotice(null), 4000);
    };

    // Load the user's reports
    useEffect(() => {
        if (!token) return;

        const fetchReports = async () => {
            try {
                const response = await fetch(`${API_URL}/mine`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load your reports.");
                }

                setReports(data.reports);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchReports();
    }, [token]);

    // Edit
    const startEdit = (report) => {
        setEditingId(report._id);
        setEditForm({
            title: report.title,
            description: report.description,
            category: report.category,
            location: report.location,
            date: toInputDate(report.date),
            photo: report.photo || "",
            status: report.status
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleEditChange = (e) => {
        setEditForm({ ...editForm, [e.target.name]: e.target.value });
    };

    const handleEditPhoto = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showNotice("error", "Please select an image file.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showNotice("error", "Image must be smaller than 5MB.");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setEditForm(prev => ({ ...prev, photo: reader.result }));
        };
        reader.readAsDataURL(file);
    };

    // Save edited report
    const saveEdit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);

            const response = await fetch(`${API_URL}/${editingId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(editForm)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update report.");
            }

            setReports(prev =>
                prev.map(r => (r._id === editingId ? data.report : r))
            );

            cancelEdit();
            showNotice(
                "success",
                "Report updated successfully. Potential matches were recalculated."
            );

        } catch (err) {
            showNotice("error", err.message);
        } finally {
            setSaving(false);
        }
    };

    // Delete
    const deleteReport = async (report) => {
        const confirmed = window.confirm(
            `Delete "${report.title}"? This cannot be undone.`
        );

        if (!confirmed) return;

        try {
            setDeletingId(report._id);

            const response = await fetch(`${API_URL}/${report._id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete report.");
            }

            setReports(prev => prev.filter(r => r._id !== report._id));
            showNotice("success", "Report deleted successfully.");

        } catch (err) {
            showNotice("error", err.message);
        } finally {
            setDeletingId(null);
        }
    };

    // Counts, search, filters and sorting
    const lostCount = reports.filter(r => r.reportType === "lost").length;
    const foundCount = reports.filter(r => r.reportType === "found").length;
    const activeCount = reports.filter(r => r.status === "active").length;
    const resolvedCount = reports.filter(r => r.status === "resolved").length;

    const visibleReports = reports
        .filter(r => r.title.toLowerCase().includes(search.toLowerCase()))
        .filter(r => typeFilter === "all" || r.reportType === typeFilter)
        .filter(r => statusFilter === "all" || r.status === statusFilter)
        .sort((a, b) => {
            const diff = new Date(a.createdAt) - new Date(b.createdAt);
            return sortOrder === "newest" ? -diff : diff;
        });

    // Loading screen
    if (loading) {
        return (
            <div className="myreports-page">
                <div className="myreports-loading">
                    <div className="myreports-spinner"></div>
                    Loading your reports...
                </div>
            </div>
        );
    }

    return (
        <div className="myreports-page">
            {onBack && (
                <button className="myreports-back" onClick={onBack}>
                    ← Back to Home
                </button>
            )}

            <div className="myreports-container">
                <div className="myreports-header">
                    <span className="myreports-eyebrow">
                        YOUR LOSTLINK DASHBOARD
                    </span>
                    <h1>Your Lost & Found Hub</h1>
                    <p>
                        Keep track of your reports, manage their progress,
                        and stay updated on your lost and found items.
                    </p>
                </div>

                {notice && (
                    <div className={`myreports-notice ${notice.type}`}>
                        {notice.text}
                    </div>
                )}

                {error ? (
                    <div className="myreports-error">{error}</div>
                ) : (
                    <>
                        <div className="myreports-stats">
                            <div className="myreports-stat">
                                <span>Total Reports</span>
                                <strong>{reports.length}</strong>
                            </div>

                            <div className="myreports-stat">
                                <span>Lost Items</span>
                                <strong>{lostCount}</strong>
                            </div>

                            <div className="myreports-stat">
                                <span>Found Items</span>
                                <strong>{foundCount}</strong>
                            </div>

                            <div className="myreports-stat">
                                <span>Active</span>
                                <strong>{activeCount}</strong>
                            </div>

                            <div className="myreports-stat">
                                <span>Resolved</span>
                                <strong>{resolvedCount}</strong>
                            </div>
                        </div>

                        <div className="myreports-toolbar">
                            <input
                                type="search"
                                placeholder="Search your reports..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                aria-label="Search by item name"
                            />

                            <select
                                value={typeFilter}
                                onChange={e => setTypeFilter(e.target.value)}
                                aria-label="Filter by report type"
                            >
                                <option value="all">All Reports</option>
                                <option value="lost">Lost Items</option>
                                <option value="found">Found Items</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={e => setStatusFilter(e.target.value)}
                                aria-label="Filter by status"
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="resolved">Resolved</option>
                            </select>

                            <select
                                value={sortOrder}
                                onChange={e => setSortOrder(e.target.value)}
                                aria-label="Sort reports"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                            </select>
                        </div>

                        {reports.length === 0 ? (
                            <div className="myreports-empty">
                                <div className="myreports-empty-icon">📦</div>
                                <h3>Your journey starts here!</h3>
                                <p>
                                    You haven't submitted any reports yet.
                                    Once you report a lost or found item,
                                    you'll be able to manage it here.
                                </p>
                            </div>
                        ) : visibleReports.length === 0 ? (
                            <div className="myreports-empty">
                                <div className="myreports-empty-icon">🔎</div>
                                <h3>No matching reports found</h3>
                                <p>
                                    Try changing your search or filters
                                    to find what you're looking for.
                                </p>
                            </div>
                        ) : (
                            <div className="myreports-list">
                                {visibleReports.map(report => (
                                    <article
                                        className="myreports-card"
                                        key={report._id}
                                    >
                                        {editingId === report._id ? (
                                            <form
                                                className="myreports-edit"
                                                onSubmit={saveEdit}
                                            >
                                                <h3>Edit Your Report</h3>
                                                <p>Update the information below.</p>

                                                <label>Item Name</label>
                                                <input
                                                    name="title"
                                                    value={editForm.title}
                                                    onChange={handleEditChange}
                                                    maxLength={100}
                                                    required
                                                />

                                                <label>Description</label>
                                                <textarea
                                                    name="description"
                                                    value={editForm.description}
                                                    onChange={handleEditChange}
                                                    required
                                                />

                                                <label>Category</label>
                                                <select
                                                    name="category"
                                                    value={editForm.category}
                                                    onChange={handleEditChange}
                                                    required
                                                >
                                                    {!CATEGORIES.includes(editForm.category) && (
                                                        <option value={editForm.category}>
                                                            {editForm.category}
                                                        </option>
                                                    )}

                                                    {CATEGORIES.map(c => (
                                                        <option key={c} value={c}>
                                                            {c}
                                                        </option>
                                                    ))}
                                                </select>

                                                <label>Location</label>
                                                <input
                                                    name="location"
                                                    value={editForm.location}
                                                    onChange={handleEditChange}
                                                    required
                                                />

                                                <label>Date</label>
                                                <input
                                                    type="date"
                                                    name="date"
                                                    value={editForm.date}
                                                    onChange={handleEditChange}
                                                    max={new Date().toISOString().split("T")[0]}
                                                    required
                                                />

                                                <label>Status</label>
                                                <select
                                                    name="status"
                                                    value={editForm.status}
                                                    onChange={handleEditChange}
                                                >
                                                    <option value="active">Active</option>
                                                    <option value="resolved">Resolved</option>
                                                </select>

                                                <label>Photo</label>

                                                {editForm.photo && (
                                                    <img
                                                        src={editForm.photo}
                                                        alt="Item preview"
                                                        className="myreports-preview"
                                                    />
                                                )}

                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleEditPhoto}
                                                />

                                                <div className="myreports-actions">
                                                    <button
                                                        type="submit"
                                                        className="myreports-save"
                                                        disabled={saving}
                                                    >
                                                        {saving ? "Saving..." : "Save Changes"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="myreports-cancel"
                                                        onClick={cancelEdit}
                                                        disabled={saving}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <>
                                                {report.photo ? (
                                                    <img
                                                        src={report.photo}
                                                        alt={report.title}
                                                        className="myreports-photo"
                                                    />
                                                ) : (
                                                    <div className="myreports-photo placeholder">
                                                        No photo available
                                                    </div>
                                                )}

                                                <div className="myreports-body">
                                                    <div className="myreports-tags">
                                                        <span className={`myreports-tag ${report.reportType}`}>
                                                            {report.reportType}
                                                        </span>

                                                        <span className={`myreports-tag ${report.status}`}>
                                                            {report.status}
                                                        </span>
                                                    </div>

                                                    <h3>{report.title}</h3>
                                                    <p>{report.description}</p>

                                                    <ul className="myreports-details">
                                                        <li>🏷️ {report.category}</li>
                                                        <li>📍 {report.location}</li>
                                                        <li>📅 {new Date(report.date).toLocaleDateString()}</li>
                                                    </ul>

                                                    <div className="myreports-actions">
                                                        <button
                                                            className="myreports-edit-btn"
                                                            onClick={() => startEdit(report)}
                                                            disabled={editingId !== null}
                                                        >
                                                            ✏️ Edit Details
                                                        </button>

                                                        <button
                                                            className="myreports-delete-btn"
                                                            onClick={() => deleteReport(report)}
                                                            disabled={deletingId === report._id}
                                                        >
                                                            {deletingId === report._id
                                                                ? "Deleting..."
                                                                : "Delete Report"}
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default MyReports;
