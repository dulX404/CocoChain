import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectToDatabase } from "./db/connections.js";
import userRoutes from "./routes/userRoutes.js";

//Hiba Routes
import staffRouter from "./routes/staff.js";
import storageRouter from "./routes/storage.js";
import stockBatchRoutes from "./routes/stockBatchRoutes.js"; 
import summaryRoutes from "./routes/summaryRoutes.js";

//Nethmi Routes
import payrollRoutes from "./routes/payrollRouter.js";
import refundRoutes from "./routes/refundRouter.js";
import adminRoutes from "./routes/refundHandle.js";
import { mockAuthMiddleware } from "./middleware/MockAuth.js";
import paymentRoutes from "./routes/paymentRoute.js";


//Dulana Routes
import vehicleRoutes from "./routes/vehicleRoutes.js";
import driverProfileRoutes from "./routes/driverProfileRoutes.js"

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5001;

// Middleware
app.use(cors());
app.use(express.json()); // << Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // << Parse URL-encoded bodies

app.use("/uploads", express.static("uploads"));
app.use(mockAuthMiddleware);

// Routes
app.use("/api/user", userRoutes);

app.use("/api/staff", staffRouter);
app.use("/api/storage", storageRouter); // ✅ new storage route
app.use("/api/stock-batches", stockBatchRoutes);
app.use("/api/summary", summaryRoutes);

app.use("/api/staff", staffRouter);
app.use("/api/payroll", payrollRoutes);
app.use("/refund", refundRoutes);
app.use("/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);


app.use("/api/vehicle", vehicleRoutes);
app.use('/api/driverprofile' , driverProfileRoutes);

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
