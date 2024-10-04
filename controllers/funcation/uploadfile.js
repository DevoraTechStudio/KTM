const multer = require('multer');
const path = require('path');
const fs = require('fs');

function uploadfile(fields=[], destinationpath=[]) {

    // Ensure uploads directory exists
    if (!fs.existsSync(destinationpath)) {
        fs.mkdirSync(destinationpath, { recursive: true });
    }

    var storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, destinationpath); // Set the destination folder for uploads
        },
        filename: function (req, file, cb) {
            const ext = path.extname(file.originalname);
            const timestamp = Date.now(); // Get current timestamp
            const tripid = req.body.tripid || ''; // Get tripid from request body
            cb(null, file.fieldname + '-' + timestamp + '-' +tripid+ ext); // Generate filename
        }
    });

    const maxSize = 50 * 1000 * 1000; // Max file size in bytes (50MB in this case)

    var upload = multer({
        storage: storage,
        limits: { fileSize: maxSize }, // Limit file size to maxSize
        fileFilter: function (req, file, cb) {
            // Allowed extensions and MIME types
            const filetypes = /jpeg|jpg|webp|png|pdf|doc|docx|xls|xlsx/;
            const mimeTypes = [
                'image/jpeg',
                'image/png',
                'image/webp',
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/vnd.ms-excel',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            ];

            const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
            const mimetype = mimeTypes.includes(file.mimetype);

            if (mimetype && extname) {
                return cb(null, true);
            } else {
                cb(new Error('Error: File upload only supports the following filetypes - ' + filetypes));
            }
        }
    }).fields(fields); 

    return upload; 
}

module.exports = uploadfile; 
