const Decision = require('../models/Decision');
const Reflection = require('../models/Reflection');

exports.create = async (req, res) => {
  const payload = { ...req.body, userId: req.user._id };
  const decision = await Decision.create(payload);
  res.status(201).json(decision);
};

exports.list = async (req, res) => {
  const { category, emotionalState, q } = req.query;
  const filter = { userId: req.user._id };
  if (category) filter.category = category;
  if (emotionalState) filter.emotionalState = emotionalState;
  if (q) filter.title = { $regex: q, $options: 'i' };
  const decisions = await Decision.find(filter).sort({ createdAt: -1 });
  res.json(decisions);
};

exports.getOne = async (req, res) => {
  const decision = await Decision.findOne({ _id: req.params.id, userId: req.user._id });
  if (!decision) return res.status(404).json({ message: 'Decision not found' });
  const reflection = await Reflection.findOne({ decisionId: decision._id });
  res.json({ decision, reflection });
};

exports.update = async (req, res) => {
  const decision = await Decision.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!decision) return res.status(404).json({ message: 'Decision not found' });
  res.json(decision);
};

exports.remove = async (req, res) => {
  const decision = await Decision.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!decision) return res.status(404).json({ message: 'Decision not found' });
  await Reflection.deleteOne({ decisionId: decision._id });
  res.json({ message: 'Deleted' });
};
