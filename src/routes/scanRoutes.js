const express = require("express");
const { scanFace } = require("../controllers/scanController");

const router = express.Router();

router.post("/", scanFace);

module.exports = router;
