
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./db.js";
import messageRoutes from "./routes/messageRoutes.js";
import claimRoutes from "./routes/claimRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import itemReportRoutes from "./routes/itemReportRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "8mb" }));

app.use("/api/messages", messageRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/items", itemReportRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/users", userRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok"
  });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`LostLink server running on port ${PORT}`);
    });
};

startServer();
