const mongoose = require('mongoose');

const decisionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    situation: { type: String, required: true, maxlength: 4000 },
    optionsConsidered: [{ type: String, maxlength: 500 }],
    decisionTaken: { type: String, required: true, maxlength: 2000 },
    reasoning: { type: String, maxlength: 4000 },
    expectedOutcome: { type: String, maxlength: 2000 },
    emotionalState: {
      type: String,
      enum: ['Calm', 'Pressured', 'Confused', 'Confident'],
      required: true,
    },
    category: {
      type: String,
      enum: ['Career', 'Academic', 'Personal', 'Other'],
      default: 'Other',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Decision', decisionSchema);
