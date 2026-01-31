const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 80;

const UPLOAD_DIR = path.join(__dirname, "uploads");

// ensure uploads folder exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR);
}

app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));
app.use(express.json());

// ---------- MULTER CONFIG ----------
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname);
    const cleanName = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-");

    cb(null, `${cleanName}-${uuidv4()}${ext}`);
  },
});

const upload = multer({ storage });

// ---------- ROUTES ----------

// upload image
app.post("/upload", upload.single("image"), (req, res) => {
  res.redirect("/");
});

// get all images
app.get("/images", (_, res) => {
  const files = fs.readdirSync(UPLOAD_DIR);
  res.json(files);
});

// delete image
app.delete("/images/:name", (req, res) => {
  const filePath = path.join(UPLOAD_DIR, req.params.name);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return res.json({ success: true });
  }
  res.status(404).json({ error: "Not found" });
});

// serve single image view
app.get("/view/:name", (req, res) => {
  res.sendFile(path.join(__dirname, "public/view.html"));
});

app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);
