// backend/src/routes/listingRoutes.ts
import { Router } from "express";
import ListingController from "../controllers/listingController.js";
import { protect } from "../middleware/authMiddleware.js";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
    secure: true,
});

// Configure Multer with memory storage (no filesystem)
const storage = multer.memoryStorage();
const upload = multer({ storage });
const router = Router();

// Middleware to log request details
const logRequest = (req: any, res: any, next: any) => {
    console.log("Incoming request body:", req.body);
    console.log("Incoming files before processing:", req.files);
    next();
};

// -------------------------
// Routes
// -------------------------

// Create a listing (authenticated farm owners only)
router.post(
    "/",
    protect,
    upload.fields([
        { name: "farm", maxCount: 10 },
        { name: "products", maxCount: 10 },
        { name: "certifications", maxCount: 10 },
        { name: "map", maxCount: 1 },
    ]),
    logRequest,
    ListingController.createListing
);

// Distance calculation (public)
router.post("/distance", async (req, res) => {
    try {
        const { origins, destination } = req.body;

        if (!origins || !destination) {
            return res.status(400).json({ error: "Missing origins or destination" });
        }

        const API_KEY = process.env.GOOGLE_MAPS_API_KEY;
        if (!API_KEY) {
            return res.status(500).json({ error: "Google Maps API key not configured" });
        }

        const originsParam = origins.map((o: string) => encodeURIComponent(o)).join("%7C");
        const destParam = encodeURIComponent(destination);

        const url = `https://maps.googleapis.com/maps/api/distancematrix/json?units=metric&origins=${originsParam}&destinations=${destParam}&key=${API_KEY}`;

        const response = await fetch(url);
        const data: any = await response.json();

        if (data.status !== "OK") {
            return res
                .status(500)
                .json({ error: data.error_message || "Distance Matrix API error", details: data });
        }

        res.json(data);
    } catch (err: any) {
        res.status(500).json({ error: err.message || "Server error" });
    }
});

// Get all listings (public marketplace)
router.get("/", ListingController.getAllListings);

// Get listings of the authenticated user
router.get("/my", protect, ListingController.getMyListings);

// Get single listing by ID (public)
router.get("/:id", ListingController.getListingById);

// Update a listing (only owner)
router.put(
    "/:id",
    protect,
    upload.fields([
        { name: "farm", maxCount: 10 },
        { name: "products", maxCount: 10 },
        { name: "certifications", maxCount: 10 },
        { name: "map", maxCount: 1 },
    ]),
    logRequest,
    ListingController.updateListing
);

// Delete a listing (only owner)
router.delete("/:id", protect, ListingController.deleteListing);

export default router;
// -------------------------