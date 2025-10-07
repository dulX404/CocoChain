import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import { connectToDatabase } from "./db/connections.js";
import userRoutes from "./routes/userRoutes.js";
import path from "path";
import fs from "fs";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import listingRoutes from "./routes/listingRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import chatHandler from "./sockets/chatHandler.js";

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
import orderAssignmentRoutes from './routes/orderAssignmentRoutes.js'
import driverDeliveryRoutes from './routes/driverDeliveryRoutes.js'
import driverExpenseRoutes from './routes/driverExpenseRoutes.js'
import managerExpenseRoutes from './routes/managerExpenseRoutes.js'
import driverLocationRoutes from './routes/driverLocationRoutes.js'

//nimesh routes
import farmerFinanceRoutes from "./routes/farmerFinanceRoutes.js"
import framerRoutes from "./routes/farmerRoutes.js"


dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5001;
console.log("Cloudinary Config Check:", {
  name: process.env.CLOUDINARY_CLOUD_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_API_SECRET ? "Loaded ✅" : "Missing ❌",
});


const envPath = path.resolve(process.cwd(), ".env");
const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Verify required environment variables
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  console.log("✅ Environment variables loaded");
} else {
  console.error("❌ Missing required environment variables");
  process.exit(1);
}

// check chat server connections
io.on("connection", (socket) => {
  console.log("🟢 New client connected:", socket.id);
  chatHandler(io, socket);
});

// Middleware
app.use(cors());
app.use(express.json()); // << Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // << Parse URL-encoded bodies
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(morgan("dev"));

// Routes
app.use("/api/user", userRoutes);
app.use("/api/farmer-finance", farmerFinanceRoutes);
app.use("/api/farmer-analytics", framerRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/staff", staffRouter);
app.use("/api/storage", storageRouter);
app.use("/api/stock-batches", stockBatchRoutes);
app.use("/api/summary", summaryRoutes);

app.use("/api/staff", staffRouter);
app.use("/api/payroll", payrollRoutes);
app.use("/refund", refundRoutes);
app.use("/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);


app.use("/api/vehicle", vehicleRoutes);
app.use('/api/driverprofile' , driverProfileRoutes);
app.use('/api/order-assignment', orderAssignmentRoutes)
app.use('/api/driver-delivery', driverDeliveryRoutes)
app.use('/api/driver-expense', driverExpenseRoutes);
app.use('/api/manager-expense', managerExpenseRoutes);
app.use('/api/driver-location', driverLocationRoutes);

app.get("/", (req, res) => {
  res.send("API is running");
});

async function startServer() {
  try {
    await connectToDatabase();
    server.listen(PORT, () => {
      console.log(`🚀Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌Failed to start server:", err);
    process.exit(1);
  }
}

startServer();

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found - ${req.originalUrl}` });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});
