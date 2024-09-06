const trip = require('../model/Order');
const Driver = require('../model/Driver');
const { image } = require('pdfkit');
const fs = require('fs');
const path = require('path');
// check token

// Function to handle base64 file saving for various formats
const saveBase64File = (base64Str, folder, filename, callback) => {
    const mimeRegex = /^data:(.*);base64,/;
    const matches = base64Str.match(mimeRegex);
    const mimeType = matches ? matches[1] : 'application/octet-stream'; // Default if no MIME type is found

    // Define MIME types and their corresponding extensions
    const mimeTypes = {
        'image/jpeg': 'jpeg',
        'image/png': 'png',
        'image/jpg': 'jpg',
        'application/pdf': 'pdf',
        'application/msword': 'doc',
        'application/vnd.ms-excel': 'xls',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx'
    };

    const extension = mimeTypes[mimeType] || 'bin'; // Default to binary if MIME type is unknown
    const base64Data = base64Str.replace(mimeRegex, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const filePath = path.join(folder, `${filename}.${extension}`);

    fs.writeFile(filePath, buffer, (err) => {
        if (err) {
            return callback(err);
        }
        callback(null, `${filename}.${extension}`);
    });
};

// Helper function to handle multiple file uploads
const handleFileUploads = async (files, folder) => {
    const uploadPromises = files.map((file, index) => {
        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
        const filename = `file_${index}_${currentDatetime}`; // Unique filename for each file

        return new Promise((resolve, reject) => {
            saveBase64File(file, folder, filename, (err, savedFilename) => {
                if (err) {
                    return reject(err);
                }
                resolve(savedFilename);
            });
        });
    });

    return Promise.all(uploadPromises);
};


const deliverydocument = async (req, res) => {
    try{
        const { token, driverid, tripid, expensename,expenseprice , description , expenseimg,  tenderimg, deliveryproof, lumperfee , extradoc} = req.body;
      


                // Verify the token
                const driver = await Driver.findOne({ _id : driverid });
                if (!driver) {
                    return res.status(200).json({ success: false, message: 'driver not found' });
                }
                if (token !== driver.verifytoken) {
                    return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
                }
// check trip
                const existingTrip = await trip.findOne({ _id: tripid });
                if (!existingTrip) {
                    return res.status(200).json({ success: false, message: 'Trip not found' });
                }





                const imagesToUpload = [expenseimg, tenderimg, deliveryproof, extradoc,lumperfee].filter(Boolean); // Filter out any empty fields
                const uploadedFilenames = await handleFileUploads(imagesToUpload, 'uploads');


          
        
                if(expenseimg){
              
                    const tripexpensesData = [{
                        tripexpenses: uploadedFilenames[0], 
                        expensename,
                        expenseprice,
                        description,
                    }];
                    
                    // Step 1: Ensure the field exists by initializing it if necessary
                    await trip.updateOne( 
                        { _id: tripid },
                        { $setOnInsert: { tripexpenses: [] } }, // Initialize tripexpenses field if it does not exist
                        { upsert: true }
                    );
        
                    // Step 2: Push new images to the tripexpenses field
                    const updatedTrip = await trip.updateOne(
                        { _id: tripid },
                        { $push: { tripexpenses: { $each: tripexpensesData } } }
                    );
        
                    if (!updatedTrip) {
                        return res.status(200).json({ success: false, message: 'Proof not submitted' });
                    }
        
                    return res.status(200).json({
                        success: true,
                        message: 'Successfully Submitted Proof',
                    });
                }

                if(tenderimg){
                 
            
               
                    const tenderimgData = [{
                        tenderimg: uploadedFilenames[0], 
                    }];
                    console.log(tenderimgData);
                    // Step 1: Ensure the field exists by initializing it if necessary
                    await trip.updateOne( 
                        { _id: tripid },
                        { $setOnInsert: { tenderimg: [] } }, // Initialize tenderimg field if it does not exist
                        { upsert: true }
                    );
        
                    // Step 2: Push new images to the tenderimg field
                    const updatedTrip = await trip.updateOne(
                        { _id: tripid },
                        { $push: { tenderimg: { $each: tenderimgData } } }
                    );
        
                    if (!updatedTrip) {
                        return res.status(200).json({ success: false, message: 'Proof not submitted' });
                    }
        
                    return res.status(200).json({
                        success: true,
                        message: 'Successfully Submitted Proof',
                    });
                }

                
                if(deliveryproof){
                    const deliveryproofData = [{
                        deliveryproof: uploadedFilenames[0], 
                    }];
                    console.log(deliveryproofData);
                    // Step 1: Ensure the field exists by initializing it if necessary
                    await trip.updateOne( 
                        { _id: tripid },
                        { $setOnInsert: { deliveryproof: [] } }, // Initialize deliveryproof field if it does not exist
                        { upsert: true }
                    );
        
                    // Step 2: Push new images to the deliveryproof field
                    const updatedTrip = await trip.updateOne(
                        { _id: tripid },
                        { $push: { deliveryproof: { $each: deliveryproofData } } }
                    );
        
                    if (!updatedTrip) {
                        return res.status(200).json({ success: false, message: 'Proof not submitted' });
                    }
        
                    return res.status(200).json({
                        success: true,
                        message: 'Successfully Submitted Proof',
                    });
                }

                if(extradoc){
                    const extradocData = [{
                        extradoc: uploadedFilenames[0], 
                    }];
                    console.log(extradocData);
                    // Step 1: Ensure the field exists by initializing it if necessary
                    await trip.updateOne( 
                        { _id: tripid },
                        { $setOnInsert: { extradoc: [] } }, // Initialize extradoc field if it does not exist
                        { upsert: true }
                    );
        
                    // Step 2: Push new images to the extradoc field
                    const updatedTrip = await trip.updateOne(
                        { _id: tripid },
                        { $push: { extradoc: { $each: extradocData } } }
                    );
        
                    if (!updatedTrip) {
                        return res.status(200).json({ success: false, message: 'Proof not submitted' });
                    }
        
                    return res.status(200).json({
                        success: true,
                        message: 'Successfully Submitted Proof',
                    });
                }

                if(lumperfee){
                    const lumperfeeData = [{
                        lumperfee: uploadedFilenames[0], 
                    }];
                    console.log(lumperfeeData);
                    // Step 1: Ensure the field exists by initializing it if necessary
                    await trip.updateOne( 
                        { _id: tripid },
                        { $setOnInsert: { lumperfee: [] } }, // Initialize lumperfee field if it does not exist
                        { upsert: true }
                    );
        
                    // Step 2: Push new images to the lumperfee field
                    const updatedTrip = await trip.updateOne(
                        { _id: tripid },
                        { $push: { lumperfee: { $each: lumperfeeData } } }
                    );
        
                    if (!updatedTrip) {
                        return res.status(200).json({ success: false, message: 'Proof not submitted' });
                    }
        
                    return res.status(200).json({
                        success: true,
                        message: 'Successfully Submitted Proof',
                    });
                }

      

}

 catch (updateError) {
    console.error(updateError);
    res.status(500).json({ success: false, message: 'Error updating trip', error: updateError });
}

}

module.exports = {
    deliverydocument,
};