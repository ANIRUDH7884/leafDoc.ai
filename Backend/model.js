import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema(
  {
    disease: {
      type: String,
      required: true,
      trim: true,
    },
    confidence: {
      type: Number,
      required: true,
    },
    advice: {
      status: { type: String, required: true },
      summary: { type: String, required: true },
      organic_treatment: [{ type: String }],
      prevention_tips: [{ type: String }],
    },
  },
  { timestamps: true }
);

const Scan = mongoose.model('Scan', scanSchema);
export default Scan;