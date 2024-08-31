
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const base64Img = require('base64-img');
const path = require("path");
const fs = require('fs');
const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};


// check token
const proofofdelivery = async (req, res) => {
try{
    const { token, driverid,deliveryaddressid,tripid,traileropenphoto,billandingphoto,lumperfeephoto } = req.body;
   // Verify the token
   console.log(driverid)
   const driver = await Driver.findOne({ _id : driverid });
   console.log(driver)
//    return res.status(200).json({ success: false, message: 'driver not foundsss',token, driverid,deliveryaddressid,tripid,traileropenphoto,billandingphoto,lumperfeephoto });
   if (!driver) {
       return res.status(200).json({ success: false, message: 'driver not foundsss' });
   }
   if (token !== driver.verifytoken) {
        return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'}); 
    }

    const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
    const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;

    // Function to validate image data
    const isValidImage = (imgData) => mimeRegex.test(imgData);
    const Images = [traileropenphoto, billandingphoto, lumperfeephoto];
    const savedFilenames = []; // Array to store saved image filenames
    console.log("hello",savedFilenames)
    const saveImage = (imgData, index) => {
    
        return new Promise((resolve, reject) => {
            // Generate a unique filename for each image
            if (!isValidImage(imgData)) {
                return res.status(200).json({ success: false, message: 'Invalid image format Only jpeh jpg and png  imges valid' });
            }
            const filename = `${tripid}_${currentDatetime}_img${index + 1}`; // Unique filename with index
            
            base64Img.img(imgData, 'uploads', filename, (err, filepath) => {
                if (err) {
                    console.error(`Error saving image ${index + 1}:`, err);
                    reject(err); // Reject the promise if there's an error
                } else {
                    const extractedFilename = filepath.split(/[/\\]/).pop();
                    savedFilenames[index] = extractedFilename; // Store the saved filename
                    console.log(`Image ${index + 1} saved as ${extractedFilename}`);
                    resolve(); // Resolve the promise once the image is saved
                }
            });
        });
    };

    // Map saveImage function to each image
    const saveImagePromises = Images.map((imgData, index) => saveImage(imgData, index));

    // Wait for all images to be saved
    Promise.all(saveImagePromises)
        .then(async () => {
            // Prepare the fields to update
            const updatedFields = {
                traileropenphotodes: req.body.traileropenphotodes,
                traileropenphoto: savedFilenames[0] || req.body.traileropenphoto, // Use saved filename or existing value
                billandingdes: req.body.billandingdes,
                billandingphoto: savedFilenames[1] || req.body.billandingphoto,
                lumperfeedes: req.body.lumperfeedes,
                lumperfeephoto: savedFilenames[2] || req.body.lumperfeephoto,
                appointmenttime: req.body.appointmenttime,
                chekindate: req.body.chekindate,
                checkintime: req.body.checkintime,
                checkoutdate: req.body.checkoutdate,
                checkouttime: req.body.checkouttime,
                contactname: req.body.contactname,
                conatctphone: req.body.conatctphone,
                contactemail: req.body.contactemail
            };

            const trips = await trip.findOne({
                _id: tripid,
                drivername: driverid,
                'stops._id': deliveryaddressid
            });

            if (trips) {
                // Stop exists, update it
                const currentStop = trips.stops.find(stop => stop._id.toString() === deliveryaddressid);

                const updatedStop = {
                    ...currentStop.toObject(), // Convert to plain object to merge fields
                    ...updatedFields           // Add or update fields from updatedFields
                };

                const updatedTrip = await trip.findOneAndUpdate(
                    { _id: tripid, drivername: driverid, 'stops._id': deliveryaddressid },
                    {
                        $set: { 'stops.$': updatedStop }
                    },
                    { new: true } // Return the updated document
                );

                if (!updatedTrip) {
                    return res.status(200).json({ success: false, message: 'Proof not submitted' });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Successfully Submitted Proof',
                    updatedTrip
                });
            } else {
                return res.status(200).json({ success: false, message: 'Trip not found' });
            }
    }) } catch (updateError) {
            console.error(updateError);
            res.status(200).json({ success: false, message: 'Error Submit proof', error: updateError });
        }

    }



module.exports = {
    proofofdelivery,
};
