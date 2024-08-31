const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const Truck = require('../model/Truck');
const uploadfile = require('./funcation/uploadfile'); 
const { createZip } = require('./funcation/expportzip'); 
const path = require("path");

 
const fields = [
    { name: 'truckregistration', maxCount: 1 },
    { name: 'truckinsurance', maxCount: 1 },
    { name: 'truckdotinspection', maxCount: 1 },
    { name: 'truckfmsca', maxCount: 1 },
    { name: 'truckiftalicense', maxCount: 1 },
    { name: 'truckucrregistration', maxCount: 1 },
    { name: 'truckkentucky', maxCount: 1 },
    { name: 'trucknewyorksticker', maxCount: 1 },
    { name: 'truckconnecticut', maxCount: 1 },
    { name: 'trucknewmexico', maxCount: 1 },
    { name: 'truckscac', maxCount: 1 },
    { name: 'truckboc', maxCount: 1 },
    { name: 'truckeldmanual', maxCount: 1 },
    { name: 'truck2290', maxCount: 1 },
    { name: 'truckmcs', maxCount: 1 },
    // Add more fields as needed
  ];
  const destinationpath = path.join(__dirname, '../uploads');
  
  const upload = uploadfile(fields,destinationpath);

const creattruck = async (req, res) => {
    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message; 
                return res.redirect('/vehicles');
            }


            const getNextTruckId = async () => {
                const lastTruck = await Truck.findOne().sort({ truckId: -1 }).exec();
                if (!lastTruck || !lastTruck.truckId) {
                    return '000001';
                }
                const lastId = parseInt(lastTruck.truckId, 10);
                const nextId = (lastId + 1).toString().padStart(6, '0');
                return nextId;
            };


            // Extract fields from req.body and req.files
            const { truckmake, truckmodel, truckyear, truckplatenumber, truckvin, truckodometer,truckregistrationexpiry, truckinsuranceexpiry, truckdotinspectionexpiry, truckfmscaexpiry, truckiftalicenseexpiry, truckucrregistrationexpiry, truckkentuckyexpiry, trucknewyorkstickerexpiry, truckconnecticutexpiry, trucknewmexicoexpiry, truckscacexpiry, truckbocexpiry, truckeldmanualexpiry, truck2290expiry, truckmcsexpiry } = req.body;
            const { truckregistration, truckinsurance, truckdotinspection ,truckfmsca, truckiftalicense, truckucrregistration, truckkentucky, trucknewyorksticker, truckconnecticut, trucknewmexico, truckscac, truckboc, truckeldmanual, truck2290, truckmcs} = req.files;

            const getFileName = (file) => file ? path.basename(file[0].path) : null;
 const nextTruckId = await getNextTruckId();
            // Create new truck object
            const newTruck = new Truck({
                truckmake,
                truckmodel,
                truckyear,
                truckplatenumber,
                truckvin,
                truckodometer,
                truckregistrationexpiry, truckinsuranceexpiry, truckdotinspectionexpiry, truckfmscaexpiry, truckiftalicenseexpiry, truckucrregistrationexpiry, truckkentuckyexpiry, trucknewyorkstickerexpiry, truckconnecticutexpiry, trucknewmexicoexpiry, truckscacexpiry, truckbocexpiry, truckeldmanualexpiry, truck2290expiry, truckmcsexpiry,
                truckregistration: getFileName(truckregistration),
                truckinsurance: getFileName(truckinsurance),
                truckdotinspection: getFileName(truckdotinspection),
                truckfmsca: getFileName(truckfmsca),
                truckiftalicense: getFileName(truckiftalicense),
                truckucrregistration: getFileName(truckucrregistration),
                truckkentucky: getFileName(truckkentucky),
                trucknewyorksticker: getFileName(trucknewyorksticker),
                truckconnecticut: getFileName(truckconnecticut),
                trucknewmexico: getFileName(trucknewmexico),
                truckscac: getFileName(truckscac),
                truckboc: getFileName(truckboc),
                truckeldmanual: getFileName(truckeldmanual),
                truck2290: getFileName(truck2290),
                truckmcs: getFileName(truckmcs),
                archive: 0,
                asign: 0,
                truckId: nextTruckId
                // Add other fields as needed
            });

            // Save the truck data to the database
            const truck = await newTruck.save();

            // Respond with success message
            req.session.message = 'Truck created successfully';
            res.redirect('/vehicles');
        });
    } catch (error) {
        req.session.error = 'Failed to create Truck';
        res.redirect('/vehicles');
    }
  
};
const delettruck = async (req, res) => {

    try {
        const { id } = req.params; 
        const deletedTruck = await Truck.findByIdAndDelete(id);

        if (!deletedTruck) {
            return res.status(404).json({ error: 'Truck not found' });
        }

        req.session.message = 'Truck Deleted successfully';
        res.redirect('/vehicles');
    } catch (error) {
        req.session.error = 'Failed to Deleted Truck';
        res.redirect('/vehicles');
    }
}
const edittruck = async (req, res) => {

    try {
        const { id } = req.params; 
        const edittruck = await Truck.findById(id);
        req.session.edittruck = edittruck
        res.redirect("/truck");
    } catch (error) {
        req.session.error = 'Failed to Find Truck Data';
        res.redirect('/vehicles');
    }
}


const updatetruck = async (req, res) => {


  

    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/vehicles');
            }

            // Extract fields from req.body and req.files
            const { truckmake, truckmodel, truckyear, truckplatenumber, truckvin, truckodometer , id,truckregistrationexpiry, truckinsuranceexpiry, truckdotinspectionexpiry, truckfmscaexpiry, truckiftalicenseexpiry, truckucrregistrationexpiry, truckkentuckyexpiry, trucknewyorkstickerexpiry, truckconnecticutexpiry, trucknewmexicoexpiry, truckscacexpiry, truckbocexpiry, truckeldmanualexpiry, truck2290expiry, truckmcsexpiry} = req.body;
            // Check if required fields are missing

            // const { truckregistration, truckinsurance} = req.files;
            const { truckregistration, truckinsurance, truckdotinspection ,truckfmsca, truckiftalicense, truckucrregistration, truckkentucky, trucknewyorksticker, truckconnecticut, trucknewmexico, truckscac, truckboc, truckeldmanual, truck2290, truckmcs} = req.files;




            console.log('Requesthyyy Body:', req.body);

            const updatedFields = {
                truckmake,
                truckmodel, 
                truckyear,
                truckplatenumber,
                truckvin,
                truckodometer,
                truckregistrationexpiry, truckinsuranceexpiry, truckdotinspectionexpiry, truckfmscaexpiry, truckiftalicenseexpiry, truckucrregistrationexpiry, truckkentuckyexpiry, trucknewyorkstickerexpiry, truckconnecticutexpiry, trucknewmexicoexpiry, truckscacexpiry, truckbocexpiry, truckeldmanualexpiry, truck2290expiry, truckmcsexpiry,
                archive: 0

            };
              // Function to get the new filename or retain the existing one
        const getFileName = (existingFile, newFile) => {
            return newFile ? newFile[0].filename : existingFile;
        };

         // Update only if new file is uploaded
         if (truckregistration) {
            updatedFields.truckregistration = getFileName(req.body.existingtruckregistration, truckregistration);
        }
        if (truckinsurance) {
            updatedFields.truckinsurance = getFileName(req.body.existingtruckInsurance, truckinsurance);
        }
        if (truckdotinspection) {
            updatedFields.truckdotinspection = getFileName(req.body.existingtruckdotinspection, truckdotinspection);
        }

        if (truckfmsca) {
            updatedFields.truckfmsca = getFileName(req.body.existingtruckfmsca, truckfmsca);
        }
        if (truckiftalicense) {
            updatedFields.truckiftalicense = getFileName(req.body.existingtruckiftalicense, truckiftalicense);
        }
        if (truckucrregistration) {
            updatedFields.truckucrregistration = getFileName(req.body.existingtruckucrregistration, truckucrregistration);
        }

        if (truckkentucky) {
            updatedFields.truckkentucky = getFileName(req.body.existingtruckkentucky, truckkentucky);
        }
        if (trucknewyorksticker) {
            updatedFields.trucknewyorksticker = getFileName(req.body.existingtrucknewyorksticker, trucknewyorksticker);
        }
        if (truckconnecticut) {
            updatedFields.truckconnecticut = getFileName(req.body.existingtruckconnecticut, truckconnecticut);
        }

        if (trucknewmexico) {
            updatedFields.trucknewmexico = getFileName(req.body.existingtrucknewmexico, trucknewmexico);
        }
        if (truckscac) {
            updatedFields.truckscac = getFileName(req.body.existingtruckscac, truckscac);
        }
        if (truckboc) {
            updatedFields.truckboc = getFileName(req.body.existingtruckboc, truckboc);
        }
        if (truckeldmanual) {
            updatedFields.truckeldmanual = getFileName(req.body.existingtruckeldmanual, truckeldmanual);
        }

        if (truck2290) {
            updatedFields.truck2290 = getFileName(req.body.existingtruck2290, truck2290);
        }

        if (truckmcs) {
            updatedFields.truckmcs = getFileName(req.body.existingtruckmcs, truckmcs);
        }


        // Update the database record
        const updatedTruck = await Truck.findByIdAndUpdate(id, updatedFields, { new: true });

            req.session.message = 'Truck Update successfully';
            res.redirect('/vehicles');
        });
    } catch (error) {
        req.session.error = 'Failed to create Truck';
        res.redirect('/vehicles');
    }


}
const archivetruck = async (req, res) => {

    try {
        const { id } = req.params; 
        const archive = {
            archive: 1

        };
        const archivetruck = await Truck.findByIdAndUpdate(id, archive, { new: true });



        req.session.message = 'Truck Archive successfully';
        res.redirect('/vehicles');
    } catch (error) {
        req.session.error = 'Failed to Archive Truck';
        res.redirect('/vehicles');
    }
}
const unarchivetruck = async (req, res) => {

    try {
        const { id } = req.params; 
        const archive = {
            archive: 0

        };
        const archivetruck = await Truck.findByIdAndUpdate(id, archive, { new: true });



        req.session.message = 'Truck Un-Archive successfully';
        res.redirect('/vehicles');
    } catch (error) {
        req.session.error = 'Failed to Un-Archive Truck';
        res.redirect('/vehicles');
    }
}
const exporttruck = async (req, res) => {
    try {
        const { id } = req.params;

        // Find the truck by ID
        const exporttruck = await Truck.findById(id);

        if (!exporttruck) {
            req.session.error = 'Truck not found';
            return res.redirect('/vehicles');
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

// Iterate through keys of exporttruck object to find document paths
Object.keys(exporttruck._doc).forEach(key => {
    const fieldValue = exporttruck[key];
    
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
                TruckID: exporttruck.truckId,
                Make: exporttruck.truckmake,
                Model: exporttruck.truckmodel,
                Year: exporttruck.truckyear,
                PlateNumber: exporttruck.truckplatenumber,
                Vin: exporttruck.truckvin,
                Odometer: exporttruck.truckodometer
            }
        ];
        

        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');

        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles, dynamicText, outputZipPath);
            // Ensure the zip is created before proceeding
            setTimeout(resolve, 1000);
        });

        res.download(outputZipPath, 'truck.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/vehicles');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
            return res.redirect('/vehicles');

                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Truck Zip Download successful';

            }
        });

    } catch (error) {
        console.error('Failed to export truck:', error);
        req.session.error = 'Failed to Download Zip Truck';
        res.redirect('/vehicles');
    }
};


module.exports = {
    creattruck,
    delettruck,
    edittruck,
    updatetruck,
    archivetruck,
    unarchivetruck,
    exporttruck
};
