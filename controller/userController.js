import { User, Product } from "../model/userModel.js";
import jwt from 'jsonwebtoken'; // Add JWT for token creation

// CREATE PRODUCT (for single image)
export const create = async (req, res) => {
  try {
    const { name, price } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : "";
    const productExist = await Product.findOne({ name });
    
    if (productExist) {
      return res.status(400).json({ 
        success: false, 
        message: "Product already exists" 
      });
    }
    
    const newProduct = new Product({ name, price, image });
    const saveData = await newProduct.save();
    res.status(201).json({ 
      success: true, 
      message: "Product created successfully",
      product: saveData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// REGISTER USER
export const reguser = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const userExist = await User.findOne({ email });
    
    if (userExist) {
      return res.status(400).json({ 
        success: false, 
        message: "User already exists" 
      });
    }
    
    const newUser = new User({ name, email, phone });
    const saveData = await newUser.save();
    res.status(201).json({ 
      success: true, 
      message: "User registered successfully",
      user: saveData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// LOGIN USER
// export const loginUser = async (req, res) => {
//     const { name, email } = req.body;
//     try {
//         const user = await User.findOne({
//             name: name.trim().toLowerCase(),
//             email: email.trim().toLowerCase()
//         });

//         if (!user) {
//             return res.status(401).json({ 
//                 success: false, 
//                 message: "Invalid credentials" 
//             });
//         }
        
//         // Remove the two lines that use localStorage.setItem() and response.data
//         // The backend should only SEND data.

//         // Admin Login Response
//         if (user.name === "admin" && user.email === "admin@gmail.com") {
//             return res.status(200).json({
//                 success: true,
//                 message: "Admin login successful",
//                 name: user.name,
//                 email: user.email,
//                 role: "admin",
//                 userId: user._id // <--- Send the User ID here
//             });
//         }
        
//         // Regular User Login Response
//         res.status(200).json({
//             success: true,
//             message: "Login successful",
//             name: user.name,
//             email: user.email,
//             role: "user",
//             userId: user._id // <--- Send the User ID here
//         });
//     } catch (error) {
//         res.status(500).json({ 
//             success: false, 
//             message: error.message 
//         });
//     }
// };

// GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const userData = await User.find();
    if (!userData.length) {
      return res.status(404).json({ 
        success: false, 
        message: "User data not found" 
      });
    }
    res.status(200).json({ 
      success: true, 
      users: userData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};


export const getAllProducts = async (req, res) => {
  try {
    const userId = req.query.userId; // optional

    let productData;
    if (userId) {
      productData = await Product.find({ userId });
    } else {
      productData = await Product.find(); // fetch all products
    }

    if (!productData.length) {
      return res.status(404).json({ 
        success: false, 
        message: "Product data not found" 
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
};



// ADD PRODUCT (for multiple images)
export const addProduct = async (req, res) => {
  try {
    console.log('Request body:', req.body);
    console.log('Uploaded files:', req.files);
    
    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No images uploaded' 
      });
    }
    
    // Extract product data from request body
    const { name, description, price, category, subCategory, sizes, bestseller } = req.body;
    
    // Validate required fields
    if (!name || !description || !price || !category || !subCategory) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields' 
      });
    }
    
    // Check for duplicate product name
    const productExist = await Product.findOne({ name });
    if (productExist) {
      return res.status(400).json({ 
        success: false, 
        message: 'Product with this name already exists' 
      });
    }
    
    // Process sizes: if provided, split and trim, otherwise use empty array
    const sizesArray = sizes ? sizes.split(',').map(size => size.trim()) : [];
    
    // Create product object
    const productData = {
      name,
      description,
      price: parseFloat(price),
      category,
      subCategory,
      sizes: sizesArray,
      bestseller: bestseller === 'true',
      images: req.files.map(file => `/uploads/${file.filename}`)
    };
    
    // Save to database
    const newProduct = new Product(productData);
    await newProduct.save();
    
    // Send success response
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
};

// DELETE USER
export const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    const userExist = await User.findById(id);
    if (!userExist) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }
    await User.findByIdAndDelete(id);
    res.status(200).json({ 
      success: true, 
      message: "User deleted successfully" 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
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
};

export const update = async (req, res) => {
  try {
    const id = req.params.id;
    // Find the user by ID
    const userExist = await User.findById(id);

    if (!userExist) {
      return res.status(404).json({
        success: false,
        message: "User not found for update"
      });
    }

    // Use findByIdAndUpdate to update the user with the request body data.
    // { new: true } returns the updated document.
    // We explicitly exclude the password from the response using .select('-password').
    const updatedUser = await User.findByIdAndUpdate(id, req.body, { new: true })
      .select('-password'); 

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: updatedUser
    });
    
  } catch (error) {
    // This will catch validation errors or database issues
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Corrected LOGIN USER to generate a token
export const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });

        if (!user || user.password !== password) { // Simple password check, but consider bcrypt
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        // Generate a JWT token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            userId: user._id,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ----------------------------------------------------
// NEW CART CONTROLLER FUNCTIONS
// ----------------------------------------------------

// GET USER'S CART
export const getUserCart = async (req, res) => {
    try {
        const userId = req.user.id; // Get user ID from the authenticated token
        const user = await User.findById(userId)
            .populate({
                path: 'cart.productId',
                model: 'Product',
                select: 'name price image sizes category' // Populate with product details
            });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.status(200).json({ success: true, cart: user.cart });
    } catch (err) {
        console.error('Error fetching cart:', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// ADD OR UPDATE ITEM IN CART
export const addToCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const { productId, size, quantity } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const cartItemIndex = user.cart.findIndex(
            item => item.productId.toString() === productId && item.size === size
        );

        if (cartItemIndex > -1) {
            user.cart[cartItemIndex].quantity += quantity;
        } else {
            user.cart.push({ productId, size, quantity });
        }

        await user.save();

        const updatedUser = await User.findById(userId).populate('cart.productId');
        res.status(200).json({ success: true, cart: updatedUser.cart });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// REMOVE ITEM FROM CART
export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.id;
        const itemId = req.params.itemId;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        user.cart = user.cart.filter(item => item._id.toString() !== itemId);

        await user.save();

        const updatedUser = await User.findById(userId).populate('cart.productId');
        res.status(200).json({ success: true, cart: updatedUser.cart });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// UPDATE ITEM QUANTITY
export const updateCartQuantity = async (req, res) => {
    try {
        const userId = req.user.id;
        const itemId = req.params.itemId;
        const { quantity } = req.body;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const cartItem = user.cart.id(itemId); // Use Mongoose's subdocument ID finder
        if (!cartItem) {
            return res.status(404).json({ success: false, message: 'Cart item not found' });
        }

        cartItem.quantity = quantity;
        await user.save();

        const updatedUser = await User.findById(userId).populate('cart.productId');
        res.status(200).json({ success: true, cart: updatedUser.cart });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};