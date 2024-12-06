const md5 = require('md5');

const http = require('http');
const base64Img = require('base64-img');
const express = require('express');
const nodemailer = require('nodemailer');
const trip = require('../model/Order');
const Driver = require('../model/Driver');


const pretrip = async (req, res) => {
    const { token, driverid, tripid, odometer, tripstarttemperature, type, odometerimg } = req.body;

    // Verify required fields
    if (!token || !driverid || !tripid || !odometer) {
        return res.status(200).json({ success: false, message: 'OdoMeter required' });
    }

    // Check driver existence
    const driver = await Driver.findOne({ _id: driverid });
    if (!driver) {
        return res.status(200).json({ success: false, message: 'Driver not found' });
    } 

    // Validate token
    if (token !== driver.verifytoken) {
        return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
    }

    // Extract the current time
    const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false }); // 'en-GB' for 24-hour format

    // Prepare trip update fields
    const updatetripfiled = {
        odometer,
        tripstarttemperature,
        tripsettime: currentTime,
        type,
        tripstatus: 1 // Trip start status
    };

    // If odometerimg is provided, process the image
    if (odometerimg) {
        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Filesystem-friendly datetime
        const filename = `${tripid}_${currentDatetime}`;
        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;
        const matches = odometerimg.match(mimeRegex);

        // Validate image format
        if (!matches) {
            return res.status(200).json({ success: false, message: 'Invalid image upload. Only JPEG, PNG, JPG are allowed.' });
        }

        // Save the image
        base64Img.img(odometerimg, 'uploads', filename, async (err, filepath) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Error saving image', error: err });
            }

            // Extract filename and update the field
            const extractedFilename = filepath.split(/[/\\]/).pop();
            updatetripfiled.odometerimg = extractedFilename;

            // Update the trip
            updateTrip(tripid, updatetripfiled, res);
        });
    } else {
        // No image provided, directly update the trip
        updateTrip(tripid, updatetripfiled, res);
    }
};

// Helper function to update the trip
const updateTrip = async (tripid, updatetripfiled, res) => {
    try {
        const updatedTrip = await trip.findByIdAndUpdate(tripid, updatetripfiled, { new: true });
        if (!updatedTrip) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Trip started successfully',
            tripid: updatedTrip._id, // Return only tripid
            driverid: updatedTrip.drivername // Return driverid
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error updating trip', error });
    }
};

  


module.exports = {
    pretrip,
};
  