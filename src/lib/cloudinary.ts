import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import crypto from 'crypto';

// Configure Cloudinary only if credentials are provided
const isCloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

const writeFileAsync = promisify(fs.writeFile);

/**
 * Uploads a base64 encoded image either to Cloudinary (if configured)
 * or saves it locally to the public/uploads directory.
 */
export async function uploadPhoto(base64Data: string, folder = 'glannard-pixel'): Promise<string> {
  // Extract base64 image data
  const base64Image = base64Data.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64Image, 'base64');

  if (isCloudinaryConfigured) {
    try {
      // Direct base64 upload to Cloudinary
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: folder,
            resource_type: 'image',
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        uploadStream.end(buffer);
      });
      return result.secure_url;
    } catch (error) {
      console.error('Cloudinary upload failed, falling back to local storage:', error);
      // Fall through to local storage on error
    }
  }

  // Local storage fallback (used when Cloudinary is not configured or fails)
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
  
  // Ensure uploads directory exists
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filename = `${crypto.randomUUID()}.png`;
  const filepath = path.join(uploadsDir, filename);
  
  await writeFileAsync(filepath, buffer);
  
  // Return the web-accessible relative path
  return `/uploads/${filename}`;
}
