// controllers/userController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import User from '@/models/User';
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary';
import {
  sanitizeString,
  sanitizeEmail,
  sanitizeRawString,
  isValidObjectId,
  ValidationError,
} from '@/lib/sanitize';
import { requireManageAccess } from '@/lib/authz';

// ---------------------------------------------------------------------------
// Security notes for this controller
//
//  1. ObjectId injection — isValidObjectId() guards all findById /
//     findByIdAndUpdate / findByIdAndDelete calls, including the $ne exclusion
//     in the duplicate-email check.
//
//  2. NoSQL operator injection via email fields
//     sanitizeEmail() guarantees a plain lowercase string — Mongoose's
//     implicit $eq wrapping then makes operator injection impossible.
//
//  3. XSS via stored text (fullName, role)
//     sanitizeString() HTML-escapes stored values.
//     Note: role is additionally validated against an allowlist (validRoles),
//     so even if escaping were bypassed the value must be a known string.
//
//  4. Allowlist enforcement for role
//     The role field is checked against validRoles AFTER sanitisation,
//     providing defence-in-depth against both injection and enumeration.
//
//  5. Type coercion — sanitizeString() / sanitizeEmail() throw on non-strings.
//
//  6. Access control — requireManageAccess() restricts create/update/delete
//     to Executive Board members and the Data and Research Officer. All
//     read endpoints (getAllUsers, getUserById) remain open to any
//     authenticated view as before.
// ---------------------------------------------------------------------------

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
  'secretary',
];

const LIMITS = {
  fullName: 100,
  role:     100,
};

const DLSU_DOMAIN = '@dlsu.edu.ph';

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

export async function getAllUsers() {
  try {
    const users = await User.find().select('-password');
    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ message: 'Error fetching users' }, { status: 500 });
  }
}

export async function getUserById(request, params) {
  try {
    const { id: userId } = await params;

    if (!isValidObjectId(userId)) {
      return NextResponse.json({ message: 'Invalid user ID format' }, { status: 400 });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ message: 'Failed to fetch user data' }, { status: 500 });
  }
}

export async function createUser(request) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    console.log('=== USER CREATION ATTEMPT ===');
    console.log('Authenticated user role:', request.user?.role);

    const formData = await request.formData();

    // ── Sanitise & validate fields ────────────────────────────────────────
    let email, fullName, normalizedRole;
    try {
      email         = sanitizeEmail(formData.get('email'));
      fullName      = sanitizeString(formData.get('fullName'), LIMITS.fullName, 'fullName');
      // Use sanitizeRawString for role so we can compare against the allowlist
      // without the value being HTML-escaped (the allowlist contains only safe chars)
      normalizedRole = sanitizeRawString(formData.get('role'), LIMITS.role, 'role').toLowerCase();
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    console.log('Received data:', { email, fullName, role: normalizedRole });

    if (!email || !fullName || !normalizedRole) {
      return NextResponse.json(
        { message: 'Email, full name, and role are required' },
        { status: 400 }
      );
    }

    // DLSU domain restriction
    if (!email.endsWith(DLSU_DOMAIN)) {
      return NextResponse.json(
        { message: 'Please enter a valid DLSU email address' },
        { status: 400 }
      );
    }

    // Role allowlist check (after sanitisation)
    if (!validRoles.includes(normalizedRole)) {
      return NextResponse.json({ message: 'Invalid role specified' }, { status: 400 });
    }

    // Duplicate email check — email is a guaranteed plain string
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Photo is optional for all roles — a default image is applied on the
    // frontend when none is present, so there's no server-side requirement.
    const file = formData.get('image');

    // ── Cloudinary upload ─────────────────────────────────────────────────
    let imageUrl     = null;
    let cloudinaryId = null;

    if (file && file.size > 0) {
      try {
        const bytes  = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadResult = await uploadToCloudinary(buffer, 'dss-users');
        imageUrl     = uploadResult.secure_url;
        cloudinaryId = uploadResult.public_id;
        console.log('Image uploaded to Cloudinary:', imageUrl);
      } catch (uploadError) {
        console.error('Error uploading to Cloudinary:', uploadError);
        return NextResponse.json({ message: 'Failed to upload image' }, { status: 500 });
      }
    }

    const newUser = new User({
      email,
      fullName,
      role:          normalizedRole,
      image:         imageUrl,
      cloudinary_id: cloudinaryId,
    });

    await newUser.save();

    const userResponse = {
      _id:       newUser._id,
      email:     newUser.email,
      fullName:  newUser.fullName,
      role:      newUser.role,
      image:     newUser.image,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
    };

    console.log('User created successfully:', userResponse.email);
    return NextResponse.json(userResponse, { status: 201 });
  } catch (error) {
    console.error('Error adding user:', error);

    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    if (error.code === 11000) {
      return NextResponse.json(
        { message: 'User with this email already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error adding user' }, { status: 500 });
  }
}

export async function updateUser(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: userId } = await params;

    if (!isValidObjectId(userId)) {
      return NextResponse.json({ message: 'Invalid user ID format' }, { status: 400 });
    }

    const formData = await request.formData();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // ── Sanitise optional fields ──────────────────────────────────────────
    let email, fullName, normalizedRole;
    try {
      const rawEmail    = formData.get('email');
      const rawFullName = formData.get('fullName');
      const rawRole     = formData.get('role');

      if (rawEmail)    email         = sanitizeEmail(rawEmail);
      if (rawFullName) fullName      = sanitizeString(rawFullName, LIMITS.fullName, 'fullName');
      if (rawRole)     normalizedRole = sanitizeRawString(rawRole, LIMITS.role, 'role').toLowerCase();
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    // Validate email change
    if (email && email !== user.email) {
      if (!email.endsWith(DLSU_DOMAIN)) {
        return NextResponse.json(
          { message: 'Please enter a valid DLSU email address' },
          { status: 400 }
        );
      }
      // Exclude current user's own id from duplicate check — use validated ObjectId
      const existingUser = await User.findOne({
        email,
        _id: { $ne: new mongoose.Types.ObjectId(userId) }, // explicitly construct ObjectId
      });
      if (existingUser) {
        return NextResponse.json({ message: 'Email already in use' }, { status: 400 });
      }
    }

    // Role allowlist check
    if (normalizedRole && !validRoles.includes(normalizedRole)) {
      return NextResponse.json({ message: 'Invalid role specified' }, { status: 400 });
    }

    // ── Cloudinary upload ─────────────────────────────────────────────────
    const file = formData.get('image');
    let imageUrl     = user.image;
    let cloudinaryId = user.cloudinary_id;

    if (file && file.size > 0) {
      try {
        if (user.cloudinary_id) await deleteFromCloudinary(user.cloudinary_id);
        const bytes  = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadResult = await uploadToCloudinary(buffer, 'dss-users');
        imageUrl     = uploadResult.secure_url;
        cloudinaryId = uploadResult.public_id;
        console.log('New image uploaded to Cloudinary:', imageUrl);
      } catch (uploadError) {
        console.error('Error uploading to Cloudinary:', uploadError);
        return NextResponse.json({ message: 'Failed to upload image' }, { status: 500 });
      }
    }

    const updates = {};
    if (email)         updates.email         = email;
    if (fullName)      updates.fullName      = fullName;
    if (normalizedRole) updates.role          = normalizedRole;
    if (imageUrl     !== user.image)          updates.image         = imageUrl;
    if (cloudinaryId !== user.cloudinary_id)  updates.cloudinary_id = cloudinaryId;

    const updatedUser = await User.findByIdAndUpdate(userId, updates, {
      new:           true,
      runValidators: true,
    }).select('-password');

    return NextResponse.json({ message: 'User updated successfully', user: updatedUser });
  } catch (error) {
    console.error('Error updating user:', error);

    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    if (error.code === 11000) {
      return NextResponse.json({ message: 'Email already in use' }, { status: 400 });
    }
    return NextResponse.json({ message: 'Error updating user' }, { status: 500 });
  }
}

export async function deleteUser(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: userId } = await params;

    if (!isValidObjectId(userId)) {
      return NextResponse.json({ message: 'Invalid user ID format' }, { status: 400 });
    }

    const userToDelete = await User.findById(userId);
    if (!userToDelete) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    if (userToDelete.cloudinary_id) {
      try {
        await deleteFromCloudinary(userToDelete.cloudinary_id);
        console.log(`Deleted image for user: ${userToDelete.email}`);
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
      }
    }

    await User.findByIdAndDelete(userId);

    return NextResponse.json({
      message: 'User deleted successfully',
      deletedUser: {
        email:    userToDelete.email,
        fullName: userToDelete.fullName,
        role:     userToDelete.role,
      },
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ message: 'Error deleting user' }, { status: 500 });
  }
}

export async function deleteUserImage(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: userId } = await params;

    if (!isValidObjectId(userId)) {
      return NextResponse.json({ message: 'Invalid user ID format' }, { status: 400 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    if (user.cloudinary_id) {
      try {
        await deleteFromCloudinary(user.cloudinary_id);
        console.log(`Deleted image for user: ${user.email}`);
      } catch (cloudinaryError) {
        console.error('Error deleting image from Cloudinary:', cloudinaryError);
        return NextResponse.json(
          { message: 'Failed to delete image from Cloudinary' },
          { status: 500 }
        );
      }
    }

    user.image         = null;
    user.cloudinary_id = null;
    await user.save();

    return NextResponse.json({
      message: 'Image removed successfully',
      user: {
        _id:      user._id,
        email:    user.email,
        fullName: user.fullName,
        role:     user.role,
        image:    user.image,
      },
    });
  } catch (error) {
    console.error('Error removing user image:', error);
    return NextResponse.json({ message: 'Error removing image' }, { status: 500 });
  }
}