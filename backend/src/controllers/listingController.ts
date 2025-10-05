// backend/src/controllers/listingController.ts
import type { Request, Response } from "express";
import Listing from "../models/Listing.js";
import { Types } from "mongoose";
import { v4 as uuidv4 } from "uuid";
import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";
import type { AuthRequest } from "../middleware/authMiddleware.js";


class ListingController {
    /**
     * Create a new listing (farm owners only)
     */
    async createListing(req: AuthRequest, res: Response): Promise<Response> {
        try {
            const {
                title,
                description,
                price,
                quantity,
                farmLocation,
                yield: farmYield,
                rating,
                certification = [],
                lat,
                lng
            } = req.body;

            const userId = req.user?._id?.toString();
            if (!userId || !Types.ObjectId.isValid(userId)) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            if (!title || !price || !quantity || !farmLocation) {
                return res.status(400).json({ message: "Missing required fields" });
            }

            const numPrice = typeof price === "string" ? Number(price) : price;
            const numQuantity = typeof quantity === "string" ? Number(quantity) : quantity;
            if (Number.isNaN(numPrice) || Number.isNaN(numQuantity)) {
                return res.status(400).json({ message: "price and quantity must be numbers" });
            }

            const parsedCertifications = Array.isArray(certification) ? certification : certification ? [certification] : [];

            // -------------------------
            // IMAGE HANDLING
            // -------------------------
            const images: {
                farm: string[];
                products: string[];
                certifications: string[];
                map?: string;
            } = {
                farm: [],
                products: [],
                certifications: [],
                map: ""
            };

            const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

            if (files && Object.keys(files).length > 0) {
                for (const field in files) {
                    const fieldFiles = files[field];
                    if (!fieldFiles || fieldFiles.length === 0) continue;

                    for (const file of fieldFiles) {
                        const uploadPromise = new Promise<UploadApiResponse>((resolve, reject) => {
                            const uploadStream = cloudinary.uploader.upload_stream(
                                { folder: `cocoChain/${field}`, resource_type: "auto" },
                                (err, result) => {
                                    if (err) return reject(err);
                                    if (!result) return reject(new Error("Empty upload result"));
                                    resolve(result);
                                }
                            );

                            if ((file as any).buffer) uploadStream.end((file as any).buffer);
                            else if ((file as any).path) {
                                cloudinary.uploader.upload(
                                    (file as any).path,
                                    { folder: `cocoChain/${field}`, resource_type: "auto" },
                                    (err, result) => {
                                        if (err) reject(err);
                                        else resolve(result!);
                                    }
                                );
                            } else {
                                reject(new Error("No file data found for upload"));
                            }
                        });

                        const result = await uploadPromise;
                        const url = result.secure_url;
                        if (!url) continue;

                        // Handle map separately
                        if (field === "map") {
                            images.map = url;
                        } else if (["farm", "products", "certifications"].includes(field)) {
                            images[field as "farm" | "products" | "certifications"].push(url);
                        } else {
                            console.warn(`Unexpected field '${field}' received for upload`);
                        }
                    }
                }
            }

            const listingData = {
                title,
                description,
                price: numPrice,
                quantity: numQuantity,
                farmId: uuidv4(),
                farmLocation,
                yield: farmYield !== undefined ? (typeof farmYield === "string" ? Number(farmYield) || farmYield : farmYield) : undefined,
                rating: rating !== undefined ? (typeof rating === "string" ? Number(rating) : rating) : undefined,
                certification: parsedCertifications,
                UserID: new Types.ObjectId(userId),
                images,
                location: {
                    lat: lat !== undefined ? Number(lat) : undefined,
                    lng: lng !== undefined ? Number(lng) : undefined,
                },
            };

            const listing = new Listing(listingData);
            await listing.save();
            return res.status(201).json(listing);

        } catch (error: any) {
            console.error("Error creating listing:", error);
            if (error.name === "ValidationError") return res.status(400).json({ message: error.message });
            return res.status(500).json({ message: error.message || "Failed to create listing" });
        }
    }


    /**
     * Get all listings (public marketplace)
     */
    async getAllListings(req: AuthRequest, res: Response): Promise<Response> {
        try {
            const listings = await Listing.find().sort({ createdAt: -1 });
            return res.status(200).json(listings);
        } catch (error: any) {
            console.error("Error fetching all listings:", error);
            return res.status(500).json({ message: error.message || "Failed to fetch listings" });
        }
    }

    /**
     * Get listings for the authenticated user (owner)
     */
    async getMyListings(req: AuthRequest, res: Response): Promise<Response> {
        try {
            const userId = req.user?._id?.toString();
            if (!userId || !Types.ObjectId.isValid(userId)) {
                return res.status(401).json({ message: "Unauthorized" });
            }

            const listings = await Listing.find({ UserID: userId }).sort({ createdAt: -1 });
            return res.status(200).json(listings);
        } catch (error: any) {
            console.error("Error fetching user listings:", error);
            return res.status(500).json({ message: error.message || "Failed to fetch user listings" });
        }
    }

    /**
     * Get a single listing by ID
     */
    async getListingById(req: AuthRequest, res: Response): Promise<Response> {
        try {
            const { id } = req.params;
            if (!id || !Types.ObjectId.isValid(id)) {
                return res.status(400).json({ message: "Invalid listing ID" });
            }

            const listing = await Listing.findById(id);
            if (!listing) return res.status(404).json({ message: "Listing not found" });

            return res.status(200).json(listing);
        } catch (error: any) {
            console.error("Error fetching listing by ID:", error);
            return res.status(500).json({ message: error.message || "Failed to fetch listing" });
        }
    }

    /**
     * Update a listing (only owner can update)
     */
    async updateListing(req: AuthRequest, res: Response): Promise<Response> {
        try {
            const { id } = req.params;
            const userId = req.user?._id?.toString();
            const {
                title,
                description,
                price,
                quantity,
                farmLocation,
                yield: farmYield,
                rating,
                certification,
            } = req.body;

            if (!id || !Types.ObjectId.isValid(id))
                return res.status(400).json({ message: "Invalid listing ID" });
            if (!userId || !Types.ObjectId.isValid(userId))
                return res.status(401).json({ message: "Unauthorized" });

            const listing = await Listing.findById(id);
            if (!listing) return res.status(404).json({ message: "Listing not found" });
            if (listing.UserID.toString() !== userId)
                return res.status(403).json({ message: "You can only update your own listings" });

            // Update simple fields
            if (title !== undefined) listing.title = title;
            if (description !== undefined) listing.description = description;
            if (price !== undefined) listing.price = price;
            if (quantity !== undefined) listing.quantity = quantity;
            if (farmLocation !== undefined) listing.farmLocation = farmLocation;
            if (farmYield !== undefined) listing.yield = farmYield;
            if (rating !== undefined) listing.rating = rating;
            if (certification !== undefined) {
                listing.certification = Array.isArray(certification) ? certification : [certification];
            }
            if (req.body.lat !== undefined)
                listing.location = { ...listing.location, lat: Number(req.body.lat) };
            if (req.body.lng !== undefined)
                listing.location = { ...listing.location, lng: Number(req.body.lng) };

            // -------------------------
            // IMAGE HANDLING
            // -------------------------
            type ImageFields = "farm" | "products" | "certifications";
            const arrayFields: ImageFields[] = ["farm", "products", "certifications"];

            let images: {
                farm: string[];
                products: string[];
                certifications: string[];
                map?: string;
            } = listing.images || { farm: [], products: [], certifications: [], map: "" };

            // Parse imagesState if provided
            const imagesStateRaw = req.body?.imagesState;
            if (imagesStateRaw) {
                try {
                    const parsed = typeof imagesStateRaw === "string" ? JSON.parse(imagesStateRaw) : imagesStateRaw;
                    for (const f of arrayFields) {
                        images[f] = Array.isArray(parsed[f]) ? parsed[f].slice() : images[f];
                    }
                    images.map = typeof parsed.map === "string" ? parsed.map : images.map;
                } catch (err) {
                    console.warn("Could not parse imagesState:", err);
                }
            }

            // Parse replaceIndexes
            let replaceIndexes: Record<ImageFields, number[]> = { farm: [], products: [], certifications: [] };
            const replaceRaw = req.body?.replaceIndexes;
            if (replaceRaw) {
                try {
                    const parsed = typeof replaceRaw === "string" ? JSON.parse(replaceRaw) : replaceRaw;
                    for (const f of arrayFields) {
                        replaceIndexes[f] = Array.isArray(parsed[f]) ? parsed[f].map(Number).filter(n => Number.isFinite(n)) : [];
                    }
                } catch (err) {
                    console.warn("Could not parse replaceIndexes:", err);
                }
            }

            const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

            if (files && Object.keys(files).length > 0) {
                for (const field in files) {
                    const fieldFiles = files[field];
                    if (!fieldFiles || fieldFiles.length === 0) continue;

                    for (const file of fieldFiles) {
                        const uploadPromise = new Promise<UploadApiResponse>((resolve, reject) => {
                            const uploadStream = cloudinary.uploader.upload_stream(
                                { folder: `cocoChain/${field}`, resource_type: "auto" },
                                (err, result) => {
                                    if (err) reject(err);
                                    else resolve(result!); // result guaranteed non-undefined
                                }
                            );

                            if ((file as any).buffer) uploadStream.end((file as any).buffer);
                            else if ((file as any).path) {
                                cloudinary.uploader.upload(
                                    (file as any).path,
                                    { folder: `cocoChain/${field}`, resource_type: "auto" },
                                    (err, result) => {
                                        if (err) reject(err);
                                        else resolve(result!);
                                    }
                                );
                            } else reject(new Error("No file data found for upload"));
                        });

                        const result = await uploadPromise;
                        const url = result.secure_url;
                        if (!url) continue;

                        if (field === "map") {
                            images.map = url;
                        } else if (arrayFields.includes(field as ImageFields)) {
                            const f = field as ImageFields;
                            const replaceList = replaceIndexes[f] || [];
                            if (replaceList.length > 0) {
                                const replaceIndex = replaceList.shift()!;
                                if (replaceIndex >= 0 && replaceIndex < images[f].length) images[f][replaceIndex] = url;
                                else images[f].push(url);
                                replaceIndexes[f] = replaceList;
                            } else {
                                images[f].push(url);
                            }
                        } else {
                            console.warn(`Unexpected field '${field}' received for upload`);
                        }
                    }
                }
            }

            // Clean invalid URLs
            for (const f of arrayFields) {
                images[f] = images[f].filter(u => typeof u === "string" && /^https?:\/\//.test(u));
            }
            if (images.map && !/^https?:\/\//.test(images.map)) images.map = "";

            listing.images = images;

            const updatedListing = await listing.save();
            return res.status(200).json(updatedListing);

        } catch (error: any) {
            console.error("Error updating listing:", error);
            if (error.name === "ValidationError")
                return res.status(400).json({ message: "Validation error: " + error.message });
            return res.status(500).json({ message: error.message || "Failed to update listing" });
        }
    }



    /**
     * Delete a listing (only owner can delete)
     */
    async deleteListing(req: AuthRequest, res: Response): Promise<Response> {
        try {
            const { id } = req.params;
            const userId = req.user?._id?.toString();

            if (!id || !Types.ObjectId.isValid(id)) return res.status(400).json({ message: "Invalid listing ID" });
            if (!userId || !Types.ObjectId.isValid(userId)) return res.status(401).json({ message: "Unauthorized" });

            const listing = await Listing.findById(id);
            if (!listing) return res.status(404).json({ message: "Listing not found" });
            if (listing.UserID.toString() !== userId) return res.status(403).json({ message: "You can only delete your own listings" });

            await listing.deleteOne();
            return res.status(200).json({ message: "Listing deleted successfully" });
        } catch (error: any) {
            console.error("Error deleting listing:", error);
            return res.status(500).json({ message: error.message || "Failed to delete listing" });
        }
    }
}

export default new ListingController();