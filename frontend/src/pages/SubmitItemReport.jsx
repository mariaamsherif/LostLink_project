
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
                <div className="report-heading">
                    <span className="report-eyebrow">LOSTLINK COMMUNITY</span>
                    <h1>Lost Something? Let's Find It.</h1>
                    <p>
                        Every detail matters. Share your report and let the
                        LostLink community help reunite you with your belongings.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>What happened?</label>

                    <div className="report-types">
                        <button
                            type="button"
                            className={form.reportType === "lost" ? "selected" : ""}
                            onClick={() => setForm({ ...form, reportType: "lost" })}
                        >
                            <span className="report-type-icon">🔍</span>
                            <span>I Lost Something</span>
                            <small>I'm looking for an item</small>
                        </button>

                        <button
                            type="button"
                            className={form.reportType === "found" ? "selected" : ""}
                            onClick={() => setForm({ ...form, reportType: "found" })}
                        >
                            <span className="report-type-icon">🤝</span>
                            <span>I Found Something</span>
                            <small>I want to help its owner</small>
                        </button>
                    </div>

                    <div className="report-section-title">
                        <h3>Item Information</h3>
                        <p>Tell us a little about the item.</p>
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
                        placeholder="Describe the item, including its color, brand, or any identifying details..."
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

                    <div className="report-section-title">
                        <h3>Where and When?</h3>
                        <p>Help narrow down where the item was lost or found.</p>
                    </div>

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

                    <div className="report-section-title">
                        <h3>Add a Photo</h3>
                        <p>A photo can make it easier to identify the item.</p>
                    </div>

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
                        {loading ? "Submitting..." : "Publish My Report →"}
                    </button>

                    <p className="report-footer-note">
                        Together, we can help lost belongings find their way home.
                    </p>
                </form>
            </div>
        </div>
    );
}

export default SubmitItemReport;
