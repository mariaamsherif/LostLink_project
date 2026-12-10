
import { useState } from "react";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000";

function SubmitClaim() {
    const [itemReport, setItemReport] = useState("");
    const [proofDescription, setProofDescription] = useState("");
    const [claims, setClaims] = useState([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const getHeaders = () => ({
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`
    });

    const submitClaim = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const response = await fetch(`${API_URL}/api/claims`, {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify({
                    itemReport: itemReport.trim(),
                    proofDescription: proofDescription.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setMessage("Claim submitted successfully!");
            setClaims(previous => [data, ...previous]);
            setItemReport("");
            setProofDescription("");
        } catch (err) {
            setError(err.message);
        }
    };

    const loadClaims = async () => {
        setError("");

        try {
            const response = await fetch(
                `${API_URL}/api/claims/mine`,
                { headers: getHeaders() }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            setClaims(data);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <main className="claims-page">
            <h1>Submit Ownership Claim</h1>
            <p>Provide proof that the found item belongs to you.</p>

            <form onSubmit={submitClaim}>
                <label>Item Report ID</label>
                <input
                    type="text"
                    value={itemReport}
                    onChange={e => setItemReport(e.target.value)}
                    placeholder="Enter the item report ID"
                    required
                />

                <label>Ownership Proof</label>
                <textarea
                    value={proofDescription}
                    onChange={e => setProofDescription(e.target.value)}
                    placeholder="Describe unique details that prove ownership..."
                    required
                />

                <button type="submit">Submit Claim</button>
            </form>

            {message && <p>{message}</p>}
            {error && <p role="alert">{error}</p>}

            <h2>My Claims</h2>

            <button onClick={loadClaims}>Refresh Claims</button>

            {claims.length === 0 && (
                <p>No claims to display.</p>
            )}

            {claims.map(claim => (
                <article className="claim-card" key={claim._id}>
                    <p>Item: {claim.itemReport}</p>
                    <p>Proof: {claim.proofDescription}</p>

                    <p className={`claim-status ${claim.status}`}>
                        Status: {claim.status}
                    </p>

                    {claim.itemStatus === "recovered" && (
                        <p style={{ color: "green", fontWeight: "bold" }}>
                            Item Recovered Successfully
                        </p>
                    )}
                </article>
            ))}
        </main>
    );
}

export default SubmitClaim;
