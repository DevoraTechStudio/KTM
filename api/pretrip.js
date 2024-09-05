const md5 = require('md5');

const http = require('http');
const base64Img = require('base64-img');
const express = require('express');
const nodemailer = require('nodemailer');
const trip = require('../model/Order');
const Driver = require('../model/Driver');


const pretrip = async (req, res) => {

    const { token, driverid, tripid, odometer, tripstarttemperature, type, odometerimg } = req.body;
   // Verify the token
   if (!token || !driverid || !tripid || !odometer || !tripstarttemperature || !type || !odometerimg) {
    return res.status(200).json({  success: false, message: 'All fields are required' });
}

   const driver = await Driver.findOne({ _id : driverid });
//    console.log(driver);
   if (!driver) {
       return res.status(200).json({ success: false, message: 'driver not found' });
   }
   if (token !== driver.verifytoken) {
    return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
}
    // Check for missing required fields


    const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
    const filename = `${tripid}_${currentDatetime}`;
    // console.log(req.body);
    const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;
    const matches = odometerimg.match(mimeRegex);


        // Extract only the current time
        const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false }); // 'en-GB' for 24-hour format

    if (!matches) {
        return res.status(200).json({ message: 'Invalid image   upload only Jpeg , Png , Jpg' });
    }
    base64Img.img(odometerimg, 'uploads', filename, async (err, filepath) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error saving image', error: err });
        }
        const extractedFilename = filepath.split(/[/\\]/).pop();
        // Update trip fields
        const updatetripfiled = {
            odometer,
            tripstarttemperature, 
            tripsettime:currentTime, 
            type,
            odometerimg: extractedFilename,
            tripstatus: 1 // Trip start status 
        };

        try {
            const updatedTrip = await trip.findByIdAndUpdate(tripid, updatetripfiled, { new: true });
            if (!updatedTrip) {
                return res.status(200).json({ success: false, message: 'Trip not found' });
            }

            res.status(200).json({
                success: true,
                message: 'Trip Start successfully',
                tripid: updatedTrip._id, // Return only tripid
                driverid: updatedTrip.drivername // Return driverid
            });
        } catch (updateError) {
            console.error(updateError);
            res.status(500).json({ success: false, message: 'Error updating trip', error: updateError });
        }
    });
};




module.exports = {
    pretrip,
};
