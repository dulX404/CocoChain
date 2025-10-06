import dotenv from "dotenv";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
//import { CloudinaryStorage } from "multer-storage-cloudinary";

dotenv.config();

// ✅ Cloudinary environment variables
const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

const CLOUDINARY_ENABLED =
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET;

// ✅ Configure Cloudinary if enabled
if (CLOUDINARY_ENABLED) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME!,
    api_key: CLOUDINARY_API_KEY!,
    api_secret: CLOUDINARY_API_SECRET!,
    secure: true,
  });
} else {
  console.warn(
    "⚠️ Cloudinary environment variables are missing. Cloud uploads will fail or fallback to local storage."
  );
}

// ✅ Local disk storage (for payment slips or fallback)
const diskStorage = multer.diskStorage({
  destination: "uploads/",
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// ✅ Cloudinary storage for listings
// const cloudStorage = CLOUDINARY_ENABLED
//   ? new CloudinaryStorage({
//     cloudinary,
//     params: async (_req, file) => ({
//       folder: `listings/${file.fieldname}`,
//       resource_type: "image",
//       public_id: `${Date.now()}-${file.originalname}`,
//     }),
//   })
//   : undefined;

// // ✅ Middleware exports
export const uploadPaymentSlips = multer({ storage: diskStorage });
// export const uploadToCloudinary = CLOUDINARY_ENABLED
//   ? multer({ storage: cloudStorage! })
//   : uploadPaymentSlips; // fallback to disk if Cloudinary not configured

// // ✅ Manual upload helper function
// export const uploadFileToCloudinary = async (filePath: string) => {
//   if (!CLOUDINARY_ENABLED) {
//     return {
//       url: filePath,
//       public_id: filePath.split("/").pop() || "",
//     };
//   }

//   const result = await cloudinary.uploader.upload(filePath, {
//     folder: "refunds",
//   });

//   fs.unlinkSync(filePath); // remove local file after upload
//   return { url: result.secure_url, public_id: result.public_id };
// };

// // ✅ Export Cloudinary instance for direct use elsewhere
export default cloudinary;
