
import { useEffect, useState } from "react";
import "./Matches.css";

function Matches() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);
    const [filter, setFilter] = useState("all");

    const fetchMatches = async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            // Generate smart matches
            const generateResponse = await fetch(
                "http://localhost:3000/api/matches/generate",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const generateData = await generateResponse.json();

            if (!generateResponse.ok) {
                throw new Error(
                    generateData.message || "Failed to generate matches."
                );
            }

            // Retrieve updated matches
            const response = await fetch(
                "http://localhost:3000/api/matches",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    cache: "no-store"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load matches.");
            }

            setMatches(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMatches();
    }, []);

    const updateMatch = async (matchId, status) => {
        try {
            setError("");
            setUpdatingId(matchId);

            const token = localStorage.getItem("token");

            const response = await fetch(
                `http://localhost:3000/api/matches/${matchId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update match.");
            }

            const updatedMatch = data.match;

            setMatches(previous =>
                previous.map(match =>
                    match._id === matchId ? updatedMatch : match
                )
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredMatches = matches.filter(match =>
        filter === "all" ? true : match.status === filter
    );

    const pendingCount = matches.filter(m => m.status === "pending").length;
    const acceptedCount = matches.filter(m => m.status === "accepted").length;
    const rejectedCount = matches.filter(m => m.status === "rejected").length;

    if (loading) {
        return (
            <div className="matches-loading">
                Analyzing reports and finding similar items...
            </div>
        );
    }

    return (
        <div className="matches-page">
            <div className="matches-header">
                <div>
                    <p className="matches-eyebrow">LOSTLINK MANAGEMENT</p>
                    <h1>Potential Matches</h1>
                    <p>Review possible matches between lost and found belongings.</p>
                </div>

                <button
                    className="matches-refresh"
                    onClick={fetchMatches}
                    disabled={loading}
                >
                    ↻ Refresh & Find Matches
                </button>
            </div>

            <div className="matches-stats">
                <div className="match-stat">
                    <span>Total Matches</span>
                    <strong>{matches.length}</strong>
                </div>
                <div className="match-stat">
                    <span>Pending Review</span>
                    <strong>{pendingCount}</strong>
                </div>
                <div className="match-stat">
                    <span>Accepted</span>
                    <strong>{acceptedCount}</strong>
                </div>
                <div className="match-stat">
                    <span>Rejected</span>
                    <strong>{rejectedCount}</strong>
                </div>
            </div>

            <div className="matches-toolbar">
                <h2>Match Requests</h2>

                <select
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                    aria-label="Filter matches by status"
                >
                    <option value="all">All Matches</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>

            {error && <div className="matches-error">{error}</div>}

            {filteredMatches.length === 0 ? (
                <div className="matches-empty">
                    <div className="matches-empty-icon">⌕</div>
                    <h3>No matches found</h3>
                    <p>
                        {matches.length === 0
                            ? "No similar lost and found reports were identified yet."
                            : "There are no matches in this category."}
                    </p>
                </div>
            ) : (
                <div className="matches-list">
                    {filteredMatches.map(match => (
                        <article className="match-card" key={match._id}>
                            <div className="match-card-top">
                                <span className="match-label">
                                    SMART POTENTIAL MATCH
                                </span>

                                <span className={`match-status ${match.status}`}>
                                    {match.status}
                                </span>
                            </div>

                            <div className="match-score-section">
                                <div>
                                    <span className="match-item-type">
                                        SIMILARITY SCORE
                                    </span>
                                    <h2>
                                        {match.similarityScore ?? 0}%
                                    </h2>
                                </div>

                                <span className={`match-status ${match.matchLevel || "low"}`}>
                                    {match.matchLevel || "low"} similarity
                                </span>
                            </div>

                            <div className="match-comparison">
                                <div className="match-item">
                                    <span className="match-item-type">LOST ITEM</span>
                                    <h3>{match.lostItem?.title || "Details unavailable"}</h3>
                                    <p>{match.lostItem?.description || "No description available"}</p>
                                    <small>📍 {match.lostItem?.location || "Location unavailable"}</small>
                                </div>

                                <div className="match-connector">↔</div>

                                <div className="match-item">
                                    <span className="match-item-type">FOUND ITEM</span>
                                    <h3>{match.foundItem?.title || "Details unavailable"}</h3>
                                    <p>{match.foundItem?.description || "No description available"}</p>
                                    <small>📍 {match.foundItem?.location || "Location unavailable"}</small>
                                </div>
                            </div>

                            {match.matchingReasons?.length > 0 && (
                                <div className="match-reasons">
                                    <h4>Why these items were matched</h4>
                                    <ul>
                                        {match.matchingReasons.map((reason, index) => (
                                            <li key={index}>✓ {reason}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {match.reviewDate && (
                                <p className="match-review-info">
                                    Reviewed on {new Date(match.reviewDate).toLocaleDateString()}
                                    {match.reviewedBy?.name && ` by ${match.reviewedBy.name}`}
                                </p>
                            )}

                            {match.status === "pending" && (
                                <div className="match-actions">
                                    <button
                                        className="match-accept"
                                        disabled={updatingId === match._id}
                                        onClick={() => updateMatch(match._id, "accepted")}
                                    >
                                        {updatingId === match._id
                                            ? "Updating..."
                                            : "✓ Accept Match"}
                                    </button>

                                    <button
                                        className="match-reject"
                                        disabled={updatingId === match._id}
                                        onClick={() => updateMatch(match._id, "rejected")}
                                    >
                                        ✕ Reject
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Matches;
