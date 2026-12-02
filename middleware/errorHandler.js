const multer = require("multer");

// Central error handler - always responds with JSON
const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File is too large, maximum size is 2 MB" });
    }
    return res.status(400).json({ message: err.message });
  }

  if (err.message && err.message.startsWith("Only JPEG")) {
    return res.status(400).json({ message: err.message });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Malformed JSON in request body" });
  }

  res.status(err.status || 500).json({ message: err.message || "Server error" });
};

module.exports = errorHandler;
