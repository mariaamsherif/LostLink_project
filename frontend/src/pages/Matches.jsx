
import { useEffect, useState } from "react";
import "./Matches.css";

function Matches({ onOpenMessages }) {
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

            setMatches(previous =>
                previous.map(match =>
                    match._id === matchId ? data.match : match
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
            <div className="matches-page">
                <div className="matches-loading">
                    <div className="matches-spinner"></div>
                    <h3>Finding Your Connections...</h3>
                    <p>Analyzing reports and looking for similar items.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="matches-page">
            <div className="matches-header">
                <div>
                    <p className="matches-eyebrow">LOSTLINK SMART MATCHING</p>
                    <h1>Let's Reconnect What's Lost.</h1>
                    <p>
                        Discover possible matches between lost and found
                        items. Review the details and help belongings
                        find their way home.
                    </p>
                </div>

                <button
                    className="matches-refresh"
                    onClick={fetchMatches}
                    disabled={loading}
                >
                    ↻ Find New Matches
                </button>
            </div>

            <div className="matches-stats">
                <div className="match-stat">
                    <span>Total Matches</span>
                    <strong>{matches.length}</strong>
                </div>

                <div className="match-stat">
                    <span>Awaiting Review</span>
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
                <div>
                    <h2>Your Potential Matches</h2>
                    <p>Review the suggestions generated for your reports.</p>
                </div>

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
                    <div className="matches-empty-icon">🔎</div>
                    <h3>
                        {matches.length === 0
                            ? "Your next connection could be just around the corner!"
                            : "No matches in this category"}
                    </h3>
                    <p>
                        {matches.length === 0
                            ? "We haven't identified similar lost and found reports yet. Try refreshing later as new reports are submitted."
                            : "Try selecting another filter to see more matches."}
                    </p>
                </div>
            ) : (
                <div className="matches-list">
                    {filteredMatches.map(match => (
                        <article className="match-card" key={match._id}>
                            <div className="match-card-top">
                                <span className="match-label">
                                    ✦ SMART POTENTIAL MATCH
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
                                    <h2>{match.similarityScore ?? 0}%</h2>
                                    <p>How closely these reports match</p>
                                </div>

                                <span className={`match-status ${match.matchLevel || "low"}`}>
                                    {match.matchLevel || "low"} similarity
                                </span>
                            </div>

                            <div className="match-comparison">
                                <div className="match-item">
                                    <span className="match-item-type">LOST ITEM</span>
                                    <h3>{match.lostItem?.title || "Details unavailable"}</h3>
                                    <p>
                                        {match.lostItem?.description || "No description available"}
                                    </p>
                                    <small>
                                        📍 {match.lostItem?.location || "Location unavailable"}
                                    </small>
                                </div>

                                <div className="match-connector">↔</div>

                                <div className="match-item">
                                    <span className="match-item-type">FOUND ITEM</span>
                                    <h3>{match.foundItem?.title || "Details unavailable"}</h3>
                                    <p>
                                        {match.foundItem?.description || "No description available"}
                                    </p>
                                    <small>
                                        📍 {match.foundItem?.location || "Location unavailable"}
                                    </small>
                                </div>
                            </div>

                            {match.matchingReasons?.length > 0 && (
                                <div className="match-reasons">
                                    <h4>✨ Why We Think These Items Match</h4>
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

                            <div className="match-actions">
                                <button
                                    type="button"
                                    className="match-message"
                                    onClick={onOpenMessages}
                                >
                                    💬 Open Messages
                                </button>

                                {match.status === "pending" && (
                                    <>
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
                                            ✕ Reject Match
                                        </button>
                                    </>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Matches;
