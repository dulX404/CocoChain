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

async function getDistanceKm(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number }
) {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${origin.lat},${origin.lng}&destinations=${destination.lat},${destination.lng}&key=${apiKey}`;

    const res = await fetch(url);
    const data = (await res.json()) as {
        rows?: { elements?: { status: string; distance: { value: number } }[] }[];
    };

    const element = data.rows?.[0]?.elements?.[0];
    if (!element || element.status !== "OK") throw new Error("Distance Matrix API returned invalid data");

    return element.distance.value / 1000;
}

// ==============================
// Pre-payment order creation
// ==============================
export const createPrePaymentOrder = async (req: Request, res: Response) => {
    try {
        const { listingId, farmerId, quantity } = req.body;
        const buyerId = res.locals.jwtData?.id;

        if (!listingId || !farmerId || !quantity || !buyerId)
            return res.status(400).json({ message: "Missing required fields" });

        const order = await Order.create({
            buyerId,
            farmerId,
            listingId,
            quantity,
            status: "pending",
            payment: "not-approved",
        });

        return res.status(201).json(order);
    } catch (err: unknown) {
        console.error("❌ Pre-payment order error:", err);
        const message = err instanceof Error ? err.message : "Failed to create order";
        return res.status(500).json({ message });
    }
};

// ==============================
// Approve payment (safe & type-checked)
// ==============================
export const approvePayment = async (req: Request, res: Response) => {
    try {
        const { orderId } = req.body;
        if (!orderId) return res.status(400).json({ message: "OrderId is required" });

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.payment === "approved") return res.status(400).json({ message: "Payment already approved" });

        const listing = await Listing.findById(order.listingId);
        if (!listing || !listing.location) return res.status(400).json({ message: "Listing location not found" });

        const warehouse = await getWarehouse();

        const distanceKm = await getDistanceKm(
            { lat: warehouse.location.lat ?? 0, lng: warehouse.location.lng ?? 0 },
            { lat: listing.location.lat ?? 0, lng: listing.location.lng ?? 0 }
        );
        const fee = distanceKm * 300;

        const delivery = await Delivery.create({
            orderId: (order._id as mongoose.Types.ObjectId).toString(),
            pickup: {
                lat: warehouse.location.lat ?? 0,
                lng: warehouse.location.lng ?? 0,
                location: warehouse.location.name || warehouse.name,
            },
            dropoff: {
                lat: listing.location.lat ?? 0,
                lng: listing.location.lng ?? 0,
                location: listing.farmLocation,
            },
            distance: distanceKm,
            fee,
            status: "pending",
        });

        order.payment = "approved";
        await order.save();

        return res.status(200).json({ order, delivery });
    } catch (err: unknown) {
        console.error("❌ Payment approval error:", err);
        const message = err instanceof Error ? err.message : "Failed to approve payment";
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
