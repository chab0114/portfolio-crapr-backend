const mongoose = require("mongoose");
const Crap = require("../models/Crap");
const User = require("../models/User");
const Shit = require("../models/Shit");
const { uploadFile } = require("../services/storage");
// Get all crap (excluding flushed unless specified)
const getAllCraps = async (req, res, next) => {
  try {
    const { query, lat, long, distance, show_taken } = req.query;
    console.log(query);
    //show according to status
    let filter = { status: { $ne: "FLUSHED" } };
    if (show_taken !== "true") {
      filter = { status: "AVAILABLE" };
    }

    if (query) {
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ];
    }

    if (lat && long && distance) {
      filter.location = {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(long), parseFloat(lat)],
          },
          $maxDistance: parseInt(distance),
        },
      };
    }

    const craps = await Crap.find(filter)
      .populate("owner", "name")
      .select("-location -buyer -suggestion ") // Exclude sensitive data
      .exec();

    res.status(200).json({ data: craps });
  } catch (err) {
    next(err);
  }
};

// Get details of a single crap
const getOneCrap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const crap = await Crap.findById(id)
      .populate("owner", "name")
      .populate("buyer", "name")
      .exec();

    if (!crap) {
      return res.status(404).json({ error: "Crap not found" });
    }

    //Restrict sensitive fields unless buyer or seller
    if (
      req.user &&
      (req.user.id === crap.owner?.toString() ||
        req.user.id === crap.buyer?.toString())
    ) {
      crap.location = undefined;
      crap.buyer = undefined;
      crap.suggestion = undefined;
    }

    res.status(200).json({ data: crap });
  } catch (err) {
    next(err);
  }
};

// Get all crap belonging to the logged-in user
const getMyCrap = async (req, res, next) => {
  try {
    const myCraps = await Crap.find({
      $or: [{ owner: req.user.id }, { buyer: req.user.id }],
    }).populate("owner", "name");

    res.status(200).json({ data: myCraps });
  } catch (err) {
    next(err);
  }
};

// Create a crap
const createCrap = async (req, res, next) => {
  try {
    const { title, description, location } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Parse location as JSON if it's a string
    let parsedLocation = location;
    if (typeof location === "string") {
      try {
        parsedLocation = JSON.parse(location);
      } catch (err) {
        return res.status(400).json({ error: "Invalid location format" });
      }
    }

    // Process uploaded files
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      // Upload each file and collect the URLs
      const uploadPromises = req.files.map((file) => uploadFile(file));
      imageUrls = await Promise.all(uploadPromises);
    } else {
      return res.status(400).json({ error: "At least one image is required" });
    }

    const crap = new Crap({
      title,
      description,
      location: parsedLocation,
      images: imageUrls,
      status: "AVAILABLE",
      owner: req.user.id,
    });

    await crap.save();
    res.status(201).json({ data: crap });
  } catch (err) {
    next(err);
  }
};

// Replace a crap
const replaceCrap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, location } = req.body;
    const crap = await Crap.findById(id);

    if (!crap || crap.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: "non-owner replace is forbidden" });
    }

    if (!title || !description || !location) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Parse location as JSON if it's a string
    let parsedLocation = location;
    if (typeof location === "string") {
      try {
        parsedLocation = JSON.parse(location);
      } catch (err) {
        return res.status(400).json({ error: "Invalid location format" });
      }
    }

    // Process uploaded files if any
    let imageUrls = crap.images; // Default to existing images
    if (req.files && req.files.length > 0) {
      // Upload each file and collect the URLs
      const uploadPromises = req.files.map((file) => uploadFile(file));
      imageUrls = await Promise.all(uploadPromises);
    }

    // Create updated object
    const updatedData = {
      title,
      description,
      location: parsedLocation,
      images: imageUrls,
      status: crap.status,
      owner: req.user.id,
      buyer: crap.buyer,
      suggestion: crap.suggestion,
    };

    const updatedCrap = await Crap.findByIdAndUpdate(id, updatedData, {
      new: true,
      overwrite: true,
    });

    res.status(200).json({ data: updatedCrap });
  } catch (err) {
    next(err);
  }
};

// Update a crap
const updateCrap = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find the crap document by id
    const crap = await Crap.findById(id);
    if (!crap || crap.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: "non-owner update is forbidden" });
    }

    // Only allow updates to specific fields
    const allowedFields = ["title", "description", "images"];
    const updateData = {};

    // Loop through the allowed fields and add them to the updateData object
    allowedFields.forEach((field) => {
      //if field is not undefined, updated it
      if (req.body[field]) {
        updateData[field] = req.body[field];
      }
    });

    // Perform the update using $set operator
    const updatedCrap = await Crap.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true, // Return the updated document
      }
    );

    if (!updatedCrap) {
      return res.status(404).json({ error: "Crap not found" });
    }

    // Return the updated crap
    res.status(201).json({ data: updatedCrap });
  } catch (err) {
    next(err);
  }
};

// Remove a crap
const removeCrap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const crap = await Crap.findById(id);

    if (!crap || crap.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await crap.deleteOne();
    res.status(200).json({ data: removeCrap });
  } catch (err) {
    next(err);
  }
};

// Buyer expresses interest tested
const addInterested = async (req, res, next) => {
  try {
    const { id } = req.params;

    const crap = await Crap.findById(id);
    // owner should not  buy this own crap

    if (crap.owner?.toString() === req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (!crap || crap.status !== "AVAILABLE") {
      return res.status(400).json({ error: "Invalid action" });
    }

    crap.status = "INTERESTED";
    crap.buyer = req.user.id;
    await crap.save();

    // repopulate after saving
    const populatedCrap = await crap.populate({
      path: "owner",
      select: "_id name",
    });
    res.status(200).json({ data: populatedCrap });
  } catch (err) {
    next(err);
  }
};

// Seller suggests a time
const addSuggest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { address, date, time } = req.body;
    const crap = await Crap.findById(id);
    if (crap.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    if (!crap || crap.status !== "INTERESTED") {
      return res.status(400).json({ error: "Invalid action" });
    }

    crap.suggestion = { address, date: new Date(date), time };
    crap.status = "SCHEDULED";
    await crap.save();

    // repopulate after saving
    const populatedCrap = await crap.populate({
      path: "owner",
      select: "_id name",
    });
    res.status(200).json({ data: populatedCrap });
  } catch (err) {
    next(err);
  }
};

// Buyer agrees
const setAgree = async (req, res, next) => {
  try {
    const { id } = req.params;
    const crap = await Crap.findById(id);
    if (crap.buyer?.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (!crap || crap.status !== "SCHEDULED") {
      return res.status(400).json({ error: "Invalid action" });
    }

    crap.status = "AGREED";
    await crap.save();

    // repopulate after saving
    const populatedCrap = await crap.populate({
      path: "owner",
      select: "_id name",
    });
    res.status(200).json({ data: populatedCrap });
  } catch (err) {
    next(err);
  }
};

// Buyer disagrees
const setDisagree = async (req, res, next) => {
  try {
    const { id } = req.params;
    const crap = await Crap.findById(id);

    if (crap.buyer?.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (!crap || crap.status !== "SCHEDULED") {
      return res.status(400).json({ error: "Invalid action" });
    }

    crap.status = "INTERESTED";
    crap.suggestion = null;
    await crap.save();

    // repopulate after saving
    const populatedCrap = await crap.populate({
      path: "owner",
      select: "_id name",
    });
    res.status(200).json({ data: populatedCrap });
  } catch (err) {
    next(err);
  }
};

// Reset a crap
const resetCrap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const crap = await Crap.findById(id);

    if (!crap || crap.status === "FLUSHED") {
      return res.status(400).json({ error: "Invalid action" });
    }
    if (
      req.user.id !== crap.buyer?.toString() &&
      req.user.id !== crap.owner.toString()
    ) {
      return res.status(403).json({ error: "Forbidden" });
    }
    crap.status = "AVAILABLE";
    crap.buyer = null;
    crap.suggestion = null;
    await crap.save();
    // repopulate after saving
    const populatedCrap = await crap.populate({
      path: "owner",
      select: "_id name",
    });
    res.status(200).json({ data: populatedCrap });
  } catch (err) {
    next(err);
  }
};

//Seller flush a crap
const flushCrap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const crap = await Crap.findById(id);

    if (crap.owner?.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    if (!crap || crap.status !== "AGREED") {
      return res.status(400).json({ error: "Invalid action" });
    }

    crap.status = "FLUSHED";
    await crap.save();

    // repopulate after saving
    const populatedCrap = await crap.populate({
      path: "owner",
      select: "_id name",
    });
    res.status(200).json({ data: populatedCrap });
  } catch (err) {
    next(err);
  }
};

//test function
const createShit = async (req, res, next) => {
  console.log(req.body);

  const shit = {
    name: req.body.name || "joe",
    age: req.body.age || "23",
  };
  const shitBack = await Shit.create(shit);
  res.json({ data: shitBack });
};

module.exports = {
  getAllCraps,
  getOneCrap,
  getMyCrap,
  createCrap,
  replaceCrap,
  updateCrap,
  removeCrap,
  addInterested,
  addSuggest,
  setAgree,
  setDisagree,
  resetCrap,
  flushCrap,
  createShit,
};
