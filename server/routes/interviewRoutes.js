import express from 'express';
import Interview from '../models/Interview.js';

const router = express.Router();

// GET all interviews
router.get('/', async (req, res, next) => {
  try {
    const interviews = await Interview.find({ owner: req.user.id }).sort({
      interviewDate: 1,
      interviewTime: 1,
    });
    res.json(interviews);
  } catch (error) {
    next(error);
  }
});

// POST create a new interview
router.post('/', async (req, res, next) => {
  try {
    const interview = await Interview.create({ ...req.body, owner: req.user.id });
    res.status(201).json(interview);
  } catch (error) {
    next(error);
  }
});

// PUT update an interview
router.put('/:id', async (req, res, next) => {
  try {
    const updated = await Interview.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Interview not found.' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE remove an interview
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Interview.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: 'Interview not found.' });
    }
    res.json({ message: 'Interview deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
