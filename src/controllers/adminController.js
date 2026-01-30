const Person = require("../models/Person");
const path = require("path");
const { generateImageHash } = require("../services/hashService");

/**
 * @desc Add new person (image + video + hash)
 * @route POST /api/admin/add-person
 */
const addPerson = async (req, res) => {
  try {
    const { name } = req.body;

    if (!req.files || !req.files.image || !req.files.video) {
      return res.status(400).json({ message: "Image and video required" });
    }

    const imageFile = req.files.image[0];
    const videoFile = req.files.video[0];

    // Generate image hash (NO AI)
    const imagePath = imageFile.path;
    const imageHash = await generateImageHash(imagePath);

    // Save in DB
    const person = new Person({
      name,
      imageUrl: `/uploads/images/${path.basename(imageFile.path)}`,
      videoUrl: `/uploads/videos/${path.basename(videoFile.path)}`,
      imageHash,
    });

    await person.save();

    res.status(201).json({
      message: "Person added successfully",
      person,
    });
  } catch (error) {
    console.error("Add person error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * @desc Get all persons
 * @route GET /api/admin/persons
 */
const getPersons = async (req, res) => {
  try {
    const persons = await Person.find().sort({ createdAt: -1 });
    res.json(persons);
  } catch (error) {
    console.error("Fetch persons error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  addPerson,
  getPersons,
};
