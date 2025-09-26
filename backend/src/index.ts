import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectToDatabase } from "./db/connections.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // << Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // << Parse URL-encoded bodies

// Routes
app.use("/api/user", userRoutes);

app.get("/", (req, res) => {
  res.send("API is running");
});

async function startServer() {
  try {
    await connectToDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

startServer();
