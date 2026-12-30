const Decision = require('../models/Decision');
const Reflection = require('../models/Reflection');

async function ensureOwnership(req) {
  const decision = await Decision.findOne({ _id: req.params.id, userId: req.user._id });
  return decision;
}

exports.get = async (req, res) => {
  const decision = await ensureOwnership(req);
  if (!decision) return res.status(404).json({ message: 'Decision not found' });
  const reflection = await Reflection.findOne({ decisionId: decision._id });
  res.json(reflection || null);
};

exports.create = async (req, res) => {
  const decision = await ensureOwnership(req);
  if (!decision) return res.status(404).json({ message: 'Decision not found' });
  const existing = await Reflection.findOne({ decisionId: decision._id });
  if (existing) return res.status(400).json({ message: 'Reflection already exists' });
  const reflection = await Reflection.create({ ...req.body, decisionId: decision._id });
  res.status(201).json(reflection);
};

exports.update = async (req, res) => {
  const decision = await ensureOwnership(req);
  if (!decision) return res.status(404).json({ message: 'Decision not found' });
  const reflection = await Reflection.findOneAndUpdate(
    { decisionId: decision._id },
    { ...req.body, reviewedAt: new Date() },
    { new: true, runValidators: true }
  );
  if (!reflection) return res.status(404).json({ message: 'Reflection not found' });
  res.json(reflection);
};
