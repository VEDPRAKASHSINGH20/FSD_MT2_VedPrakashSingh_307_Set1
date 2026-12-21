require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

const Student = mongoose.model(
  "Student",
  new mongoose.Schema({
    name: { type: String, required: [true, "name is required"], trim: true },
    rollNo: { type: String, required: [true, "rollNo is required"], unique: true, trim: true },
    course: { type: String, required: [true, "course is required"], trim: true },
    marks: {
      type: Number,
      required: [true, "marks is required"],
      min: [0, "marks must be at least 0"],
      max: [100, "marks must be at most 100"],
    },
  })
);

// Maps errors to proper status codes
const fail = (res, err) => {
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(400).json({ message: "Validation failed", errors });
  }
  if (err.name === "CastError") return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ message: "rollNo already exists" });
  res.status(500).json({ message: "Server error" });
};

// Add
app.post("/students", async (req, res) => {
  try {
    res.status(201).json(await Student.create(req.body));
  } catch (err) {
    fail(res, err);
  }
});

// List all
app.get("/students", async (req, res) => {
  try {
    res.json(await Student.find());
  } catch (err) {
    fail(res, err);
  }
});

// Get one
app.get("/students/:id", async (req, res) => {
  try {
    const s = await Student.findById(req.params.id);
    s ? res.json(s) : res.status(404).json({ message: "Student not found" });
  } catch (err) {
    fail(res, err);
  }
});

// Update
app.put("/students/:id", async (req, res) => {
  try {
    const s = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    s ? res.json(s) : res.status(404).json({ message: "Student not found" });
  } catch (err) {
    fail(res, err);
  }
});

// Delete
app.delete("/students/:id", async (req, res) => {
  try {
    const s = await Student.findByIdAndDelete(req.params.id);
    s ? res.json({ message: "Student deleted" }) : res.status(404).json({ message: "Student not found" });
  } catch (err) {
    fail(res, err);
  }
});

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/student_db")
  .then(() => app.listen(process.env.PORT || 3000, () => console.log("Server running")))
  .catch((err) => console.error("DB connection failed:", err.message));
