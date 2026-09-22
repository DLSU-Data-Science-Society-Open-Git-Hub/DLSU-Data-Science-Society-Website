// controllers/pubController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Pubs from '@/models/Pubs';
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary';
import {
  sanitizeString,
  sanitizeUrl,
  isValidObjectId,
  ValidationError,
} from '@/lib/sanitize';
import { requireManageAccess } from '@/lib/authz';

// ---------------------------------------------------------------------------
// Security notes for this controller
//
//  1. ObjectId injection — isValidObjectId() guards every findById call.
//
//  2. XSS via stored text — sanitizeString() escapes HTML entities in
//     postedBy, title, and description before they are persisted.
//
//  3. URL injection — sanitizeUrl() rejects javascript: / data: schemes and
//     non-http(s) protocols, preventing stored-XSS via the `link` field.
//
//  4. Type coercion — sanitizeString() and sanitizeUrl() throw when they
//     receive a non-string, so array/object injection is blocked.
//
//  5. Access control — requireManageAccess() restricts create/update/delete
//     to Executive Board members and the Data and Research Officer.
//     getAllPubs / getPubById remain publicly viewable.
// ---------------------------------------------------------------------------

const LIMITS = {
  postedBy:    100,
  title:       200,
  description: 5_000,
};

export async function getAllPubs() {
  try {
    const pubs = await Pubs.find().sort({ postedAt: -1 });
    return NextResponse.json(pubs);
  } catch (error) {
    console.error('Error fetching publications:', error);
    return NextResponse.json({ message: 'Error fetching publications' }, { status: 500 });
  }
}

export async function getPubById(request, params) {
  try {
    const { id: pubId } = await params;

    if (!isValidObjectId(pubId)) {
      return NextResponse.json({ message: 'Invalid publication ID format' }, { status: 400 });
    }

    const pub = await Pubs.findById(pubId);
    if (!pub) {
      return NextResponse.json({ message: 'Publication not found' }, { status: 404 });
    }

    return NextResponse.json(pub);
  } catch (error) {
    console.error('Error fetching publication:', error);
    return NextResponse.json({ message: 'Error fetching publication' }, { status: 500 });
  }
}

export async function createPub(request) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const formData = await request.formData();

    let postedBy, title, description, link;
    try {
      postedBy    = sanitizeString(formData.get('postedBy'),    LIMITS.postedBy,    'postedBy');
      title       = sanitizeString(formData.get('title'),       LIMITS.title,       'title');
      description = sanitizeString(formData.get('description'), LIMITS.description, 'description');
      link        = sanitizeUrl(formData.get('link'),           'link');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    const file = formData.get('image');

    if (!file) {
      return NextResponse.json({ message: 'Image file is required' }, { status: 400 });
    }
    if (!postedBy || !title || !description || !link) {
      return NextResponse.json({ message: 'All fields except date are required' }, { status: 400 });
    }

    let postedAt = Date.now();
    const rawDate = formData.get('postedAt');
    if (rawDate) {
      if (typeof rawDate !== 'string') {
        return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
      }
      const parsed = new Date(rawDate.trim());
      if (isNaN(parsed.getTime())) {
        return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
      }
      postedAt = parsed;
    }

    const bytes  = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadResult = await uploadToCloudinary(buffer, 'dss-publications');

    const newPub = new Pubs({
      image:         uploadResult.secure_url,
      cloudinary_id: uploadResult.public_id,
      postedBy,
      title,
      postedAt,
      description,
      link,
    });

    await newPub.save();
    return NextResponse.json(newPub, { status: 201 });
  } catch (error) {
    console.error('Error adding publication:', error);

    if (error.message?.includes('Only image files')) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error adding publication' }, { status: 500 });
  }
}

export async function updatePub(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: pubId } = await params;

    if (!isValidObjectId(pubId)) {
      return NextResponse.json({ message: 'Invalid publication ID format' }, { status: 400 });
    }

    const formData = await request.formData();

    let postedBy, title, description, link;
    try {
      const rawPostedBy    = formData.get('postedBy');
      const rawTitle       = formData.get('title');
      const rawDescription = formData.get('description');
      const rawLink        = formData.get('link');

      if (rawPostedBy)    postedBy    = sanitizeString(rawPostedBy,    LIMITS.postedBy,    'postedBy');
      if (rawTitle)       title       = sanitizeString(rawTitle,       LIMITS.title,       'title');
      if (rawDescription) description = sanitizeString(rawDescription, LIMITS.description, 'description');
      if (rawLink)        link        = sanitizeUrl(rawLink, 'link');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    const rawDate = formData.get('postedAt');
    let postedAt;
    if (rawDate) {
      if (typeof rawDate !== 'string') {
        return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
      }
      postedAt = new Date(rawDate.trim());
      if (isNaN(postedAt.getTime())) {
        return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
      }
    }

    const file = formData.get('image');

    const pub = await Pubs.findById(pubId);
    if (!pub) {
      return NextResponse.json({ message: 'Publication not found' }, { status: 404 });
    }

    const updates = {};
    if (postedBy)    updates.postedBy    = postedBy;
    if (title)       updates.title       = title;
    if (description) updates.description = description;
    if (link)        updates.link        = link;
    if (postedAt)    updates.postedAt    = postedAt;

    if (file && file.size > 0) {
      if (pub.cloudinary_id) await deleteFromCloudinary(pub.cloudinary_id);
      const bytes  = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadToCloudinary(buffer, 'dss-publications');
      updates.image         = uploadResult.secure_url;
      updates.cloudinary_id = uploadResult.public_id;
    }

    const updatedPub = await Pubs.findByIdAndUpdate(pubId, updates, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json(updatedPub);
  } catch (error) {
    console.error('Error updating publication:', error);

    if (error.message?.includes('Only image files')) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error updating publication' }, { status: 500 });
  }
}

export async function deletePub(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: pubId } = await params;

    if (!isValidObjectId(pubId)) {
      return NextResponse.json({ message: 'Invalid publication ID format' }, { status: 400 });
    }

    const pubToDelete = await Pubs.findById(pubId);
    if (!pubToDelete) {
      return NextResponse.json({ message: 'Publication not found' }, { status: 404 });
    }

    if (pubToDelete.cloudinary_id) {
      await deleteFromCloudinary(pubToDelete.cloudinary_id);
    }

    await Pubs.findByIdAndDelete(pubId);
    return NextResponse.json({ message: 'Publication deleted successfully' });
  } catch (error) {
    console.error('Error deleting publication:', error);
    return NextResponse.json({ message: 'Error deleting publication' }, { status: 500 });
  }
}