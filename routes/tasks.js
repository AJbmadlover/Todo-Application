// routes/tasks.js
const express = require('express');
const router = express.Router();
const Task = require('../models/tasks');
const { body, validationResult } = require('express-validator');
const requireAuth  = require('../middleware/auth');

// Helper to load user's task and ensure ownership
async function findTaskForUser(taskId, userId) {
  return Task.findOne({ _id: taskId, userId });
}

// Dashboard (list tasks with filter)
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId;
    const status = req.query.status || 'pending'; // default view pending
    const filter = status === 'all' ? { userId } : { userId, status };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    const counts = {
      pending: await Task.countDocuments({ userId, status: 'pending' }),
      completed: await Task.countDocuments({ userId, status: 'completed' }),
      deleted: await Task.countDocuments({ userId, status: 'deleted' })
    };
    res.render('dashboard', { tasks, counts, activeStatus: status });
  } catch (err) { next(err); }
});

// Create task
router.post('/',
  requireAuth,
  body('title').isLength({ min: 1 }).trim().escape(),
  body('description').optional().trim().escape(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).redirect('/dashboard'); // keep it simple for UI
      }
      const { title, description } = req.body;
      const task = await Task.create({ userId: req.session.userId, title, description });
      res.redirect('/dashboard');
    } catch (err) { next(err); }
  });

// Update task (partial)
router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const task = await findTaskForUser(id, userId);
    if (!task) return res.status(404).json({ error: 'Not found' });
    const updates = {};
    if (req.body.title) updates.title = req.body.title;
    if (req.body.description) updates.description = req.body.description;
    if (req.body.status && ['pending','completed','deleted'].includes(req.body.status)) updates.status = req.body.status;
    await Task.updateOne({ _id: id }, { $set: updates });
    res.json({ success: true });
  } catch (err) { next(err); }
});

// Mark complete
router.post('/:id/complete', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const task = await findTaskForUser(id, userId);
    if (!task) return res.status(404).redirect('/dashboard');
    task.status = 'completed';
    await task.save();
    res.redirect('/dashboard');
  } catch (err) { next(err); }
});

// Soft delete
router.post('/:id/delete', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.session.userId;
    const task = await findTaskForUser(id, userId);
    if (!task) return res.status(404).redirect('/dashboard');
    task.status = 'deleted';
    await task.save();
    res.redirect('/dashboard');
  } catch (err) { next(err); }
});

module.exports = router;
