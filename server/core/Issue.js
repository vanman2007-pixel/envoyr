import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  description: { type: String, required: true, maxlength: 5000 },
  repoUrl: { type: String, required: true },
  environment: { type: mongoose.Schema.Types.Mixed, default: {} },
  report: { type: mongoose.Schema.Types.Mixed, default: null },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  solution: { type: String, default: '', maxlength: 5000 },
}, { timestamps: true, minimize: false });

export default mongoose.model('Issue', issueSchema);
