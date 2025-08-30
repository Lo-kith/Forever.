// Example: userModel.js (assuming both User and Product schemas are here)
import mongoose from 'mongoose';

// User Schema (Placeholder, adjust as per your actual User model)
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    // Add other fields like password, phone, etc.
});
export const User = mongoose.model('User', userSchema);


// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: [{ type: String, required: true }],
  category: { type: String, required: true },
  subCategory: { type: String, required: true },
  sizes: [{ type: String, required: true }],
  date: { type: Date, default: Date.now },
  bestseller: { type: Boolean, default: false },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});


export const Product = mongoose.model('Product', productSchema);