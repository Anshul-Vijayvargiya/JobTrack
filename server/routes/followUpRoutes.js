import express from 'express';
import FollowUp, { REMINDER_STATUSES } from '../models/FollowUp.js';

const router = express.Router();

// GET all follow-up reminders
router.get('/', async (req, res, next) => {
  try {
    const followUps = await FollowUp.find({ owner: req.user.id }).sort({ followUpDate: 1 });
    res.json(followUps);
  } catch (error) {
    next(error);
  }
});

// POST create a new follow-up reminder
router.post('/', async (req, res, next) => {
  try {
    const followUp = await FollowUp.create({ ...req.body, owner: req.user.id });
    res.status(201).json(followUp);
  } catch (error) {
    next(error);
  }
});

// PUT update a follow-up reminder
router.put('/:id', async (req, res, next) => {
  try {
    const updated = await FollowUp.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Follow-up reminder not found.' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// PATCH toggle or set reminder status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!REMINDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid reminder status.' });
    }

    const updated = await FollowUp.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Follow-up reminder not found.' });
    }
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// DELETE remove a follow-up reminder
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await FollowUp.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: 'Follow-up reminder not found.' });
    }
    res.json({ message: 'Follow-up reminder deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
