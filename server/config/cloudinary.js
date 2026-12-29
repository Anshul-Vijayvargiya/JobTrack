import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localUploadsDir = path.join(__dirname, '..', 'uploads', 'resumes');

let cachedCloudinary = null;

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

async function getConfiguredCloudinary() {
  if (!cachedCloudinary) {
    const mod = await import('cloudinary');
    cachedCloudinary = mod.v2;
  }
  if (isCloudinaryConfigured()) {
    cachedCloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }
  return cachedCloudinary;
}

export async function uploadResumePdf(fileBuffer, originalName) {
  if (isCloudinaryConfigured()) {
    const cloudinary = await getConfiguredCloudinary();

    return new Promise((resolve, reject) => {
      const safeBaseName = path
        .basename(originalName, path.extname(originalName))
        .replace(/[^a-zA-Z0-9_-]/g, '_');

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'careertrack/resumes',
          resource_type: 'raw',
          public_id: `${Date.now()}-${safeBaseName}.pdf`,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            fileUrl: result.secure_url,
            cloudinaryPublicId: result.public_id,
            storageType: 'cloudinary',
          });
        }
      );

      uploadStream.end(fileBuffer);
    });
  }

  // Local disk fallback when Cloudinary credentials are not set
  fs.mkdirSync(localUploadsDir, { recursive: true });
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storedFileName = `${Date.now()}-${safeName}`;
  const fullPath = path.join(localUploadsDir, storedFileName);
  await fs.promises.writeFile(fullPath, fileBuffer);

  return {
    fileUrl: `/uploads/resumes/${storedFileName}`,
    cloudinaryPublicId: '',
    storageType: 'local',
  };
}

export async function deleteResumeFile(resume) {
  if (!resume) return;

  if (resume.storageType === 'cloudinary' && resume.cloudinaryPublicId) {
    if (isCloudinaryConfigured()) {
      const cloudinary = await getConfiguredCloudinary();
      await cloudinary.uploader.destroy(resume.cloudinaryPublicId, {
        resource_type: 'raw',
      });
    }
    return;
  }

  if (resume.storageType === 'local' && resume.fileUrl) {
    const fileName = path.basename(resume.fileUrl);
    const fullPath = path.join(localUploadsDir, fileName);
    if (fs.existsSync(fullPath)) {
      await fs.promises.unlink(fullPath);
    }
  }
}

export function getLocalResumePath(fileUrl) {
  return path.join(localUploadsDir, path.basename(fileUrl));
}
