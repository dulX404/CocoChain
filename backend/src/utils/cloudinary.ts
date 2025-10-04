import dotenv from "dotenv";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

dotenv.config();

const CLOUDINARY_ENABLED =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (CLOUDINARY_ENABLED) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
    secure: true,
  });
}

const diskStorage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const uploadPaymentSlips = multer({ storage: diskStorage });

export const uploadToCloudinary = async (filePath: string) => {
  if (!CLOUDINARY_ENABLED) {
    return {
      url: filePath,
      public_id: filePath.split("/").pop() || "",
    };
  }

  const result = await cloudinary.uploader.upload(filePath, {
    folder: "refunds",
  });

  fs.unlinkSync(filePath);
  return { url: result.secure_url, public_id: result.public_id };
};
