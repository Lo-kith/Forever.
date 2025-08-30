import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
// Assuming your Product model export is correct (e.g., from userModel.js)
// If your model file exports an object, adjust import: 
// import { Product } from '../model/userModel.js'; 
import { Product } from '../model/userModel.js'; // Adjust path as needed

// Get current directory (Standard for ES Modules in Node.js)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// File upload configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

// =================================================================
// GET ALL PRODUCTS (Filtered by User ID)
// GET /api/products?userId=<id_or_email>
// =================================================================
router.get('/', async (req, res) => {
    try {
        const { userId } = req.query;
        
        if (!userId) {
            return res.status(400).json({ 
                success: false, 
                message: "User ID is required" 
            });
        }
        
        const productData = await Product.find({ userId });
        
        if (!productData.length) {
            return res.status(404).json({ 
                success: false, 
                message: "Product data not found for this user." 
            });
        }
        
        res.status(200).json({ 
            success: true, 
            products: productData 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// =================================================================
// ADD PRODUCT (for multiple images)
// POST /api/products
// =================================================================
router.post('/', upload.array('images', 4), async (req, res) => {
    try {
        console.log('Request body:', req.body);
        
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'No images uploaded' 
            });
        }
        
        // 🌟 FIX 1: Extract userId 🌟
        const { name, description, price, category, subCategory, sizes, bestseller, userId } = req.body;
        
        // Validate required fields (including userId)
        if (!name || !description || !price || !category || !subCategory || !userId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required fields (including userId)' 
            });
        }
        
        // Check for duplicate product name (scoped by user ID for better check)
        const productExist = await Product.findOne({ name, userId });
        if (productExist) {
            return res.status(400).json({ 
                success: false, 
                message: 'Product with this name already exists for this user.' 
            });
        }
        
        // Process sizes
        const sizesArray = sizes ? sizes.split(',').map(size => size.trim()) : [];
        
        const productData = {
            name,
            description,
            price: parseFloat(price),
            category,
            subCategory,
            sizes: sizesArray,
            bestseller: bestseller === 'true',
            images: req.files.map(file => `/uploads/${file.filename}`),
            userId // 🌟 FIX 2: Include userId in the data saved 🌟
        };
        
        const newProduct = new Product(productData);
        await newProduct.save();
        
        res.status(201).json({ 
            success: true, 
            message: 'Product added successfully',
            product: newProduct
        });
    } catch (error) {
        console.error('Error adding product:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error adding product',
            error: error.message 
        });
    }
});

// =================================================================
// DELETE PRODUCT (unchanged)
// =================================================================
router.delete('/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const productExist = await Product.findById(id);
        if (!productExist) {
            return res.status(404).json({ 
                success: false, 
                message: "Product not found" 
            });
        }
        await Product.findByIdAndDelete(id);
        res.status(200).json({ 
            success: true, 
            message: "Product deleted successfully" 
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: error.message 
        });
    }
});

// The single image router.post('/create') is omitted for brevity, 
// as you are primarily using the array upload endpoint.

export default router;