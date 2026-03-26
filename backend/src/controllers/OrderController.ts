// ==============================
// OrderController.ts
// ==============================
import type { Request, Response } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import type { IOrder } from "../models/Order.js";
import Delivery from "../models/Deliveries.js";
import Listing from "../models/Listing.js";
import type { IListing } from "../models/Listing.js";
import WarehouseDetails from "../models/warehouseDetails.js";
import PDFDocument from "pdfkit";
import path from "path";
import fs from "fs";
import type { AuthRequest } from "../middleware/authMiddleware.js";

// ==============================
// Report generation (Bill PDF)
// ==============================
export const generateOrderBill = async (req: Request, res: Response) => {
    try {
        const { orderId } = req.params;
        if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({ message: "Invalid orderId" });
        }

        const order = await Order.findById(orderId).populate<{ listingId: IListing }>("listingId");
        if (!order) return res.status(404).json({ message: "Order not found" });

        const listing = order.listingId;
        if (!listing) return res.status(404).json({ message: "Listing not found" });

        const doc = new PDFDocument({ size: "A4", margin: 50 });
        const filename = `order_${orderId}.pdf`;

        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "application/pdf");
        doc.pipe(res);

        // Date & time
        const now = new Date();
        const currentDate = now.toLocaleDateString("en-GB");
        const currentTime = now.toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
        });

        const pageWidth = doc.page.width - 100;

        // Logo
        const logoPath = path.join(process.cwd(), "public", "logo.png");
        if (fs.existsSync(logoPath)) doc.image(logoPath, 50, 20, { width: 70 });

        // Date/time
        doc.font("Helvetica").fontSize(10);
        doc.text(`Date: ${currentDate}`, pageWidth - 50, 50, { align: "right" });
        doc.text(`Time: ${currentTime}`, pageWidth - 50, 65, { align: "right" });

        // Title
        doc.font("Helvetica-Bold").fontSize(24);
        doc.text("ORDER BILL", 0, 90, { align: "center", width: pageWidth + 100 });

        doc.moveDown(3);

        // Order details
        const startY = doc.y + 20;
        const leftX = 50;
        const rightX = 300;

        doc.font("Helvetica").fontSize(12);

        doc.text("Order ID:", leftX, startY);
        doc.text(order.id, rightX, startY);


        doc.text("Product/Service:", leftX, startY + 25);
        doc.text(listing.title, rightX, startY + 25);

        doc.text("Quantity:", leftX, startY + 50);
        doc.text(`${order.quantity}`, rightX, startY + 50);

        doc.text("Price per Unit:", leftX, startY + 75);
        doc.text(`Rs. ${listing.price.toLocaleString()}`, rightX, startY + 75);

        doc.moveTo(leftX, startY + 100)
            .lineTo(pageWidth + 50, startY + 100)
            .stroke();

        doc.font("Helvetica-Bold").fontSize(14);
        doc.text("Total Amount:", leftX, startY + 115);
        doc.text(`Rs. ${(order.quantity * listing.price).toLocaleString()}`, rightX, startY + 115);

        doc.font("Helvetica").fontSize(12);
        doc.text("Payment Status:", leftX, startY + 140);
        doc.text(order.payment, rightX, startY + 140);

        doc.y = startY + 200;
        doc.font("Helvetica-Bold").fontSize(16);
        doc.text("Thank you for your order!", 0, doc.y, { align: "center", width: pageWidth + 100 });

        doc.font("Helvetica").fontSize(8);
        doc.text(
            "This is a computer generated bill and does not require a signature.",
            0,
            doc.page.height - 100,
            { align: "center", width: pageWidth + 100 }
        );

        doc.end();
    } catch (err: unknown) {
        console.error(err);
        const message = err instanceof Error ? err.message : "Unknown error";
        res.status(500).json({ message });
    }
};

// ==============================
// Helpers
// ==============================
async function getWarehouse() {
    const warehouse = await WarehouseDetails.findOne();
    if (!warehouse) throw new Error("No warehouse found");
    return warehouse;
}

//get distance and duration between two locations using google maps api
async function getDistanceAndDuration(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number }
) {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${origin.lat},${origin.lng}&destinations=${destination.lat},${destination.lng}&key=${apiKey}`;

    console.log("🌍 Fetching distance data from Google Maps API...");
    console.log("🔹 Origin:", origin);
    console.log("🔹 Destination:", destination);
    console.log("🔹 Request URL:", url);

    const res = await fetch(url);
    const data = (await res.json()) as {
        rows?: { elements?: { status: string; distance: { value: number }; duration: { value: number } }[] }[];
    };

    const element = data.rows?.[0]?.elements?.[0];
    if (!element || element.status !== "OK") {
        throw new Error("Distance Matrix API returned invalid data");
    }

    return {
        distanceKm: element.distance.value / 1000, // meters → km
        durationSec: element.duration.value,      // seconds
    };
}




// ==============================
// Pre-payment order creation
// ==============================
export const createPrePaymentOrder = async (req: AuthRequest, res: Response) => {
    try {
        const { listingId, farmerId, quantity } = req.body;
        const buyerId = req.user?._id?.toString();

        if (!listingId || !farmerId || !quantity || !buyerId) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const order = await Order.create({
            buyerId,
            farmerId,
            listingId,
            quantity,
            status: "pending",
            payment: "not-approved",
        });

        return res.status(201).json({ order });
    } catch (err: unknown) {
        console.error("❌ Pre-payment order error:", err);
        const message = err instanceof Error ? err.message : "Failed to create order";
        return res.status(500).json({ message });
    }
};

// ==============================
// Approve payment
// ==============================
export const approvePayment = async (req: AuthRequest, res: Response) => {
    try {
        const { orderId } = req.body;
        if (!orderId) return res.status(400).json({ message: "OrderId is required" });

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.payment === "approved") return res.status(400).json({ message: "Payment already approved" });

        const listing = await Listing.findById(order.listingId);
        if (!listing || !listing.location) return res.status(400).json({ message: "Listing location not found" });

        const warehouse = await getWarehouse();

        // ✅ Get distance and duration
        const { distanceKm, durationSec } = await getDistanceAndDuration(
            { lat: listing.location.lat ?? 0, lng: listing.location.lng ?? 0 },
            { lat: warehouse.location.lat ?? 0, lng: warehouse.location.lng ?? 0 }
        );

        const fee = distanceKm * 300;
        const eta = new Date(Date.now() + durationSec * 1000);

        // ✅ Create Delivery record
        const delivery = await Delivery.create({
            orderId: (order._id as mongoose.Types.ObjectId).toString(),
            pickup: {
                lat: listing.location.lat ?? 0,
                lng: listing.location.lng ?? 0,
                location: listing.farmLocation,
            },
            dropoff: {
                lat: warehouse.location.lat ?? 0,
                lng: warehouse.location.lng ?? 0,
                location: warehouse.location.name || warehouse.name,
            },
            distance: distanceKm,
            fee,
            eta,
            status: "pending",
        });

        // ✅ Update order status
        order.payment = "approved";
        await order.save();

        // ✅ Reduce listing quantity
        const newQuantity = listing.quantity - order.quantity;

        if (newQuantity < 0) {
            return res.status(400).json({ message: "Insufficient stock for this order" });
        }

        listing.quantity = newQuantity;
        await listing.save();

        return res.status(200).json({
            message: "Payment approved successfully",
            order,
            delivery,
            updatedListing: {
                _id: listing._id,
                title: listing.title,
                remainingQuantity: listing.quantity,
            },
        });
    } catch (err: unknown) {
        console.error("❌ Payment approval error:", err);
        const message = err instanceof Error ? err.message : "Failed to approve payment";
        return res.status(500).json({ message });
    }
};


// getting all OrderSchema

export const getOrderDetails = async (req: AuthRequest, res: Response) => {
    try {
        const buyerId = req.user?._id?.toString();
        if (!buyerId) return res.status(400).json({ message: "User not authenticated" });

        const orders = await Order.find({ buyerId })
            .populate("listingId") // populate listing details
            .populate("driver") // optional driver info
            .sort({ createdAt: -1 });

        const orderList = orders.map(order => {
            // Cast listingId to populated IListing if it exists
            const listing = order.listingId
                ? (order.listingId as unknown as IListing & { _id: mongoose.Types.ObjectId })
                : null;

            // Cast driver to populated driver object if it exists
            const driver = order.driver
                ? (order.driver as unknown as { name: string; vehicleNumber: string; _id: mongoose.Types.ObjectId })
                : null;

            const orderId = order._id as unknown as mongoose.Types.ObjectId;

            return {
                orderId: order.toString(),
                quantity: order.quantity,
                status: order.status,
                payment: order.payment,
                createdAt: order.createdAt,
                updatedAt: order.updatedAt,
                listing: listing
                    ? {
                        listingId: listing._id.toString(),
                        title: listing.title,
                        price: listing.price,
                        images: listing.images,
                        farmLocation: listing.farmLocation,
                    }
                    : null,
                driver: driver
                    ? {
                        driverId: driver._id.toString(),
                        name: driver.name,
                        vehicleNumber: driver.vehicleNumber,
                    }
                    : null,
            };
        });

        return res.status(200).json({ orders: orderList });
    } catch (err: unknown) {
        console.error("❌ GetOrderDetails error:", err);
        const message = err instanceof Error ? err.message : "Failed to fetch orders";
        return res.status(500).json({ message });
    }
};


// ==============================
// Get all orders for a farmer
// ==============================
export const getFarmerOrders = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;
        if (!farmerId) {
            return res.status(400).json({ message: "User not authenticated" });
        }

        // ✅ Fetch orders safely
        const orders = await Order.find({ farmerId: farmerId.toString() })
            .populate("listingId")
            .populate("buyerId")
            .populate("driver")
            .sort({ createdAt: -1 });

        if (!orders || orders.length === 0) {
            return res.status(200).json({ orders: [] });
        }

        // ✅ Defensive mapping with checks
        const orderList = orders
            .filter(order => order && order._id) // Skip undefined or malformed orders
            .map(order => {
                // Defensive conversions
                const orderId = order._id?.toString() ?? "";
                const quantity = order.quantity ?? 0;
                const status = order.status ?? "Unknown";
                const payment = order.payment ?? "Pending";
                const createdAt = order.createdAt ?? new Date();
                const updatedAt = order.updatedAt ?? new Date();

                // Listing info (safe)
                const listing =
                    order.listingId && typeof order.listingId === "object"
                        ? (order.listingId as unknown as IListing & { _id: mongoose.Types.ObjectId })
                        : null;

                // Buyer info (safe)
                const buyer =
                    order.buyerId && typeof order.buyerId === "object"
                        ? (order.buyerId as unknown as { _id: mongoose.Types.ObjectId; name?: string; email?: string })
                        : null;

                // Driver info (safe)
                const driver =
                    order.driver && typeof order.driver === "object"
                        ? (order.driver as unknown as { _id: mongoose.Types.ObjectId; name?: string; vehicleNumber?: string })
                        : null;

                return {
                    orderId,
                    quantity,
                    status,
                    payment,
                    createdAt,
                    updatedAt,
                    listing: listing
                        ? {
                            listingId: listing._id?.toString() ?? "",
                            title: listing.title ?? "Unknown",
                            price: listing.price ?? 0,
                            images: listing.images ?? {},
                            farmLocation: listing.farmLocation ?? "Not specified",
                        }
                        : null,
                    buyer: buyer
                        ? {
                            buyerId: buyer._id?.toString() ?? "",
                            name: buyer.name ?? "Unknown",
                            email: buyer.email ?? "Not available",
                        }
                        : null,
                    driver: driver
                        ? {
                            driverId: driver._id?.toString() ?? "",
                            name: driver.name ?? "Unknown",
                            vehicleNumber: driver.vehicleNumber ?? "N/A",
                        }
                        : null,
                };
            });

        return res.status(200).json({ orders: orderList });
    } catch (err: unknown) {
        console.error("❌ getFarmerOrders error:", err);
        const message = err instanceof Error ? err.message : "Failed to fetch farmer orders";
        return res.status(500).json({ message });
    }
};






// ==============================
// Combined create + approve (no driver)
// ==============================
// export const createAndApproveOrder = async (req: Request, res: Response) => {
//     try {
//         const { listingId, quantity } = req.body;
//         const buyerId = res.locals.jwtData?.id;

//         if (!listingId || !quantity || !buyerId)
//             return res.status(400).json({ message: "Missing required fields" });

//         const listing = await Listing.findById(listingId);
//         if (!listing) return res.status(404).json({ message: "Listing not found" });

//         const farmerId = listing.UserID;

//         // Step 1: create pre-payment order
//         const order = await Order.create({
//             buyerId,
//             farmerId,
//             listingId,
//             quantity,
//             status: "pending",
//             payment: "not-approved",
//         });

//         // Step 2: approve payment
//         const warehouse = await getWarehouse();
//         const distanceKm = await getDistanceKm(
//             { lat: warehouse.location.lat ?? 0, lng: warehouse.location.lng ?? 0 },
//             { lat: listing.location?.lat ?? 0, lng: listing.location?.lng ?? 0 }
//         );
//         const fee = distanceKm * 300;

//         const delivery = await Delivery.create({
//             orderId: (order._id as mongoose.Types.ObjectId).toString(),

//             pickup: {
//                 lat: warehouse.location.lat ?? 0,
//                 lng: warehouse.location.lng ?? 0,
//                 location: warehouse.location.name || warehouse.name,
//             },
//             dropoff: {
//                 lat: listing.location.lat ?? 0,
//                 lng: listing.location.lng ?? 0,
//                 location: listing.farmLocation,
//             },
//             distance: distanceKm,
//             fee,
//             status: "pending",
//         });

//         order.payment = "approved";
//         await order.save();

//         return res.status(200).json({ message: "Order created and approved", order, delivery });
//     } catch (err: unknown) {
//         console.error("❌ Error in createAndApproveOrder:", err);
//         const message = err instanceof Error ? err.message : "Failed to process order";
//         return res.status(500).json({ message });
//     }
// };
