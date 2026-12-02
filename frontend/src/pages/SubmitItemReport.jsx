
import { useState } from "react";
import "./SubmitItemReport.css";

function SubmitItemReport({ onBack }) {
    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        reportType: "lost",
        location: "",
        date: "",
        photo: ""
    });

    const [preview, setPreview] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handlePhoto = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage("Please select an image file.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage("Image must be smaller than 5MB.");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setForm({ ...form, photo: reader.result });
            setPreview(reader.result);
            setMessage("");
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Please log in before submitting a report.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("http://localhost:3000/api/items", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(form)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Submission failed.");
            }

            setMessage("Your item report was submitted successfully!");
            setForm({
                title: "",
                description: "",
                category: "",
                reportType: "lost",
                location: "",
                date: "",
                photo: ""
            });
            setPreview("");

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="report-page">
            <button className="report-back" onClick={onBack}>
                ← Back to Home
            </button>

            <div className="report-card">
                <h1>Submit an Item Report</h1>
                <p>Help reunite lost belongings with their owners.</p>

                <form onSubmit={handleSubmit}>
                    <label>Report Type</label>
                    <div className="report-types">
                        <button
                            type="button"
                            className={form.reportType === "lost" ? "selected" : ""}
                            onClick={() => setForm({ ...form, reportType: "lost" })}
                        >
                            Lost Item
                        </button>

                        <button
                            type="button"
                            className={form.reportType === "found" ? "selected" : ""}
                            onClick={() => setForm({ ...form, reportType: "found" })}
                        >
                            Found Item
                        </button>
                    </div>

                    <label>Item Name</label>
                    <input
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="e.g. Black backpack"
                        required
                    />

                    <label>Description</label>
                    <textarea
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Describe the item..."
                        required
                    />

                    <label>Category</label>
                    <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select a category</option>
                        <option value="Electronics">Electronics</option>
                        <option value="Bags">Bags</option>
                        <option value="Clothing">Clothing</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Documents">Documents</option>
                        <option value="Other">Other</option>
                    </select>

                    <label>Location</label>
                    <input
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="Where was it lost or found?"
                        required
                    />

                    <label>Date</label>
                    <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        max={new Date().toISOString().split("T")[0]}
                        required
                    />

                    <label>Upload Item Photo (Optional)</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhoto}
                    />

                    {preview && (
                        <img
                            src={preview}
                            alt="Item preview"
                            className="report-preview"
                        />
                    )}

                    {message && <p className="report-message">{message}</p>}

                    <button
                        type="submit"
                        className="report-submit"
                        disabled={loading}
                    >
                        {loading ? "Submitting..." : "Submit Report"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default SubmitItemReport;
