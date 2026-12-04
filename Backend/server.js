import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import rateLimit from "express-rate-limit";
import chatRoutes from "./routes/chat.js";

const app = express();
const PORT = process.env.PORT || 8080;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

// Fail fast if required config is missing
for (const name of ["OPENAI_API_KEY", "MONGODB_URI"]) {
    if (!process.env[name]) {
        console.error(`Missing required environment variable: ${name}`);
        process.exit(1);
    }
}

app.use(express.json({ limit: "10kb" }));
app.use(cors({ origin: CLIENT_ORIGIN }));

// Basic abuse protection: 60 requests per minute per IP
app.use(
    "/api",
    rateLimit({
        windowMs: 60 * 1000,
        limit: 60,
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: "Too many requests, please slow down." }
    })
);

app.use("/api", chatRoutes);

const start = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected with Database!");
        app.listen(PORT, () => console.log(`server running on ${PORT}`));
    } catch (err) {
        console.error("Failed to connect with Db", err);
        process.exit(1);
    }
};

start();
