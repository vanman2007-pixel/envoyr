import { Router } from 'express';
import mongoose from 'mongoose';
import Issue from './Issue.js';
import { findSimilar } from './similarity.js';
import { investigate } from './investigate.js';
import { validateIssue } from './validate.js';

const router = Router();

router.post('/', async (req, res) => {
  const { issue, errors } = validateIssue(req.body);
  if (errors.length) return res.status(400).json({ errors });

  const saved = await Issue.create(issue);
  const past = await Issue.find({ repoUrl: saved.repoUrl, _id: { $ne: saved._id } })
    .sort({ createdAt: -1 }).limit(500).lean();

  saved.report = {
    ...(await investigate(issue)),
    history: { status: 'ok', data: findSimilar(issue, past) },
    note: 'Matches and causes are suggestions. The bug has not been reproduced or verified.',
  };
  await saved.save();
  res.status(201).json(saved);
});

router.get('/', async (req, res) => {
  res.json(await Issue.find().select('title repoUrl status createdAt').sort({ createdAt: -1 }).limit(50));
});

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Issue not found' });
  next();
});

router.get('/:id', async (req, res) => {
  const found = await Issue.findById(req.params.id);
  if (!found) return res.status(404).json({ error: 'Issue not found' });
  res.json(found);
});

router.patch('/:id/resolve', async (req, res) => {
  const solution = typeof req.body?.solution === 'string' ? req.body.solution.trim() : '';
  if (!solution || solution.length > 5000) return res.status(400).json({ error: 'solution is required (max 5000 characters)' });
  const found = await Issue.findByIdAndUpdate(req.params.id, { solution, status: 'resolved' }, { returnDocument: 'after' });
  if (!found) return res.status(404).json({ error: 'Issue not found' });
  res.json(found);
});

export default router;
