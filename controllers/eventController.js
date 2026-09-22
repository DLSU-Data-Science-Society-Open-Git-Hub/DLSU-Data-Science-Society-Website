// controllers/eventController.js
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Event from '@/models/Events';
import { uploadToCloudinary, deleteFromCloudinary } from '@/lib/cloudinary';
import {
  sanitizeString,
  isValidObjectId,
  ValidationError,
} from '@/lib/sanitize';
import { requireManageAccess } from '@/lib/authz';

// ---------------------------------------------------------------------------
// Security notes for this controller
//
//  1. NoSQL operator injection via route params
//     isValidObjectId() enforces a strict 24-hex-char pattern before every
//     findById / findByIdAndUpdate / findByIdAndDelete call.
//
//  2. XSS via stored text fields (title, description)
//     sanitizeString() HTML-escapes <, >, &, ", ' so stored values can't be
//     rendered as executable HTML.
//
//  3. Type-coercion / prototype pollution via formData
//     sanitizeString() rejects non-string types (e.g. arrays).
//
//  4. Date injection
//     Dates are parsed from the sanitised string with new Date() and then
//     validated with isNaN().
//
//  5. Access control — requireManageAccess() restricts create/update/delete
//     to Executive Board members and the Data and Research Officer.
//     getAllEvents / getEventById remain publicly viewable.
// ---------------------------------------------------------------------------

const LIMITS = {
  title:       200,
  description: 5_000,
};

export async function getAllEvents() {
  try {
    const events = await Event.find().sort({ date: -1 });
    return NextResponse.json(events);
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json({ message: 'Error fetching events' }, { status: 500 });
  }
}

export async function getEventById(request, params) {
  try {
    const { id: eventId } = await params;

    if (!isValidObjectId(eventId)) {
      return NextResponse.json({ message: 'Invalid event ID format' }, { status: 400 });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json({ message: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json({ message: 'Error fetching event' }, { status: 500 });
  }
}

export async function createEvent(request) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const formData = await request.formData();

    let title, description;
    try {
      title       = sanitizeString(formData.get('title'),       LIMITS.title,       'title');
      description = sanitizeString(formData.get('description'), LIMITS.description, 'description');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    const rawDate = formData.get('date');
    if (typeof rawDate !== 'string' || !rawDate.trim()) {
      return NextResponse.json({ message: 'date is required' }, { status: 400 });
    }
    const eventDate = new Date(rawDate.trim());
    if (isNaN(eventDate.getTime())) {
      return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
    }

    const file = formData.get('image');

    if (!file) {
      return NextResponse.json({ message: 'Image file is required' }, { status: 400 });
    }
    if (!title || !description) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadResult = await uploadToCloudinary(buffer, 'dss-events');

    const newEvent = new Event({
      image:        uploadResult.secure_url,
      cloudinary_id: uploadResult.public_id,
      title,
      date:         eventDate,
      description,
    });

    await newEvent.save();
    return NextResponse.json(newEvent, { status: 201 });
  } catch (error) {
    console.error('Error adding event:', error);

    if (error.message?.includes('Only image files')) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error adding event' }, { status: 500 });
  }
}

export async function updateEvent(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: eventId } = await params;

    if (!isValidObjectId(eventId)) {
      return NextResponse.json({ message: 'Invalid event ID format' }, { status: 400 });
    }

    const formData = await request.formData();

    let title, description;
    try {
      const rawTitle       = formData.get('title');
      const rawDescription = formData.get('description');
      if (rawTitle)       title       = sanitizeString(rawTitle,       LIMITS.title,       'title');
      if (rawDescription) description = sanitizeString(rawDescription, LIMITS.description, 'description');
    } catch (err) {
      if (err instanceof ValidationError) {
        return NextResponse.json({ message: err.message }, { status: 400 });
      }
      throw err;
    }

    const rawDate = formData.get('date');
    let eventDate;
    if (rawDate) {
      if (typeof rawDate !== 'string') {
        return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
      }
      eventDate = new Date(rawDate.trim());
      if (isNaN(eventDate.getTime())) {
        return NextResponse.json({ message: 'Invalid date format' }, { status: 400 });
      }
    }

    const file = formData.get('image');

    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json({ message: 'Event not found' }, { status: 404 });
    }

    const updates = {};
    if (title)     updates.title       = title;
    if (eventDate) updates.date        = eventDate;
    if (description) updates.description = description;

    if (file && file.size > 0) {
      if (event.cloudinary_id) await deleteFromCloudinary(event.cloudinary_id);
      const bytes  = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadResult = await uploadToCloudinary(buffer, 'dss-events');
      updates.image         = uploadResult.secure_url;
      updates.cloudinary_id = uploadResult.public_id;
    }

    const updatedEvent = await Event.findByIdAndUpdate(eventId, updates, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json(updatedEvent);
  } catch (error) {
    console.error('Error updating event:', error);

    if (error.message?.includes('Only image files')) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { message: 'Validation error', details: Object.values(error.errors).map((e) => e.message) },
        { status: 400 }
      );
    }
    return NextResponse.json({ message: 'Error updating event' }, { status: 500 });
  }
}

export async function deleteEvent(request, params) {
  try {
    const authError = requireManageAccess(request);
    if (authError) return authError;

    const { id: eventId } = await params;

    if (!isValidObjectId(eventId)) {
      return NextResponse.json({ message: 'Invalid event ID format' }, { status: 400 });
    }

    const eventToDelete = await Event.findById(eventId);
    if (!eventToDelete) {
      return NextResponse.json({ message: 'Event not found' }, { status: 404 });
    }

    if (eventToDelete.cloudinary_id) {
      await deleteFromCloudinary(eventToDelete.cloudinary_id);
    }

    await Event.findByIdAndDelete(eventId);
    return NextResponse.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json({ message: 'Error deleting event' }, { status: 500 });
  }
}