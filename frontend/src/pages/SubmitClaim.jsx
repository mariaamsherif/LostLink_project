
import { useState } from "react";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:3000";

function SubmitClaim() {
    const [itemReport, setItemReport] = useState("");
    const [proofDescription, setProofDescription] = useState("");
    const [proofImage, setProofImage] = useState(null);
    const [claims, setClaims] = useState([]);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem("token") || ""}`
    });

    const submitClaim = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const formData = new FormData();
            formData.append("itemReport", itemReport.trim());
            formData.append("proofDescription", proofDescription.trim());

            if (proofImage) {
                formData.append("proofImage", proofImage);
            }

            const response = await fetch(`${API_URL}/api/claims`, {
                method: "POST",
                headers: getHeaders(),
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to submit claim.");
            }

            setMessage("Claim submitted successfully!");
            setClaims(previous => [data, ...previous]);
            setItemReport("");
            setProofDescription("");
            setProofImage(null);
            e.target.reset();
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

                <label>Upload Proof Photo (optional)</label>
                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={e => setProofImage(e.target.files[0] || null)}
                />

                {proofImage && (
                    <p>Selected photo: {proofImage.name}</p>
                )}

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

                    {claim.proofImage && (
                        <div>
                            <p>Uploaded Proof Photo:</p>
                            <img
                                src={claim.proofImage}
                                alt="Ownership proof"
                                style={{
                                    maxWidth: "250px",
                                    maxHeight: "250px",
                                    objectFit: "contain",
                                    borderRadius: "10px"
                                }}
                            />
                        </div>
                    )}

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
