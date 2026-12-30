const mongoose = require('mongoose');
const Decision = require('../models/Decision');
const Reflection = require('../models/Reflection');

exports.overview = async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const total = await Decision.countDocuments({ userId });

  const decisionIds = await Decision.find({ userId }).distinct('_id');
  const reflections = await Reflection.find({ decisionId: { $in: decisionIds } });

  const reflectionCount = reflections.length;
  const withoutReflection = total - reflectionCount;
  const completionPct = total === 0 ? 0 : Math.round((reflectionCount / total) * 100);

  const metCount = reflections.filter((r) => r.expectationMet === 'Yes').length;
  const expectationsMetPct = reflectionCount === 0 ? 0 : Math.round((metCount / reflectionCount) * 100);

  const emotionalAgg = await Decision.aggregate([
    { $match: { userId } },
    { $group: { _id: '$emotionalState', count: { $sum: 1 } } },
  ]);
  const categoryAgg = await Decision.aggregate([
    { $match: { userId } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  res.json({
    total,
    expectationsMetPct,
    reflectionCompletionPct: completionPct,
    decisionsWithoutReflection: withoutReflection,
    emotionalDistribution: emotionalAgg.map((x) => ({ name: x._id, value: x.count })),
    categoryDistribution: categoryAgg.map((x) => ({ name: x._id, value: x.count })),
  });
};
