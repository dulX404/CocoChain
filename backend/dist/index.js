// src/index.ts
import express from "express";
import dotenv from "dotenv";
import { connectToDatabase } from "./db/connections.js"; // database connection
dotenv.config();
const app = express();
const PORT = Number(process.env.PORT) || 5000;
async function startServer() {
    try {
        // Connect to MongoDB
        await connectToDatabase();
        // Start the Express server
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    }
    catch (err) {
        console.error("Failed to start server:", err);
        process.exit(1);
    }
}
startServer();
//# sourceMappingURL=index.js.map