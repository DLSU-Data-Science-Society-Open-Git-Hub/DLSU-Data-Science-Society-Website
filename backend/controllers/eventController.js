const mongoose = require("mongoose");
const Event = require("../models/Events");
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");

const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: -1 });
    res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ message: "Error fetching events" });
  }
};

const getEventById = async (req, res) => {
  try {
    const eventId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID format' });
    }

    const event = await Event.findById(eventId);
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    res.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    res.status(500).json({ message: "Error fetching event" });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, date, description } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    if (!title || !date || !description) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const uploadResult = await uploadToCloudinary(file.buffer, 'dss-events');

    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    const newEvent = new Event({
      image: uploadResult.secure_url,
      cloudinary_id: uploadResult.public_id,
      title,
      date: eventDate,
      description
    });

    await newEvent.save();

    res.status(201).json(newEvent);
  } catch (error) {
    console.error("Error adding event:", error);
    
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    res.status(500).json({ message: "Error adding event" });
  }
};

const updateEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    const { title, date, description } = req.body;
    const file = req.file;
    
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID format' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    let eventDate;
    if (date) {
      eventDate = new Date(date);
      if (isNaN(eventDate.getTime())) {
        return res.status(400).json({ message: 'Invalid date format' });
      }
    }

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (date !== undefined) updates.date = eventDate;
    if (description !== undefined) updates.description = description;

    if (file) {
      if (event.cloudinary_id) {
        await deleteFromCloudinary(event.cloudinary_id);
      }
      
      const uploadResult = await uploadToCloudinary(file.buffer, 'dss-events');
      updates.image = uploadResult.secure_url;
      updates.cloudinary_id = uploadResult.public_id;
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      eventId, 
      updates, 
      { new: true, runValidators: true }
    );
    
    res.json(updatedEvent);
  } catch (error) {
    console.error("Error updating event:", error);
    
    if (error.message && error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    res.status(500).json({ message: "Error updating event" });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID format' });
    }
    
    const eventToDelete = await Event.findById(eventId);
    if (!eventToDelete) {
      return res.status(404).json({ message: 'Event not found' });
    }
    
    if (eventToDelete.cloudinary_id) {
      await deleteFromCloudinary(eventToDelete.cloudinary_id);
    }
    
    await Event.findByIdAndDelete(eventId);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error("Error deleting event:", error);
    res.status(500).json({ message: "Error deleting event" });
  }
};

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
};