const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const Trailer = require('../model/Trailer');
const uploadfile = require('./funcation/uploadfile'); 
const { createZip } = require('./funcation/expportzip'); 
const path = require("path");
 
const fields = [
  { name: 'trailerregistration', maxCount: 1 },
  { name: 'trailerinsurance', maxCount: 1 },
  { name: 'trailerdotinspection', maxCount: 1 },
  // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');

const upload = uploadfile(fields,destinationpath);

const creattrailer = async (req, res) => {


    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/vehicles');
            }
            const getNextTrailerId = async () => {
                const lastTrailer = await Trailer.findOne().sort({ TrailerId: -1 }).exec();
                if (!lastTrailer || !lastTrailer.TrailerId) {
                    return '000001';
                }
                const lastId = parseInt(lastTrailer.TrailerId, 10);
                const nextId = (lastId + 1).toString().padStart(6, '0');
                return nextId;
            };
            // xtract fields from req.body and req.files
            const { trailermake, trailermodel, traileryear, trailerplatenumber, trailervin,  trailerregistrationexpiry,
                trailerinsuranceexpiry,
                trailerdotinspectionexpiry,trailertype} = req.body;
            const { trailerregistration, trailerinsurance, trailerdotinspection } = req.files;

            const getFileName = (file) => file ? path.basename(file[0].path) : null;
            const nextTrailerId = await getNextTrailerId();

            // Create new trailer object
            const newtrailer = new Trailer({
                trailermake,
                trailermodel,
                traileryear,
                trailerplatenumber,
                trailervin,
                trailerregistrationexpiry,
                trailerinsuranceexpiry,
                trailerdotinspectionexpiry,
                trailertype,
                trailerregistration: getFileName(trailerregistration),
                trailerinsurance: getFileName(trailerinsurance),
                trailerdotinspection: getFileName(trailerdotinspection),
                TrailerId: nextTrailerId,
                archive: 0,
                asign: 0,
                // Add other fields as needed
            });

            // Save the trailer data to the database
            const trailer = await newtrailer.save();

            // Respond with success message
            req.session.message = 'Trailer created successfully';
            res.redirect('/trailer');
        });
    } catch (error) {
        req.session.error = 'Failed to create Trailer';
        res.redirect('/trailer');
    }
  
};

const delettrailer = async (req, res) => {

    try {
        const { id } = req.params; 
        const deletedTrailer = await Trailer.findByIdAndDelete(id);

        if (!deletedTrailer) {
            return res.status(404).json({ error: 'Trailer not found' });
        }

        req.session.message = 'Trailer Deleted successfully';
        res.redirect('/trailer');
    } catch (error) {
        req.session.error = 'Failed to Deleted Trailer';
        res.redirect('/trailer');
    }
}
const archivetrailer = async (req, res) => {

    try {
        const { id } = req.params; 
        const archive = {
            archive: 1

        };
        const archivetrailer = await Trailer.findByIdAndUpdate(id, archive, { new: true });



        req.session.message = 'Trailer Archive successfully';
        res.redirect('/trailer');
    } catch (error) {
        req.session.error = 'Failed to Archive Trailer';
        res.redirect('/trailer');
    }
}
const unarchivetrailer = async (req, res) => {

    try {
        const { id } = req.params; 
        const archive = {
            archive: 0

        };
        const archivetrailer = await Trailer.findByIdAndUpdate(id, archive, { new: true });



        req.session.message = 'Trailer Un-Archive successfully';
        res.redirect('/trailer');
    } catch (error) {
        req.session.error = 'Failed to Un-Archive Trailer';
        res.redirect('/trailer');
    }
}

const edittrailer = async (req, res) => {

    try {
        const { id } = req.params; 
        const edittrailer = await Trailer.findById(id);
        req.session.edittrailer = edittrailer
        res.redirect("/edittrailers");
    } catch (error) {
        req.session.error = 'Failed to Find Trailer Data';
        res.redirect('/trailer');
    }
}
const updatetrailer = async (req, res) => {


    

    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/trailer');
            }

            // Extract fields from req.body and req.files
            const { trailermake, trailermodel, traileryear, trailerplatenumber, trailervin , id,  trailerregistrationexpiry,
                trailerinsuranceexpiry,trailertype,
                trailerdotinspectionexpiry} = req.body;
            // const { trailerregistration, trailerinsurance} = req.files;
            const { trailerregistration, trailerinsurance, trailerdotinspection } = req.files;

            const updatedFields = {
                trailermake,
                trailermodel,
                traileryear,
                trailerplatenumber,
                trailervin,
                trailertype,
                trailerregistrationexpiry,
                trailerinsuranceexpiry,
                trailerdotinspectionexpiry,
                archive: 0

            };
              // Function to get the new filename or retain the existing one
        const getFileName = (existingFile, newFile) => {
            return newFile ? newFile[0].filename : existingFile;
        };

         // Update only if new file is uploaded
         if (trailerregistration) {
            updatedFields.trailerregistration = getFileName(req.body.existingtrailerregistration, trailerregistration);
        }
        if (trailerinsurance) {
            updatedFields.trailerinsurance = getFileName(req.body.existingtrailerInsurance, trailerinsurance);
        }
        if (trailerdotinspection) {
            updatedFields.trailerdotinspection = getFileName(req.body.existingtrailerdotinspection, trailerdotinspection);
        }



        // Update the database record
        const updatedTrailer = await Trailer.findByIdAndUpdate(id, updatedFields, { new: true });

            req.session.message = 'Trailer Update successfully';
            res.redirect('/trailer');
        });
    } catch (error) {
        req.session.error = 'Failed to create Trailer';
        res.redirect('/trailer');
    }


}


const exporttrailer = async (req, res) => {
    try {
        const { id } = req.params;

        // Find the trailer by ID
        const exporttrailer = await Trailer.findById(id);

        if (!exporttrailer) {
            req.session.error = 'trailer not found';
            return res.redirect('/trailer');
        }

        // Initialize arrays for files to be included in the ZIP
        const pdfFiles = [];
        const docFiles = [];
        const xlsFiles = [];
        const imageFiles = [];

    // Function to check if a file path ends with a specific extension
// Assuming 'uploads' is the folder where all files are stored
const basePath = path.join(__dirname, '..', 'uploads');

// Function to check if a file path ends with a specific extension or any in a list
function isFileType(filePath, extensions) {
    const lowerCasePath = filePath.toLowerCase();
    for (const extension of extensions) {
        if (lowerCasePath.endsWith(`.${extension}`)) {
            return true;
        }
    }
    return false;
}

// Iterate through keys of exporttrailer object to find document paths
Object.keys(exporttrailer._doc).forEach(key => {
    const fieldValue = exporttrailer[key];
    
    if (typeof fieldValue === 'string') {
        if (isFileType(fieldValue, ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png'])) {
            // Determine file type and push to corresponding array
            if (fieldValue.toLowerCase().endsWith('.pdf')) {
                pdfFiles.push(path.join(basePath, fieldValue));
            } else if (fieldValue.toLowerCase().endsWith('.xls') || fieldValue.toLowerCase().endsWith('.xlsx')) {
                xlsFiles.push(path.join(basePath, fieldValue));
            } else if (fieldValue.toLowerCase().endsWith('.jpg') || fieldValue.toLowerCase().endsWith('.jpeg') || fieldValue.toLowerCase().endsWith('.png')) {
                imageFiles.push(path.join(basePath, fieldValue));
            } else if (fieldValue.toLowerCase().endsWith('.doc') || fieldValue.toLowerCase().endsWith('.docx')) {
                docFiles.push(path.join(basePath, fieldValue));
            }
        }
    }
});

        // Dynamic text example (can be customized based on your needs)
        const dynamicText = [
            {
                TrailerID: exporttrailer.TrailerId,
                Make: exporttrailer.trailermake,
                Model: exporttrailer.trailermodel,
                Year: exporttrailer.traileryear,
                PlateNumber: exporttrailer.trailerplatenumber,
                Vin: exporttrailer.trailervin
            }
        ];
 // Ensure the Zip directory exists

        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');
        if (!fs.existsSync(outputZipPath)) {
            fs.mkdirSync(outputZipPath, { recursive: true });
        }
        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles, dynamicText, outputZipPath);
            // Ensure the zip is created before proceeding
            setTimeout(resolve, 1000);
        });

   
        res.download(outputZipPath, 'trailer.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/trailer');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
            return res.redirect('/trailer');

                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Truck Zip Download successful';

            }
        });

    } catch (error) {
        console.error('Failed to export trailer:', error);
        req.session.error = 'Failed to Download Zip trailer';
        res.redirect('/trailer');
    }
};
module.exports = {
    creattrailer,
    delettrailer,
    archivetrailer,
    unarchivetrailer,
    edittrailer,
    updatetrailer,exporttrailer
};
