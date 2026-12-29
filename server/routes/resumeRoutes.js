import express from 'express';
import fs from 'fs';
import Resume from '../models/Resume.js';
import upload from '../middleware/upload.js';
import {
  uploadResumePdf,
  deleteResumeFile,
  getLocalResumePath,
} from '../config/cloudinary.js';

const router = express.Router();

// GET all resumes
router.get('/', async (req, res, next) => {
  try {
    const resumes = await Resume.find({ owner: req.user.id }).sort({
      uploadDate: -1,
      createdAt: -1,
    });
    res.json(resumes);
  } catch (error) {
    next(error);
  }
});

// POST upload a new resume version (PDF + metadata)
router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    const { versionName, description, skills, uploadDate } = req.body;

    if (!versionName || !versionName.trim()) {
      return res
        .status(400)
        .json({ message: 'Resume version name is required.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file.' });
    }

    const uploaded = await uploadResumePdf(
      req.file.buffer,
      req.file.originalname
    );

    const parsedSkills =
      typeof skills === 'string'
        ? skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : Array.isArray(skills)
          ? skills
          : [];

    const resume = await Resume.create({
      owner: req.user.id,
      versionName: versionName.trim(),
      description: description ? description.trim() : '',
      skills: parsedSkills,
      uploadDate: uploadDate || new Date().toISOString().split('T')[0],
      fileName: req.file.originalname,
      fileUrl: uploaded.fileUrl,
      cloudinaryPublicId: uploaded.cloudinaryPublicId,
      storageType: uploaded.storageType,
      fileSize: req.file.size,
    });

    res.status(201).json(resume);
  } catch (error) {
    next(error);
  }
});

// GET download resume PDF
router.get('/:id/download', async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, owner: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' });
    }

    if (resume.storageType === 'cloudinary' && resume.fileUrl) {
      return res.redirect(resume.fileUrl);
    }

    if (resume.storageType === 'local' && resume.fileUrl) {
      const localPath = getLocalResumePath(resume.fileUrl);
      if (!fs.existsSync(localPath)) {
        return res
          .status(404)
          .json({ message: 'Resume file not found on server.' });
      }
      return res.download(localPath, resume.fileName || 'resume.pdf');
    }

    return res.status(404).json({ message: 'No PDF attached to this resume.' });
  } catch (error) {
    next(error);
  }
});

// DELETE remove resume record and file
router.delete('/:id', async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, owner: req.user.id });
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' });
    }

    await deleteResumeFile(resume);
    await Resume.findOneAndDelete({ _id: req.params.id, owner: req.user.id });

    res.json({ message: 'Resume deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
