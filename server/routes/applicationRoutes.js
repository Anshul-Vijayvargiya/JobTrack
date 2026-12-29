import express from 'express';
import Application, { APPLICATION_STATUSES } from '../models/Application.js';

const router = express.Router();

// GET all applications (sorted by appliedDate descending by default)
router.get('/', async (req, res, next) => {
  try {
    const applications = await Application.find({ owner: req.user.id }).sort({
      appliedDate: -1,
      createdAt: -1,
    });
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

// GET single application by ID
router.get('/:id', async (req, res, next) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, owner: req.user.id });
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    res.json(application);
  } catch (error) {
    next(error);
  }
});

// POST create a new application
router.post('/', async (req, res, next) => {
  try {
    const application = await Application.create({ ...req.body, owner: req.user.id });
    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
});

// PUT update an existing application
router.put('/:id', async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    delete updateData.owner;
    delete updateData._id;
    const updated = await Application.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// PATCH update status only
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid application status.' });
    }

    const updated = await Application.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE remove an application
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Application.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: 'Application not found.' });
    }
    res.json({ message: 'Application deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
