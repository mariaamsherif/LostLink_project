
import { useState } from "react";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000";

function ClaimsReview() {
    const [claims, setClaims] = useState([]);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [hasLoaded, setHasLoaded] = useState(false);

    const getHeaders = () => ({
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`
    });

    const loadClaims = async () => {
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/claims/review`,
                { headers: getHeaders() }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setClaims(data);
            setHasLoaded(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const reviewClaim = async (id, status) => {
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/claims/${id}/review`,
                {
                    method: "PATCH",
                    headers: getHeaders(),
                    body: JSON.stringify({ status })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setClaims(previous =>
                previous.map(claim =>
                    claim._id === id ? data : claim
                )
            );

            setMessage(`Claim ${status} successfully.`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const recoverItem = async (id) => {
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/claims/${id}/recover`,
                {
                    method: "PATCH",
                    headers: getHeaders()
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setClaims(previous =>
                previous.map(claim =>
                    claim._id === id
                        ? { ...claim, itemStatus: "recovered" }
                        : claim
                )
            );

            setMessage("Item successfully recovered.");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="claims-page">
            <h1>Claims Review</h1>
            <p>Review ownership claims and manage item recovery.</p>

            <button onClick={loadClaims} disabled={loading}>
                {loading ? "Loading..." : "Load Claims"}
            </button>

            {error && <p role="alert">{error}</p>}
            {message && <p>{message}</p>}

            {hasLoaded && claims.length === 0 && !loading && (
                <p>No claims yet.</p>
            )}

            {claims.map(claim => (
                <article className="claim-card" key={claim._id}>
                    <p>Item: {claim.itemReport}</p>
                    <p>Claimant: {claim.claimant}</p>
                    <p>Proof: {claim.proofDescription}</p>

                    <p className={`claim-status ${claim.status}`}>
                        Status: {claim.status}
                    </p>

                    {claim.status === "pending" &&
                     claim.itemStatus !== "recovered" && (
                        <div className="claim-actions">
                            <button
                                className="approve-btn"
                                disabled={loading}
                                onClick={() =>
                                    reviewClaim(claim._id, "approved")
                                }
                            >
                                Approve
                            </button>

                            <button
                                className="reject-btn"
                                disabled={loading}
                                onClick={() =>
                                    reviewClaim(claim._id, "rejected")
                                }
                            >
                                Reject
                            </button>
                        </div>
                    )}

                    {claim.status === "approved" &&
                     claim.itemStatus !== "recovered" && (
                        <button
                            disabled={loading}
                            onClick={() => recoverItem(claim._id)}
                        >
                            Mark as Recovered
                        </button>
                    )}

                    {claim.itemStatus === "recovered" && (
                        <p>Item Recovered Successfully</p>
                    )}
                </article>
            ))}
        </main>
    );
}

export default ClaimsReview;
