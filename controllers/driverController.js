const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const xlsx = require('xlsx');
const Driver = require('../model/Driver');
const Truck = require('../model/Truck');
const Trailer = require('../model/Trailer');
const uploadfile = require('./funcation/uploadfile'); 
const { createZip } = require('./funcation/expportzip'); 
const md5 = require('md5');

const path = require("path");

 
const fields = [
    { name: 'leaseagreement', maxCount: 1 },
    { name: 'rulesandregulation', maxCount: 1 },
    { name: 'insurance', maxCount: 1 },
    { name: 'drugtest', maxCount: 1 },
    { name: 'driverfrontside', maxCount: 1 },
    { name: 'driverbackside', maxCount: 1 }, 
    { name: 'dotmedical', maxCount: 1 },
    { name: 'substances', maxCount: 1 },
    { name: 'driverimg', maxCount: 1 },
    // Add more fields as needed
  ];
  const destinationpath = path.join(__dirname, '../uploads');
  
  const upload = uploadfile(fields,destinationpath);

const creatdriver = async (req, res) => {
    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/driver');
            }


            const getNextdriverId = async () => {
                const lastDriver = await Driver.findOne().sort({ driverid: -1 }).exec();
                if (!lastDriver || !lastDriver.driverid) {
                    return '000001';
                }
                const lastId = parseInt(lastDriver.driverid, 10);
                const nextId = (lastId + 1).toString().padStart(6, '0');
                return nextId;
            };


            // Extract fields from req.body and req.files
            const { firstname,lastname,countery,phonenumber,email,password,driveraddress,driverbirthdate,driverhiredate,leaseagreementexpiry,rulesandregulationexpiry,insuranceexpiry,drugtestexpiry,driverfrontsideexpiry,driverbacksideexpiry,dotmedicalexpiry,substancesexpiry,truckinfo,trailerinfo} = req.body;
            const {leaseagreement,rulesandregulation, insurance,drugtest,driverfrontside,driverbackside,dotmedical,substances,driverimg} = req.files;

            const existingUser = await Driver.findOne({ email });
            if (existingUser) {
              req.session.error = 'This email already exists. Please use another email.';
              return res.redirect(`/driver`); // Adjust the redirection as needed
            }

            const hashedPassword = md5(password);

            const getFileName = (file) => file ? path.basename(file[0].path) : null;
 const nextdriverId = await getNextdriverId();
            // Create new truck object
            const newdriver = new Driver({
                firstname,
                lastname,
                countery,
                phonenumber,
                email,
                password: hashedPassword, // Store hashed password
                driveraddress,
                driverbirthdate,
                driverhiredate,
                leaseagreementexpiry,
                rulesandregulationexpiry,
                insuranceexpiry,
                drugtestexpiry,
                driverfrontsideexpiry,
                driverbacksideexpiry,
                dotmedicalexpiry,
                substancesexpiry,
                trailerinfo,
                truckinfo,
                leaseagreement: getFileName(leaseagreement),
                rulesandregulation: getFileName(rulesandregulation),
                insurance: getFileName(insurance),
                drugtest: getFileName(drugtest),
                driverfrontside: getFileName(driverfrontside),
                driverbackside: getFileName(driverbackside),
                dotmedical: getFileName(dotmedical),
                substances: getFileName(substances),
                driverimg: getFileName(driverimg),
                active: 0,
                leave: 0,
                verifytoken:'ktmtest',
                driverid: nextdriverId
                // Add other fields as needed
            });
           
            // Save the truck data to the database
            const driver = await newdriver.save();

            const asigntrucks = {
                asign: 1, // Store hashed password
                driverid:driver._id
              };
              const asigntrailers = {
                asign: 1, // Store hashed password
                driverid:driver._id
              };
            const asigntruck = await Truck.findByIdAndUpdate(truckinfo, asigntrucks, { new: true });
            const asigntrailer = await Trailer.findByIdAndUpdate(trailerinfo, asigntrailers, { new: true });
            // Respond with success message
            req.session.message = 'Driver created successfully';
            res.redirect('/driver');
        });
    } catch (error) {
        req.session.error = 'Failed to create Driver';
        res.redirect('/driver');
    }
  
};

const activedriver = async (req, res) => {

    try {
        const { id } = req.params; 
        const active = {
            active: 0

        };
        const activedriver = await Driver.findByIdAndUpdate(id, active, { new: true });



        req.session.message = 'Driver Active Successfully';
        res.redirect('/driver');
    } catch (error) {
        req.session.error = 'Failed to Active Driver';
        res.redirect('/driver');
    }
}

const blockdriver = async (req, res) => {

    try {
        const { id } = req.params; 
        const active = {
            active: 1

        };
        const blockdriver = await Driver.findByIdAndUpdate(id, active, { new: true });



        req.session.message = 'Driver Block Successfully';
        res.redirect('/driver');
    } catch (error) {
        req.session.error = 'Failed to Block Driver';
        res.redirect('/driver');
    }
}

const deletdriver = async (req, res) => {

    try {
        const { id } = req.params; 
        const deletedDriver = await Driver.findByIdAndDelete(id);

        if (!deletedDriver) {
            return res.status(404).json({ error: 'Driver not found' });
        }

        req.session.message = 'Driver Deleted successfully';
        res.redirect('/driver');
    } catch (error) {
        req.session.error = 'Failed to Deleted Driver';
        res.redirect('/driver');
    }
}





const updatdriverpassword = async (req, res) => {

   
  const {  password, id } = req.body;
  try {
    const hashedPassword = md5(password);

    const newDriver = {
      password: hashedPassword, // Store hashed password
    };
 

    // Update the database record
    const updatedDriver = await Driver.findByIdAndUpdate(id, newDriver, { new: true });

    req.session.message = ` Update Password successfully`;
  
    res.redirect(`/driver`);
  } catch (error) {
    console.error('Error creating user:', error);
    req.session.error = `Failed to Update Password `;
    res.redirect(`/driver`);
  }

}
const editdriver = async (req, res) => {

    try {
        const { id } = req.params; 
        const editdriver = await Driver.findById(id).populate('truckinfo')
        .populate('trailerinfo').exec();
        req.session.editdriver = editdriver
        res.redirect("/editdrivers");
    } catch (error) {
        req.session.error = 'Failed to Find Trailer Data';
        res.redirect('/driver');
    }
}

const updatedriver = async (req, res) => {


    

    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/driver');
            }

            // Extract fields from req.body and req.files
            const { firstname,lastname,countery,phonenumber,email,exemail,password,driveraddress,driverbirthdate,driverhiredate,leaseagreementexpiry,rulesandregulationexpiry,insuranceexpiry,drugtestexpiry,driverfrontsideexpiry,driverbacksideexpiry,dotmedicalexpiry,substancesexpiry,id,truckinfo,trailerinfo,existingtruckinfo,existingtrailerinfo,} = req.body;
            // const { trailerregistration, trailerinsurance} = req.files;
            const {leaseagreement,rulesandregulation, insurance,drugtest,driverfrontside,driverbackside,dotmedical,substances,driverimg} = req.files;

            let emailToStore = email;

            // Check if exemail is provided and if it's already in use by another user
            if (exemail) {
              const existingUser = await Driver.findOne({ email: exemail });
              if (existingUser) {
                // If exemail exists, show an error and prevent updating
                req.session.error = 'This email already exists. Please use another email.';
                return res.redirect(`/driver`); // Adjust redirection URL if needed
              } else {
                // If exemail does not exist, use it for the update
                emailToStore = exemail;
              }
            }


            const updatedFields = {
                firstname,
        lastname,
        countery,
        phonenumber,
        email:emailToStore,
        driveraddress,
        driverbirthdate,
        driverhiredate,
        leaseagreementexpiry,
        rulesandregulationexpiry,
        insuranceexpiry,
        drugtestexpiry,
        driverfrontsideexpiry,
        driverbacksideexpiry,
        dotmedicalexpiry,
        substancesexpiry,
        trailerinfo:trailerinfo || existingtrailerinfo, // Use existing if new is not provided
        truckinfo:  truckinfo || existingtruckinfo  
            };

            if (password) {
                updatedFields.password = md5(password);
            }

              // Function to get the new filename or retain the existing one
        const getFileName = (existingFile, newFile) => {
            return newFile ? newFile[0].filename : existingFile;
        };
 
         // Update only if new file is uploaded
         if (leaseagreement) {
            updatedFields.leaseagreement = getFileName(req.body.existingleaseagreement, leaseagreement);
        }
        if (rulesandregulation) {
            updatedFields.rulesandregulation = getFileName(req.body.existingrulesandregulation, rulesandregulation);
        }
        if (insurance) {
            updatedFields.insurance = getFileName(req.body.existinginsurance, insurance);
        }

        if (drugtest) {
            updatedFields.drugtest = getFileName(req.body.existingdrugtest, drugtest);
        }
        if (driverfrontside) {
            updatedFields.driverfrontside = getFileName(req.body.existingdriverfrontside, driverfrontside);
        }
        if (driverbackside) {
            updatedFields.driverbackside = getFileName(req.body.existingdriverbackside, driverbackside);
        }

        if (dotmedical) {
            updatedFields.dotmedical = getFileName(req.body.existingdotmedical, dotmedical);
        }
        if (substances) {
            updatedFields.substances = getFileName(req.body.existingsubstances, substances);
        }
        if (driverimg) {
            updatedFields.driverimg = getFileName(req.body.existingdriverimg, driverimg);
        }
        // Update the database record
        const updatedDriver = await Driver.findByIdAndUpdate(id, updatedFields, { new: true });
        const asigntrucks = {
            asign: 1, // Store hashed password
            driverid:updatedDriver._id
          };
        if(truckinfo != ''){
         if(existingtruckinfo !=''){
            const asigntruck = await Truck.findByIdAndUpdate(
                existingtruckinfo, // Assuming this is the truck ID
                { driverid: '', asign: 0 }, // Assuming `asigntrucks` contains the updates
                { new: true }
            );
         }
       
            const asigntruck = await Truck.findByIdAndUpdate(truckinfo, asigntrucks, { new: true });
        }else{
            console.log(existingtruckinfo);
            const asigntruck = await Truck.findByIdAndUpdate(existingtruckinfo, asigntrucks, { new: true });

        }

          const asignTrailers = {
            asign: 1, // Store hashed password
            driverid:updatedDriver._id
          };
          if(trailerinfo != ''){
            if(existingtrailerinfo !=''){
               const asignTrailer = await Trailer.findByIdAndUpdate(
                   existingtrailerinfo, // Assuming this is the Trailer ID
                   { driverid: '', asign: 0 }, // Assuming `asignTrailers` contains the updates
                   { new: true }
               );
            }
          
               const assignTrailer = await Trailer.findByIdAndUpdate(trailerinfo, asignTrailers, { new: true });
           }else{
               const asignTrailer = await Trailer.findByIdAndUpdate(existingtrailerinfo, asignTrailers, { new: true });
   
           }

            req.session.message = 'Driver Update successfully';
            res.redirect('/driver');
        });
    } catch (error) {
        req.session.error = 'Failed to create Driver';
        res.redirect('/driver');
    }


}


const exportdriver = async (req, res) => {
    try {
        const { id } = req.params;

        // Find the trailer by ID
        const exportdriver = await Driver.findById(id);

        if (!exportdriver) {
            req.session.error = 'Driver not found';
            return res.redirect('/driver');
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
// Function to check if a file path ends with a specific extension
function isFileType(filePath, extensions) {
    const lowerCasePath = filePath.toLowerCase();
    return extensions.some(ext => lowerCasePath.endsWith(`.${ext}`));
}

// Iterate through keys of exporttrailer object to find document paths
Object.keys(exportdriver._doc).forEach(key => {
    const fieldValue = exportdriver[key];
    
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
                DriverID: exportdriver.driverid,
                FirstName: exportdriver.firstname,
                LastName: exportdriver.lastname,
                Email: exportdriver.email,
                PhoneNumber: exportdriver.phonenumber,
                DriverAddress: exportdriver.driveraddress,
                BirthDate: exportdriver.driverbirthdate,
                HireDate: exportdriver.driverhiredate
            }
        ];
        
        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');
console.log(imageFiles);
        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles, dynamicText, outputZipPath);
            // Ensure the zip is created before proceeding
            setTimeout(resolve, 1000);
        });

   
        res.download(outputZipPath, 'driver.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/driver');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
            return res.redirect('/driver');

                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Truck Zip Download successful';

            }
        });

    } catch (error) {
        console.error('Failed to export driver:', error);
        req.session.error = 'Failed to Download Zip driver';
        res.redirect('/driver');
    }
};

module.exports = {
    creatdriver,
    activedriver,
    blockdriver,
    deletdriver,
    updatdriverpassword,
    editdriver,
    updatedriver,
    exportdriver
};
