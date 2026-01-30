/*const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const Person = require("../models/Person");
const { generateImageHash, hammingDistance } = require("../services/hashService");
const { log } = require("console");

/**
 * @desc Scan face and find matching video
 * @route POST /api/scan
 */
/*
const scanFace = async (req, res) => {
    try {
     
        console.log(req.body,"reeeeeeeeq");
        
        const { image } = req.body;

        log("Received image data:", image ? "Yes" : "No");

        if (!image) {
            return res.status(400).json({ message: "Image required" });
        }

        // ---------- Convert Base64 to image ----------
        const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

      console.log(base64Data,"maaaaaage");
      

        const buffer = Buffer.from(base64Data, "base64");

        const tempImagePath = path.join(
            __dirname,
            `../uploads/temp_${Date.now()}.jpg`
        );



        await sharp(buffer).resize(256, 256).toFile(tempImagePath);

        // ---------- Generate hash ----------
        const scanHash = await generateImageHash(tempImagePath);

        // ---------- Compare with DB ----------
        const persons = await Person.find();

        let bestMatch = null;
        let lowestDistance = Infinity;

        for (const person of persons) {
            const distance = hammingDistance(scanHash, person.imageHash);

            if (distance < lowestDistance) {
                lowestDistance = distance;
                bestMatch = person;
            }
        }

        // Cleanup temp image
        fs.unlinkSync(tempImagePath);

        // ---------- Threshold check ----------
        const THRESHOLD = 10; // lower = stricter

        if (!bestMatch || lowestDistance > THRESHOLD) {
            return res.json({
                matched: false,
                message: "No matching person found",
            });
        }

        // ---------- Match found ----------
        const result = await findBestMatch(scanHash, 10);

        if (!result) {
            return res.json({
                matched: false,
                message: "No matching person found",
            });
        }


        res.json({
            matched: true,
            name: bestMatch.name,
            videoUrl: bestMatch.videoUrl,
            distance: lowestDistance,
        });
    } catch (error) {
        console.error("Scan error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    scanFace,
};

*/
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const Person = require("../models/Person");
const {
  generateImageHash,
  hammingDistance,
} = require("../services/hashService");

/**
 * @desc Scan face and find matching video
 * @route POST /api/scan
 */
const scanFace = async (req, res) => {
  console.log("========== SCAN FACE API HIT ==========");

  try {
    /* -------------------- STEP 1: READ INPUT -------------------- */
    try {
      console.log("Request body received:", req.body);

      if (!req.body || !req.body.image) {
        console.error("❌ Image missing in request body");
        return res.status(400).json({ message: "Image required" });
      }
    } catch (err) {
      console.error("❌ Error reading request body:", err);
      return res.status(400).json({ message: "Invalid request body" });
    }

    const { image } = req.body;

    /* -------------------- STEP 2: BASE64 PROCESSING -------------------- */
    let buffer;
    try {
      console.log("Processing base64 image...");

      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      console.log("Base64 string length:", base64Data.length);

      buffer = Buffer.from(base64Data, "base64");
      console.log("Buffer created successfully, size:", buffer.length);
    } catch (err) {
      console.error("❌ Error converting base64 to buffer:", err);
      return res.status(400).json({ message: "Invalid image format" });
    }

    /* -------------------- STEP 3: TEMP IMAGE CREATION -------------------- */
    const tempImagePath = path.join(
      __dirname,
      `../uploads/temp_${Date.now()}.jpg`
    );

    try {
      console.log("Saving temporary image at:", tempImagePath);

      await sharp(buffer).resize(256, 256).toFile(tempImagePath);

      console.log("✅ Temporary image saved");
    } catch (err) {
      console.error("❌ Sharp image processing failed:", err);
      return res.status(500).json({ message: "Image processing failed" });
    }

    /* -------------------- STEP 4: HASH GENERATION -------------------- */
    let scanHash;
    try {
      console.log("Generating image hash...");
      scanHash = await generateImageHash(tempImagePath);
      console.log("Generated scan hash:", scanHash);
    } catch (err) {
      console.error("❌ Hash generation failed:", err);
      fs.existsSync(tempImagePath) && fs.unlinkSync(tempImagePath);
      return res.status(500).json({ message: "Hash generation failed" });
    }

    /* -------------------- STEP 5: DATABASE FETCH -------------------- */
    let persons;
    try {
      console.log("Fetching persons from database...");
      persons = await Person.find();
      console.log(`Found ${persons.length} persons in DB`);
    } catch (err) {
      console.error("❌ Database fetch failed:", err);
      fs.existsSync(tempImagePath) && fs.unlinkSync(tempImagePath);
      return res.status(500).json({ message: "Database error" });
    }

    /* -------------------- STEP 6: HASH MATCHING -------------------- */
    let bestMatch = null;
    let lowestDistance = Infinity;

    try {
      console.log("Starting hash comparison...");

      for (const person of persons) {
        console.log(
          `Comparing with ${person.name}, hash: ${person.imageHash}`
        );

        const distance = hammingDistance(scanHash, person.imageHash);
        console.log(`Distance with ${person.name}:`, distance);

        if (distance < lowestDistance) {
          lowestDistance = distance;
          bestMatch = person;
        }
      }

      console.log("Best match:", bestMatch?.name || "None");
      console.log("Lowest distance:", lowestDistance);
    } catch (err) {
      console.error("❌ Error during hash comparison:", err);
      fs.existsSync(tempImagePath) && fs.unlinkSync(tempImagePath);
      return res.status(500).json({ message: "Matching failed" });
    }

    /* -------------------- STEP 7: CLEANUP -------------------- */
    try {
      if (fs.existsSync(tempImagePath)) {
        fs.unlinkSync(tempImagePath);
        console.log("🧹 Temporary image deleted");
      }
    } catch (err) {
      console.warn("⚠️ Failed to delete temp image:", err);
    }

    /* -------------------- STEP 8: THRESHOLD CHECK -------------------- */
    const THRESHOLD = 10;
    console.log("Threshold:", THRESHOLD);

    if (!bestMatch || lowestDistance > THRESHOLD) {
      console.log("❌ No valid match found");
      return res.json({
        matched: false,
        message: "No matching person found",
      });
    }

    /* -------------------- STEP 9: SUCCESS RESPONSE -------------------- */
    console.log("✅ MATCH FOUND:", bestMatch.name);

    return res.json({
      matched: true,
      name: bestMatch.name,
      videoUrl: bestMatch.videoUrl,
      distance: lowestDistance,
    });
  } catch (error) {
    console.error("🔥 UNEXPECTED SCAN ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  scanFace,
};

