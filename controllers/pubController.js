// controllers/pubController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Pubs from '@/models/Pubs';
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary';

export async function getAllPubs() {
  try {
    const pubs = await Pubs.find().sort({ postedAt: -1 });
    return NextResponse.json(pubs);
  } catch (error) {
    console.error("Error fetching publications:", error);
    return NextResponse.json(
      { message: "Error fetching publications" },
      { status: 500 }
    );
  }
}

export async function getPubById(request, params) {
  try {
    const { id: pubId } = await params;

    if (!mongoose.Types.ObjectId.isValid(pubId)) {
      return NextResponse.json(
        { message: 'Invalid publication ID format' },
        { status: 400 }
      );
    }

    const pub = await Pubs.findById(pubId);
    
    if (!pub) {
      return NextResponse.json(
        { message: 'Publication not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(pub);
  } catch (error) {
    console.error("Error fetching publication:", error);
    return NextResponse.json(
      { message: "Error fetching publication" },
      { status: 500 }
    );
  }
}

export async function createPub(request) {
  try {
    const formData = await request.formData();
    const postedBy = formData.get('postedBy');
    const title = formData.get('title');
    const postedAt = formData.get('postedAt');
    const description = formData.get('description');
    const link = formData.get('link');
    const file = formData.get('image');

    if (!file) {
      return NextResponse.json(
        { message: 'Image file is required' },
        { status: 400 }
      );
    }

    if (!postedBy || !title || !description || !link) {
      return NextResponse.json(
        { message: 'All fields except date are required' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await uploadToCloudinary(buffer, 'dss-publications');

    const newPub = new Pubs({
      image: uploadResult.secure_url,
      cloudinary_id: uploadResult.public_id,
      postedBy,
      title,
      postedAt: postedAt ? new Date(postedAt) : Date.now(),
      description,
      link
    });

    await newPub.save();

    return NextResponse.json(newPub, { status: 201 });
  } catch (error) {
    console.error("Error adding publication:", error);
    
    if (error.message?.includes('Only image files')) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 }
      );
    }
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { 
          message: 'Validation error', 
          details: Object.values(error.errors).map(err => err.message) 
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: "Error adding publication" },
      { status: 500 }
    );
  }
}

export async function updatePub(request, params) {
  try {
    const { id: pubId } = await params;
    
    const formData = await request.formData();
    const postedBy = formData.get('postedBy');
    const title = formData.get('title');
    const postedAt = formData.get('postedAt');
    const description = formData.get('description');
    const link = formData.get('link');
    const file = formData.get('image');

    if (!mongoose.Types.ObjectId.isValid(pubId)) {
      return NextResponse.json(
        { message: 'Invalid publication ID format' },
        { status: 400 }
      );
    }

    const pub = await Pubs.findById(pubId);
    if (!pub) {
      return NextResponse.json(
        { message: 'Publication not found' },
        { status: 404 }
      );
    }

    const updates = {};
    if (postedBy) updates.postedBy = postedBy;
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (link) updates.link = link;
    
    if (postedAt) {
      const pubDate = new Date(postedAt);
      if (isNaN(pubDate.getTime())) {
        return NextResponse.json(
          { message: 'Invalid date format' },
          { status: 400 }
        );
      }
      updates.postedAt = pubDate;
    }

    if (file && file.size > 0) {
      if (pub.cloudinary_id) {
        await deleteFromCloudinary(pub.cloudinary_id);
      }
      
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadToCloudinary(buffer, 'dss-publications');
      updates.image = uploadResult.secure_url;
      updates.cloudinary_id = uploadResult.public_id;
    }

    const updatedPub = await Pubs.findByIdAndUpdate(
      pubId, 
      updates, 
      { new: true, runValidators: true }
    );
    
    return NextResponse.json(updatedPub);
  } catch (error) {
    console.error("Error updating publication:", error);
    
    if (error.message?.includes('Only image files')) {
      return NextResponse.json(
        { message: error.message },
        { status: 400 }
      );
    }
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { 
          message: 'Validation error', 
          details: Object.values(error.errors).map(err => err.message) 
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { message: "Error updating publication" },
      { status: 500 }
    );
  }
}

export async function deletePub(request, params) {
  try {
    const { id: pubId } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(pubId)) {
      return NextResponse.json(
        { message: 'Invalid publication ID format' },
        { status: 400 }
      );
    }
    
    const pubToDelete = await Pubs.findById(pubId);
    if (!pubToDelete) {
      return NextResponse.json(
        { message: 'Publication not found' },
        { status: 404 }
      );
    }
    
    if (pubToDelete.cloudinary_id) {
      await deleteFromCloudinary(pubToDelete.cloudinary_id);
    }
    
    await Pubs.findByIdAndDelete(pubId);
    
    return NextResponse.json({ 
      message: 'Publication deleted successfully' 
    });
  } catch (error) {
    console.error("Error deleting publication:", error);
    return NextResponse.json(
      { message: "Error deleting publication" },
      { status: 500 }
    );
  }
}