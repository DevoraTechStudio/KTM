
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
    try {
        const { token, driverid, deliveryaddressid, tripid, traileropenphoto, billandingphoto, lumperfeephoto ,appointmenttime,chekindate,checkintime,checkoutdate,checkouttime,traileropenphotodes,billandingdes,lumperfeedes} = req.body;

        // Verify the token
        const driver = await Driver.findOne({ _id: driverid });
        if (!driver) {
            return res.status(200).json({ success: false, message: 'Driver not found' });
        }
        if (token !== driver.verifytoken) {
            return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
        }

        // save imges 
        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;

        // Function to validate image data
        const isValidImage = (imgData) => mimeRegex.test(imgData);
        const images = [traileropenphoto, billandingphoto, lumperfeephoto];
        const savedFilenames = []; // Array to store saved image filenames

        const saveImage = (imgData, index) => {
            return new Promise((resolve, reject) => {
                if (!isValidImage(imgData)) {
                    return reject(new Error('Invalid image format. Only JPEG, JPG, and PNG images are valid.'));
                }
                const filename = `${tripid}_${currentDatetime}_img${index + 1}`; // Unique filename with index
                base64Img.img(imgData, 'uploads', filename, (err, filepath) => {
                    if (err) {
                        reject(err); // Reject the promise if there's an error
                    } else {
                        const extractedFilename = filepath.split(/[/\\]/).pop();
                        savedFilenames[index] = extractedFilename; // Store the saved filename
                        resolve(); // Resolve the promise once the image is saved
                    }
                });
            });
        };

        // creat  details imges 

        // Map saveImage function to each image
        const saveImagePromises = images.map((imgData, index) => saveImage(imgData, index));



                



                            // Wait for all images to be saved
                            await Promise.all(saveImagePromises);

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


            

                        


        if (!trips) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

        // Stop exists, update it
        const currentStop = trips.stops.find(stop => stop._id.toString() === deliveryaddressid);
        const updatedStop = {
            ...currentStop.toObject(), // Convert to plain object to merge fields
            ...updatedFields           // Add or update fields from updatedFields
        };

        const updatedTrip = await trip.findOneAndUpdate(
            { _id: tripid, drivername: driverid, 'stops._id': deliveryaddressid },
            { $set: { 'stops.$': updatedStop } },
            { new: true } // Return the updated document
        );

        if (!updatedTrip) {
            return res.status(200).json({ success: false, message: 'Proof not submitted' });
        }



        
        // Update lumperfee arry
        const lumperfeeData = {
            lumperfee: savedFilenames[2] || req.body.lumperfeephoto // Correctly set the file path
        };

        // Ensure the lumperfee field exists by initializing it if necessary
        await trip.updateOne(
            { _id: tripid },
            { $setOnInsert: { lumperfee: [] } }, // Initialize lumperfee field if it does not exist
            { upsert: true }
        );

        // Push new images to the lumperfee field
        await trip.updateOne(
            { _id: tripid },
            { $push: { lumperfee: lumperfeeData } }
        );


       





        return res.status(200).json({
            success: true,
            message: 'Successfully Submitted Proof',
            updatedTrip
        });

    } catch (updateError) {
        console.error(updateError);
        res.status(200).json({ success: false, message: 'Error submitting proof', error: updateError });
    }
};




module.exports = { 
    proofofdelivery,
};
