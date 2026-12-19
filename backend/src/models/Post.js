import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true }
}, { _id: false });

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 }
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  username: { type: String, required: true },
  text: { type: String, trim: true, maxlength: 2000, default: '' },
  imageUrl: { type: String, trim: true, default: '' },
  likes: { type: [likeSchema], default: [] },
  comments: { type: [commentSchema], default: [] }
}, { timestamps: true });

postSchema.index({ createdAt: -1 });
export default mongoose.model('Post', postSchema);
