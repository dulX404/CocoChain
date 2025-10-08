import type { Request, Response } from "express";
import Listing from "../models/Listing.js";
import Order from "../models/Order.js";
import type { AuthRequest } from "../middleware/authMiddleware.js";

interface FarmAnalytics {
    farmId: string;
    farmTitle: string;
    farmLocation: string;
    rating: number;
    availableQuantity: number;
    soldQuantity: number;
    totalQuantity: number;
}
export const getFarmerAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const farmerId = req.user?._id;

        if (!farmerId) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Step 1: Get all listings for this farmer
        const listings = await Listing.find({ UserID: farmerId });

        if (!listings || listings.length === 0) {
            return res.status(200).json({
                success: true,
                data: [],
                message: "No farms found"
            });
        }

        // Step 2: Group listings by farmId and calculate TOTAL quantity
        const farmMap = new Map<string, FarmAnalytics>();

        listings.forEach(listing => {
            if (!farmMap.has(listing.farmId)) {
                farmMap.set(listing.farmId, {
                    farmId: listing.farmId,
                    farmTitle: listing.title,
                    farmLocation: listing.farmLocation,
                    rating: listing.rating || 0,
                    availableQuantity: 0,
                    soldQuantity: 0,
                    totalQuantity: 0
                });
            }

            // Add to TOTAL quantity from listing
            const farmData = farmMap.get(listing.farmId)!;
            farmData.totalQuantity += listing.quantity; // ← Changed: sum all listing quantities
        });

        // Step 3: Get sold quantity from approved orders
        const listingIds = listings.map(listing => listing._id);

        const soldData = await Order.aggregate([
            {
                $match: {
                    listingId: { $in: listingIds },
                    payment: "approved",
                    status: { 
                        $nin: ["canceled", "rejected", "return"] 
                    }
                }
            },
            {
                $lookup: {
                    from: "listings",
                    localField: "listingId",
                    foreignField: "_id",
                    as: "listing"
                }
            },
            {
                $unwind: "$listing"
            },
            {
                $group: {
                    _id: "$listing.farmId",
                    totalSold: { $sum: "$quantity" }
                }
            }
        ]);

        // Step 4: Calculate available = total - sold
        soldData.forEach(item => {
            if (farmMap.has(item._id)) {
                const farmData = farmMap.get(item._id)!;
                farmData.soldQuantity = item.totalSold;
                // Calculate available quantity
                farmData.availableQuantity = farmData.totalQuantity - item.totalSold; // ← Fixed!
            }
        });

        // Step 5: Handle farms with no sales (available = total)
        const analyticsData: FarmAnalytics[] = [];
        farmMap.forEach(farm => {
            // If no sales, available equals total
            if (farm.soldQuantity === 0) {
                farm.availableQuantity = farm.totalQuantity;
            }
            analyticsData.push(farm);
        });

        res.status(200).json({
            success: true,
            data: analyticsData
        });

    } catch (error: any) {
        console.error("Error fetching farmer analytics:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};