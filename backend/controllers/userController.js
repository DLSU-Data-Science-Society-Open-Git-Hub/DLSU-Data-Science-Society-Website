const mongoose = require("mongoose");
const User = require("../models/User");
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");

const validRoles = [
  'data and research head',
  'events and activities head',
  'external relations head',
  'human resources head',
  'marketing head',
  'data and research officer',
  'events and activities officer',
  'external relations officer',
  'human resources officer',
  'marketing officer',
  'vice president',
  'president',
  'secretary'
];

const executiveBoardRoles = [
  'data and research head',
  'events and activities head',
  'external relations head',
  'human resources head',
  'marketing head',
  'vice president',
  'president',
  'secretary'
];

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Error fetching users" });
  }
};

const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Error fetching user" });
  }
};

const createUser = async (req, res) => {
  try {
    console.log("=== USER CREATION ATTEMPT ===");
    console.log("Authenticated user role:", req.user.role);

    const { email, fullName, role } = req.body;
    const file = req.file;
    
    console.log("Received data:", { 
      email: email || 'undefined', 
      fullName: fullName || 'undefined',
      role: role || 'undefined', 
      hasImage: !!file
    });

    if (!email || !fullName || !role) {
      return res.status(400).json({ message: 'Email, full name, and role are required' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (!email.toLowerCase().endsWith("@dlsu.edu.ph")) {
      return res.status(400).json({ message: 'Please enter a valid DLSU email address' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const normalizedRole = role.toLowerCase().trim();
    if (!validRoles.includes(normalizedRole)) {
      return res.status(400).json({ message: 'Invalid role specified' });
    }

    if (executiveBoardRoles.includes(normalizedRole) && !file) {
      return res.status(400).json({ 
        message: 'Photo is required for Executive Board members' 
      });
    }

    let imageUrl = null;
    let cloudinaryId = null;

    if (file) {
      try {
        const uploadResult = await uploadToCloudinary(file.buffer, 'dss-users');
        imageUrl = uploadResult.secure_url;
        cloudinaryId = uploadResult.public_id;
        console.log("Image uploaded to Cloudinary:", imageUrl);
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
        return res.status(500).json({ message: 'Failed to upload image' });
      }
    }

    const newUser = new User({
      email: email.toLowerCase().trim(),
      fullName: fullName.trim(),
      role: normalizedRole,
      image: imageUrl,
      cloudinary_id: cloudinaryId
    });

    await newUser.save();

    const userResponse = {
      _id: newUser._id,
      email: newUser.email,
      fullName: newUser.fullName,
      role: newUser.role,
      image: newUser.image,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt
    };

    console.log("User created successfully:", userResponse.email);
    res.status(201).json(userResponse);
  } catch (error) {
    console.error("Error adding user:", error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    res.status(500).json({ message: "Error adding user" });
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const { email, fullName, role } = req.body;
    const file = req.file;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email !== user.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }

      if (!email.toLowerCase().endsWith("@dlsu.edu.ph")) {
        return res.status(400).json({ message: 'Please enter a valid DLSU email address' });
      }

      const existingUser = await User.findOne({ 
        email: email.toLowerCase(),
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    let normalizedRole = user.role;
    if (role) {
      normalizedRole = role.toLowerCase().trim();
      if (!validRoles.includes(normalizedRole)) {
        return res.status(400).json({ message: 'Invalid role specified' });
      }
    }

    let imageUrl = user.image;
    let cloudinaryId = user.cloudinary_id;

    if (file) {
      try {
        if (user.cloudinary_id) {
          await deleteFromCloudinary(user.cloudinary_id);
        }
        
        const uploadResult = await uploadToCloudinary(file.buffer, 'dss-users');
        imageUrl = uploadResult.secure_url;
        cloudinaryId = uploadResult.public_id;
        console.log("New image uploaded to Cloudinary:", imageUrl);
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
        return res.status(500).json({ message: 'Failed to upload image' });
      }
    }

    const updates = {};
    if (email) updates.email = email.toLowerCase().trim();
    if (fullName) updates.fullName = fullName.trim();
    if (role) updates.role = normalizedRole;
    if (imageUrl !== user.image) updates.image = imageUrl;
    if (cloudinaryId !== user.cloudinary_id) updates.cloudinary_id = cloudinaryId;

    const updatedUser = await User.findByIdAndUpdate(
      userId, 
      updates, 
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json({
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error("Error updating user:", error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email already in use' });
    }
    
    res.status(500).json({ message: "Error updating user" });
  }
};

const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const userToDelete = await User.findById(userId);
    if (!userToDelete) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (userToDelete.cloudinary_id) {
      try {
        await deleteFromCloudinary(userToDelete.cloudinary_id);
        console.log(`Deleted image for user: ${userToDelete.email}`);
      } catch (cloudinaryError) {
        console.error("Error deleting image from Cloudinary:", cloudinaryError);
      }
    }
    
    await User.findByIdAndDelete(userId);
    res.json({ 
      message: 'User deleted successfully',
      deletedUser: {
        email: userToDelete.email,
        fullName: userToDelete.fullName,
        role: userToDelete.role
      }
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Error deleting user" });
  }
};

const deleteUserImage = async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'Invalid user ID format' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.cloudinary_id) {
      try {
        await deleteFromCloudinary(user.cloudinary_id);
        console.log(`Deleted image for user: ${user.email}`);
      } catch (cloudinaryError) {
        console.error("Error deleting image from Cloudinary:", cloudinaryError);
        return res.status(500).json({ message: 'Failed to delete image from Cloudinary' });
      }
    }

    user.image = null;
    user.cloudinary_id = null;
    await user.save();

    res.json({
      message: 'Image removed successfully',
      user: {
        _id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        image: user.image
      }
    });
  } catch (error) {
    console.error("Error removing user image:", error);
    res.status(500).json({ message: "Error removing image" });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deleteUserImage
};