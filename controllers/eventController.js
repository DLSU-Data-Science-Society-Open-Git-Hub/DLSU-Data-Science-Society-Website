// controllers/eventController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Event from '@/models/Events';
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary';

export async function getAllEvents() {
  try {
    const events = await Event.find().sort({ date: -1 });
    return NextResponse.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { message: "Error fetching events" },
      { status: 500 }
    );
  }
}

export async function getEventById(request, params) {
  try {
    const { id: eventId } = await params;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return NextResponse.json(
        { message: 'Invalid event ID format' },
        { status: 400 }
      );
    }

    const event = await Event.findById(eventId);
    
    if (!event) {
      return NextResponse.json(
        { message: 'Event not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json(
      { message: "Error fetching event" },
      { status: 500 }
    );
  }
}

export async function createEvent(request) {
  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const date = formData.get('date');
    const description = formData.get('description');
    const file = formData.get('image');

    if (!file) {
      return NextResponse.json(
        { message: 'Image file is required' },
        { status: 400 }
      );
    }

    if (!title || !date || !description) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await uploadToCloudinary(buffer, 'dss-events');

    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return NextResponse.json(
        { message: 'Invalid date format' },
        { status: 400 }
      );
    }

    const newEvent = new Event({
      image: uploadResult.secure_url,
      cloudinary_id: uploadResult.public_id,
      title,
      date: eventDate,
      description
    });

    await newEvent.save();

    return NextResponse.json(newEvent, { status: 201 });
  } catch (error) {
    console.error("Error adding event:", error);
    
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
      { message: "Error adding event" },
      { status: 500 }
    );
  }
}

export async function updateEvent(request, params) {
  try {
    const { id: eventId } = await params;
    
    const formData = await request.formData();
    const title = formData.get('title');
    const date = formData.get('date');
    const description = formData.get('description');
    const file = formData.get('image');

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return NextResponse.json(
        { message: 'Invalid event ID format' },
        { status: 400 }
      );
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json(
        { message: 'Event not found' },
        { status: 404 }
      );
    }

    let eventDate;
    if (date) {
      eventDate = new Date(date);
      if (isNaN(eventDate.getTime())) {
        return NextResponse.json(
          { message: 'Invalid date format' },
          { status: 400 }
        );
      }
    }

    const updates = {};
    if (title) updates.title = title;
    if (date) updates.date = eventDate;
    if (description) updates.description = description;

    if (file && file.size > 0) {
      if (event.cloudinary_id) {
        await deleteFromCloudinary(event.cloudinary_id);
      }
      
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadToCloudinary(buffer, 'dss-events');
      updates.image = uploadResult.secure_url;
      updates.cloudinary_id = uploadResult.public_id;
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      eventId, 
      updates, 
      { new: true, runValidators: true }
    );
    
    return NextResponse.json(updatedEvent);
  } catch (error) {
    console.error("Error updating event:", error);
    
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
      { message: "Error updating event" },
      { status: 500 }
    );
  }
}

export async function deleteEvent(request, params) {
  try {
    const { id: eventId } = await params;
    
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return NextResponse.json(
        { message: 'Invalid event ID format' },
        { status: 400 }
      );
    }
    
    const eventToDelete = await Event.findById(eventId);
    if (!eventToDelete) {
      return NextResponse.json(
        { message: 'Event not found' },
        { status: 404 }
      );
    }
    
    if (eventToDelete.cloudinary_id) {
      await deleteFromCloudinary(eventToDelete.cloudinary_id);
    }
    
    await Event.findByIdAndDelete(eventId);
    
    return NextResponse.json({ 
      message: 'Event deleted successfully' 
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { message: "Error deleting event" },
      { status: 500 }
    );
  }
}