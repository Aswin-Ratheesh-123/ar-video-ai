const express = require("express");
const cors = require("cors");

const adminRoutes = require("./routes/adminRoutes");
const scanRoutes = require("./routes/scanRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static("src/uploads"));

app.use("/api/admin", adminRoutes);
app.use("/api/scan", scanRoutes);

module.exports = app;
