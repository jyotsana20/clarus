const mongoose = require('mongoose');

const reflectionSchema = new mongoose.Schema(
  {
    decisionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Decision',
      required: true,
      unique: true,
    },
    actualOutcome: { type: String, required: true, maxlength: 4000 },
    expectationMet: { type: String, enum: ['Yes', 'No', 'Partially'], required: true },
    lessonLearned: { type: String, maxlength: 2000 },
    chooseDifferently: { type: Boolean, default: false },
    reviewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reflection', reflectionSchema);
