
import { useEffect, useState } from "react";
import "./FoundItems.css";

const API_URL = "http://localhost:3000/api/items";

function FoundItems({ onBack }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchFoundItems = async () => {
            try {
                const response = await fetch(`${API_URL}/found`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load found items.");
                }

                setItems(data.reports || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchFoundItems();
    }, []);

    const filteredItems = items.filter(item =>
        `${item.title} ${item.description} ${item.category} ${item.location}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    if (loading) {
        return (
            <div className="founditems-page">
                <div className="founditems-loading">
                    <div className="founditems-spinner"></div>
                    Loading found items...
                </div>
            </div>
        );
    }

    return (
        <div className="founditems-page">
            {onBack && (
                <button className="founditems-back" onClick={onBack}>
                    ← Back to Home
                </button>
            )}

            <div className="founditems-container">
                <div className="founditems-header">
                    <h1>Explore Found Items</h1>
                    <p>Browse items found and reported by other students.</p>
                </div>

                {error ? (
                    <div className="founditems-error">{error}</div>
                ) : (
                    <>
                        <div className="founditems-toolbar">
                            <input
                                type="search"
                                placeholder="Search by item name, category or location..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        {filteredItems.length === 0 ? (
                            <div className="founditems-empty">
                                <div className="founditems-empty-icon">🔎</div>
                                <h3>
                                    {items.length === 0
                                        ? "No found items yet"
                                        : "No matching items"}
                                </h3>
                                <p>
                                    {items.length === 0
                                        ? "Found items reported by students will appear here."
                                        : "Try searching with a different keyword."}
                                </p>
                            </div>
                        ) : (
                            <div className="founditems-list">
                                {filteredItems.map(item => (
                                    <article className="founditems-card" key={item._id}>
                                        {item.photo ? (
                                            <img
                                                src={item.photo}
                                                alt={item.title}
                                                className="founditems-photo"
                                            />
                                        ) : (
                                            <div className="founditems-photo placeholder">
                                                No photo
                                            </div>
                                        )}

                                        <div className="founditems-body">
                                            <div className="founditems-tags">
                                                <span className="founditems-tag found">
                                                    Found
                                                </span>
                                                <span className="founditems-tag active">
                                                    Active
                                                </span>
                                            </div>

                                            <h3>{item.title}</h3>
                                            <p>{item.description}</p>

                                            <ul className="founditems-details">
                                                <li>🏷️ {item.category}</li>
                                                <li>📍 {item.location}</li>
                                                <li>📅 {new Date(item.date).toLocaleDateString()}</li>
                                                {item.user?.name && (
                                                    <li>👤 Reported by {item.user.name}</li>
                                                )}
                                            </ul>
                                        </div>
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

export default FoundItems;
