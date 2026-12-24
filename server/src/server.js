import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(helmet());

// Start server
app.listen(PORT, () => {
    console.log(`Linkly server running on port ${PORT}`);
});