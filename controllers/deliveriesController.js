const trip = require('../model/Order');
const multer = require('multer');
const path = require("path");
const uploadfile = require('./funcation/uploadfile');
const { createZip } = require('./funcation/expportzip'); 
const fs = require('fs');
const delettenderimg = async (req, res) => {

    const { tripid, tenderimgid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { tenderimg: { _id: tenderimgid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}



const fields = [
    { name: 'tenderimg', maxCount: 1000000 },
    { name: 'deliveryproof', maxCount: 1000000 },
    { name: 'lumperfee', maxCount: 1000000 },
    { name: 'extradoc', maxCount: 1000000 },
    { name: 'tripexpenses', maxCount: 1000000 },
    // Add more fields as needed
  ];
  const destinationpath = path.join(__dirname, '../uploads');
  
  const upload = uploadfile(fields,destinationpath);




const uploadtenderimg = async (req, res) => {
 
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const tenderimgs = req.files['tenderimg']; // Array of uploaded files
            
            // Create an array of file paths or data
            const tenderimgData = tenderimgs.map(file => ({
                tenderimg: `${file.filename}` // Correctly set the file path
            }));
            // console.log(tenderimgData);
            
            // Find the trip by tripid and update the tenderimg field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { tenderimg: [] } }, // Initialize tenderimg field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the tenderimg field
await trip.updateOne(
    { _id: tripid },
    { $push: { tenderimg: { $each: tenderimgData } } }
);

        req.session.message = 'Tender Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Tender Img Upload';
        res.redirect('/deliveries');
    }
}


// proof 
const uploadproof = async (req, res) => {
 console.log('helllo');

    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const deliveryproofs = req.files['deliveryproof']; // Array of uploaded files
            
            // Create an array of file paths or data
            const deliveryproofData = deliveryproofs.map(file => ({
                deliveryproof: `${file.filename}` // Correctly set the file path
            }));
            // console.log(deliveryproofData);
            
            // Find the trip by tripid and update the deliveryproof field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { deliveryproof: [] } }, // Initialize deliveryproof field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the deliveryproof field
await trip.updateOne(
    { _id: tripid },
    { $push: { deliveryproof: { $each: deliveryproofData } } }
);

        req.session.message = 'Proof of Delivery Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Proof of Delivery Img Upload';
        res.redirect('/deliveries');
    }
}
const deletdeliveryproof = async (req, res) => {

    const { tripid, deliveryproofid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { deliveryproof: { _id: deliveryproofid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}


// lumper 

const uploadlumper = async (req, res) => {
   console.log("hello");
       try {
           upload(req, res, async function (err) {
               console.log(err);
               if (err) {
                   req.session.error = 'Error uploading files: ' + err.message;
                   return res.redirect('/deliveries');
               }
               const tripid = req.body.tripid; // Assuming tripid is sent in the request body
               const lumperfees = req.files['lumperfee']; // Array of uploaded files
               console.log(lumperfees);
               // Create an array of file paths or data
               const lumperfeeData = lumperfees.map(file => ({
                lumperfee: `${file.filename}` // Correctly set the file path
               }));
               // console.log(lumperfeeData);
               
               // Find the trip by tripid and update the lumperfee field
            // Step 1: Ensure the field exists by initializing it if necessary
   await trip.updateOne(
       { _id: tripid },
       { $setOnInsert: { lumperfee: [] } }, // Initialize lumperfee field if it does not exist
       { upsert: true }
   );
   
   // Step 2: Push new images to the lumperfee field
   await trip.updateOne(
       { _id: tripid },
       { $push: { lumperfee: { $each: lumperfeeData } } }
   );
   
           req.session.message = 'Lumper Fee Img Upload successfully';
           res.redirect('/deliveries');   });
       } catch (error) {
           req.session.error = 'Failed Lumper Fee Img Upload';
           res.redirect('/deliveries');
       }
   }
   const deletlumper = async (req, res) => {
   
       const { tripid, lumperid } = req.params;
   
       try {
           await trip.findByIdAndUpdate(
               tripid,
               { $pull: { lumperfee: { _id: lumperid } } },
               { new: true }
           );
   
   
   
           req.session.message = 'Img Delet successfully';
           res.redirect('/deliveries');
       } catch (error) {
           req.session.error = 'Failed Delet Img';
           res.redirect('/deliveries');
       }
   }


//    extra doc 


const uploadextradoc = async (req, res) => {
   
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const extradocs = req.files['extradoc']; // Array of uploaded files
            
            // Create an array of file paths or data
            const extradocData = extradocs.map(file => ({
             extradoc: `${file.filename}` // Correctly set the file path
            }));
            // console.log(extradocData);
            
            // Find the trip by tripid and update the extradoc field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { extradoc: [] } }, // Initialize extradoc field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the extradoc field
await trip.updateOne(
    { _id: tripid },
    { $push: { extradoc: { $each: extradocData } } }
);

        req.session.message = 'Extra Documents Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Extra Documents Img Upload';
        res.redirect('/deliveries');
    }
}
const deletextradoc = async (req, res) => {

    const { tripid, extradocid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { extradoc: { _id: extradocid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}


// tripexpense

const uploadtripexpenses = async (req, res) => {
   
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const tripexpensess = req.files['tripexpenses']; // Array of uploaded files
            
            // Create an array of file paths or data
            const tripexpensesData = tripexpensess.map(file => ({
             tripexpenses: `${file.filename}` // Correctly set the file path
            }));
            // console.log(tripexpensesData);
            
            // Find the trip by tripid and update the tripexpenses field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { tripexpenses: [] } }, // Initialize tripexpenses field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the tripexpenses field
await trip.updateOne(
    { _id: tripid },
    { $push: { tripexpenses: { $each: tripexpensesData } } }
);

        req.session.message = 'Trip Expense Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Trip Expense Img Upload';
        res.redirect('/deliveries');
    }
}
const delettripexpenses = async (req, res) => {

    const { tripid, tripexpensesid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { tripexpenses: { _id: tripexpensesid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}





const downloadtenderimg = async (req, res) => {
    try {
        const { id , type} = req.params;
        // Find the trailer by ID
        let exporttenderimg;
        let imgtype

    if (type === 'tender') {
        exporttenderimg = await trip.findById(id, 'tenderimg');
        imgtype = 'tenderimg';
    } else if (type === 'proof') {
        exporttenderimg = await trip.findById(id, 'deliveryproof');
        imgtype = 'deliveryproof';

    } else if (type === 'lumper') {
        exporttenderimg = await trip.findById(id, 'lumperfee');
        imgtype = 'lumperfee';

    }

        if (!exporttenderimg) {
            req.session.error = 'Trip not found';
            return res.redirect('/deliveries');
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


if (type === 'tender') {

    exporttenderimg.tenderimg.forEach(imgObj => {
        const imgPath = imgObj.tenderimg; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });
  
} else if (type === 'proof') {
    exporttenderimg.deliveryproof.forEach(imgObj => {
        const imgPath = imgObj.deliveryproof; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });
} else if (type === 'lumper') {
    exporttenderimg.lumperfee.forEach(imgObj => {
        const imgPath = imgObj.lumperfee; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });

}

dynamicText='';
        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');
console.log(imageFiles);
        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles,dynamicText, outputZipPath);
            // Ensure the zip is created before proceeding
            setTimeout(resolve, 1000);
        });

   
        res.download(outputZipPath, 'deliveries.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/deliveries');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
            return res.redirect('/deliveries');

                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Truck Zip Download successful';

            }
        });

    } catch (error) {
        console.error('Failed to export deliveries:', error);
        req.session.error = 'Failed to Download Zip deliveries';
        res.redirect('/deliveries');
    }
};


// download all invoices
const downloadinvoice = async (req, res) => {
    try {
      
        const {    
            tenderConfImg
        
        } = req.body;
        console.log(req.body.tenderConfImg);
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


    exporttenderimg.tenderimg.forEach(imgObj => {
        const imgPath = imgObj.tenderimg; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });
  


dynamicText='';
        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');
console.log(imageFiles);
        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles,dynamicText, outputZipPath);
            // Ensure the zip is created before proceeding
            setTimeout(resolve, 1000);
        });

   
        res.download(outputZipPath, 'tripinvoice.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/deliveries');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
            return res.redirect('/deliveries');

                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Truck Zip Download successful';

            }
        });

    } catch (error) {
        console.error('Failed to export deliveries:', error);
        req.session.error = 'Failed to Download Zip deliveries';
        res.redirect('/deliveries');
    }
};

module.exports = {
    delettenderimg,
    uploadtenderimg,
    uploadproof,deletdeliveryproof,
    deletextradoc,uploadextradoc,deletlumper,uploadlumper,delettripexpenses,uploadtripexpenses,downloadtenderimg,downloadinvoice
};