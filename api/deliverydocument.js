const trip = require('../model/Order');
const Driver = require('../model/Driver');
const base64Img = require('base64-img');
const { image } = require('pdfkit');

// check token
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


        //Helper function to handle base64 image upload
        const uploadBase64Image = (base64Image, folder, filename) => {
            return new Promise((resolve, reject) => {
                base64Img.img(base64Image, folder, filename, (err, filepath) => {
                    if (err) {
                        return res.status(200).json({ success: false, message: 'Failed to upload image' });
                    } else {
                        // Extract filename from filepath
                        const extractedFilename = filepath.split(/[/\\]/).pop();
                        resolve(extractedFilename);
                    }
                });
            });
        };
        
                const handleImageUploads = async (images, folder) => {
                    const uploadPromises = images.map((image, index) => {
                        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
                        const filename = `image_${index}_${currentDatetime}`; // Unique filename for each image
                        
                        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;
                        const matches = image.match(mimeRegex);
                
                        if (!matches) {
                            return res.status(200).json({ success: false, message: 'Invalid image format. Upload only JPEG, PNG, JPG' });
                        }
                
                        return uploadBase64Image(image, folder, filename);
                    });
                
                    return Promise.all(uploadPromises);
                };

                const imagesToUpload = [expenseimg, tenderimg, deliveryproof, extradoc,lumperfee].filter(Boolean); // Filter out any empty fields
                const uploadedFilenames = await handleImageUploads(imagesToUpload, 'uploads');
          
        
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