

const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../../frontend/pictures"));
    },

    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname).toLowerCase();
        const filename = crypto.randomUUID() + extension;

        cb(null, filename);
    }
});

const uploadProduct = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: function (req, file, cb) {
        const allowedTypes = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp",
            ".avif": "image/avif"
        };
        const extension = path.extname(file.originalname).toLowerCase();

        if (allowedTypes[extension] === file.mimetype) {
            cb(null, true);
        } else {
            cb(new Error("Invalid image file type."));
        }
    }
});

module.exports = { uploadProduct };