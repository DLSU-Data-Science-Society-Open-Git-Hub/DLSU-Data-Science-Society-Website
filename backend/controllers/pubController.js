const mongoose = require("mongoose");
const Pubs = require("../models/Pubs");
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");

const getAllPubs = async (req, res) => {
  try {
    const pubs = await Pubs.find().sort({ postedAt: -1 });
    res.json(pubs);
  } catch (error) {
    console.error("Error fetching publications:", error);
    res.status(500).json({ message: "Error fetching publications" });
  }
};

const getPubById = async (req, res) => {
  try {
    const pubId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(pubId)) {
      return res.status(400).json({ message: 'Invalid publication ID format' });
    }

    const pub = await Pubs.findById(pubId);
    
    if (!pub) {
      return res.status(404).json({ message: 'Publication not found' });
    }
    
    res.json(pub);
  } catch (error) {
    console.error("Error fetching publication:", error);
    res.status(500).json({ message: "Error fetching publication" });
  }
};

const createPub = async (req, res) => {
  try {
    const { postedBy, title, postedAt, description, link } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    if (!postedBy || !title || !description || !link) {
      return res.status(400).json({ message: 'All fields except date are required' });
    }

    const uploadResult = await uploadToCloudinary(file.buffer, 'dss-publications');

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

    res.status(201).json(newPub);
  } catch (error) {
    console.error("Error adding publication:", error);
    
    if (error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    res.status(500).json({ message: "Error adding publication" });
  }
};

const updatePub = async (req, res) => {
  try {
    const pubId = req.params.id;
    const { postedBy, title, postedAt, description, link } = req.body;
    const file = req.file;
    
    if (!mongoose.Types.ObjectId.isValid(pubId)) {
      return res.status(400).json({ message: 'Invalid publication ID format' });
    }

    const pub = await Pubs.findById(pubId);
    if (!pub) {
      return res.status(404).json({ message: 'Publication not found' });
    }

    const updates = {};
    if (postedBy !== undefined) updates.postedBy = postedBy;
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (link !== undefined) updates.link = link;
    
    if (postedAt !== undefined) {
      const pubDate = new Date(postedAt);
      if (isNaN(pubDate.getTime())) {
        return res.status(400).json({ message: 'Invalid date format' });
      }
      updates.postedAt = pubDate;
    }

    if (file) {
      if (pub.cloudinary_id) {
        await deleteFromCloudinary(pub.cloudinary_id);
      }
      
      const uploadResult = await uploadToCloudinary(file.buffer, 'dss-publications');
      updates.image = uploadResult.secure_url;
      updates.cloudinary_id = uploadResult.public_id;
    }

    const updatedPub = await Pubs.findByIdAndUpdate(
      pubId, 
      updates, 
      { new: true, runValidators: true }
    );
    
    res.json(updatedPub);
  } catch (error) {
    console.error("Error updating publication:", error);
    
    if (error.message && error.message.includes('Only image files')) {
      return res.status(400).json({ message: error.message });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        details: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    res.status(500).json({ message: "Error updating publication" });
  }
};

const deletePub = async (req, res) => {
  try {
    const pubId = req.params.id;
    
    if (!mongoose.Types.ObjectId.isValid(pubId)) {
      return res.status(400).json({ message: 'Invalid publication ID format' });
    }
    
    const pubToDelete = await Pubs.findById(pubId);
    if (!pubToDelete) {
      return res.status(404).json({ message: 'Publication not found' });
    }
    
    if (pubToDelete.cloudinary_id) {
      await deleteFromCloudinary(pubToDelete.cloudinary_id);
    }
    
    await Pubs.findByIdAndDelete(pubId);
    res.json({ message: 'Publication deleted successfully' });
  } catch (error) {
    console.error("Error deleting publication:", error);
    res.status(500).json({ message: "Error deleting publication" });
  }
};

module.exports = {
  getAllPubs,
  getPubById,
  createPub,
  updatePub,
  deletePub
};