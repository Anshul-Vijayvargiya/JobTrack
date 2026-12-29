import multer from 'multer';
import path from 'path';

const storage = multer.memoryStorage();

function pdfFileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const isPdf = file.mimetype === 'application/pdf' || ext === '.pdf';

  if (!isPdf) {
    const err = new Error('Only PDF files are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }

  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  },
});

export default upload;
