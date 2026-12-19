import Post from '../models/Post.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const shapePost = (post, viewerId) => ({
  id: post._id, userId: post.author?._id || post.author, username: post.username,
  text: post.text, imageUrl: post.imageUrl, likes: post.likes,
  comments: post.comments, likesCount: post.likes.length,
  commentsCount: post.comments.length,
  likedByMe: post.likes.some((like) => String(like.userId) === String(viewerId)),
  createdAt: post.createdAt, updatedAt: post.updatedAt
});

export const listPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(20, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const [posts, total] = await Promise.all([
    Post.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Post.countDocuments()
  ]);
  res.json({ posts: posts.map((p) => shapePost(p, req.user?._id)), page, pages: Math.ceil(total / limit), total });
});

export const createPost = asyncHandler(async (req, res) => {
  const text = String(req.body.text || '').trim();
  const imageUrl = String(req.body.imageUrl || '').trim();
  if (!text && !imageUrl) return res.status(400).json({ message: 'Add some text or an image before publishing.' });
  if (text.length > 2000) return res.status(400).json({ message: 'Posts can be up to 2,000 characters.' });
  if (imageUrl && !/^https:\/\//i.test(imageUrl)) return res.status(400).json({ message: 'Image URL must use HTTPS.' });
  const post = await Post.create({ author: req.user._id, username: req.user.username, text, imageUrl });
  res.status(201).json({ post: shapePost(post, req.user._id) });
});

export const toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found.' });
  const existing = post.likes.findIndex((like) => String(like.userId) === String(req.user._id));
  if (existing >= 0) post.likes.splice(existing, 1);
  else post.likes.push({ userId: req.user._id, username: req.user.username });
  await post.save();
  res.json({ likes: post.likes, likesCount: post.likes.length, likedByMe: existing < 0 });
});

export const addComment = asyncHandler(async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text || text.length > 500) return res.status(400).json({ message: 'Comment must contain 1–500 characters.' });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found.' });
  post.comments.push({ userId: req.user._id, username: req.user.username, text });
  await post.save();
  res.status(201).json({ comments: post.comments, commentsCount: post.comments.length });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found.' });
  if (String(post.author) !== String(req.user._id)) return res.status(403).json({ message: 'You can only delete your own posts.' });
  await post.deleteOne();
  res.json({ message: 'Post deleted.' });
});
