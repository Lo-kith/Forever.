import express from 'express';
import authenticateToken from '../middleware/auth.js';
import {
  create,
  reguser,
  loginUser,
  getAllProducts,
  getAllUsers,
  update,
  deleteProduct,
  deleteUser,
  getUserCart,
  addToCart,
  removeFromCart,
  updateCartQuantity,
} from '../controller/userController.js';

const router = express.Router();

// User and product routes
router.post('/create', create);
router.post('/register', reguser);
router.post('/login', loginUser);
router.get('/products', getAllProducts);
router.get('/user', getAllUsers);
router.put('/update/:id', update);
router.delete('/deleteProduct/:id', deleteProduct);
router.delete('/deleteUser/:id', deleteUser);

// Cart routes (with authentication)
router.get('/cart', authenticateToken, getUserCart);
router.post('/cart', authenticateToken, addToCart);
router.delete('/cart/:itemId', authenticateToken, removeFromCart);
router.put('/cart/:itemId', authenticateToken, updateCartQuantity);

export default router;
