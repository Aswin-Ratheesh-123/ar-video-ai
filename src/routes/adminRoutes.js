const express = require("express");
const upload = require("../config/multer");
const {
  addPerson,
  getPersons,
} = require("../controllers/adminController");

const router = express.Router();

router.post(
  "/add-person",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 },
  ]),
  addPerson
);

router.get("/persons", getPersons);

module.exports = router;
