// controllers/userController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import User from '@/models/User';
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary';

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

export async function getAllUsers() {
  try {
    const users = await User.find().select('-password');
    return NextResponse.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { message: "Error fetching users" },
      { status: 500 }
    );
  }
}

export async function getUserById(request, params) {
  try {
    const { id: userId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId).select('-password');

    if (!user) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(user);

  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { message: "Failed to fetch user data" },
      { status: 500 }
    );
  }
}

export async function createUser(request) {
  try {
    console.log("=== USER CREATION ATTEMPT ===");
    console.log("Authenticated user role:", request.user?.role);

    const formData = await request.formData();
    const email = formData.get('email');
    const fullName = formData.get('fullName');
    const role = formData.get('role');
    const file = formData.get('image');
    
    console.log("Received data:", { 
      email: email || 'undefined', 
      fullName: fullName || 'undefined',
      role: role || 'undefined', 
      hasImage: !!file
    });

    if (!email || !fullName || !role) {
      return NextResponse.json(
        { message: 'Email, full name, and role are required' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    if (!email.toLowerCase().endsWith("@dlsu.edu.ph")) {
      return NextResponse.json(
        { message: 'Please enter a valid DLSU email address' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 400 }
      );
    }

    const normalizedRole = role.toLowerCase().trim();
    if (!validRoles.includes(normalizedRole)) {
      return NextResponse.json(
        { message: 'Invalid role specified' },
        { status: 400 }
      );
    }

    if (executiveBoardRoles.includes(normalizedRole) && !file) {
      return NextResponse.json(
        { message: 'Photo is required for Executive Board members' },
        { status: 400 }
      );
    }

    let imageUrl = null;
    let cloudinaryId = null;

    if (file && file.size > 0) {
      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadResult = await uploadToCloudinary(buffer, 'dss-users');
        imageUrl = uploadResult.secure_url;
        cloudinaryId = uploadResult.public_id;
        console.log("Image uploaded to Cloudinary:", imageUrl);
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
        return NextResponse.json(
          { message: 'Failed to upload image' },
          { status: 500 }
        );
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
    return NextResponse.json(userResponse, { status: 201 });
  } catch (error) {
    console.error("Error adding user:", error);
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { 
          message: 'Validation error', 
          details: Object.values(error.errors).map(err => err.message) 
        },
        { status: 400 }
      );
    }
    
    if (error.code === 11000) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: "Error adding user" },
      { status: 500 }
    );
  }
}

export async function updateUser(request, params) {
  try {
    const { id: userId } = await params;
    
    const formData = await request.formData();
    const email = formData.get('email');
    const fullName = formData.get('fullName');
    const role = formData.get('role');
    const file = formData.get('image');
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    if (email && email !== user.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return NextResponse.json(
          { message: 'Invalid email format' },
          { status: 400 }
        );
      }

      if (!email.toLowerCase().endsWith("@dlsu.edu.ph")) {
        return NextResponse.json(
          { message: 'Please enter a valid DLSU email address' },
          { status: 400 }
        );
      }

      const existingUser = await User.findOne({ 
        email: email.toLowerCase(),
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        return NextResponse.json(
          { message: 'Email already in use' },
          { status: 400 }
        );
      }
    }

    let normalizedRole = user.role;
    if (role) {
      normalizedRole = role.toLowerCase().trim();
      if (!validRoles.includes(normalizedRole)) {
        return NextResponse.json(
          { message: 'Invalid role specified' },
          { status: 400 }
        );
      }
    }

    let imageUrl = user.image;
    let cloudinaryId = user.cloudinary_id;

    if (file && file.size > 0) {
      try {
        if (user.cloudinary_id) {
          await deleteFromCloudinary(user.cloudinary_id);
        }
        
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadResult = await uploadToCloudinary(buffer, 'dss-users');
        imageUrl = uploadResult.secure_url;
        cloudinaryId = uploadResult.public_id;
        console.log("New image uploaded to Cloudinary:", imageUrl);
      } catch (uploadError) {
        console.error("Error uploading to Cloudinary:", uploadError);
        return NextResponse.json(
          { message: 'Failed to upload image' },
          { status: 500 }
        );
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
    
    return NextResponse.json({
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error("Error updating user:", error);
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { 
          message: 'Validation error', 
          details: Object.values(error.errors).map(err => err.message) 
        },
        { status: 400 }
      );
    }
    
    if (error.code === 11000) {
      return NextResponse.json(
        { message: 'Email already in use' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: "Error updating user" },
      { status: 500 }
    );
  }
}

export async function deleteUser(request, params) {
  try {
    const { id: userId } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    const userToDelete = await User.findById(userId);
    if (!userToDelete) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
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
    
    return NextResponse.json({ 
      message: 'User deleted successfully',
      deletedUser: {
        email: userToDelete.email,
        fullName: userToDelete.fullName,
        role: userToDelete.role
      }
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { message: "Error deleting user" },
      { status: 500 }
    );
  }
}

export async function deleteUserImage(request, params) {
  try {
    const { id: userId } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        { message: 'Invalid user ID format' },
        { status: 400 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json(
        { message: 'User not found' },
        { status: 404 }
      );
    }

    if (user.cloudinary_id) {
      try {
        await deleteFromCloudinary(user.cloudinary_id);
        console.log(`Deleted image for user: ${user.email}`);
      } catch (cloudinaryError) {
        console.error("Error deleting image from Cloudinary:", cloudinaryError);
        return NextResponse.json(
          { message: 'Failed to delete image from Cloudinary' },
          { status: 500 }
        );
      }
    }

    user.image = null;
    user.cloudinary_id = null;
    await user.save();

    return NextResponse.json({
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
    return NextResponse.json(
      { message: "Error removing image" },
      { status: 500 }
    );
  }
}