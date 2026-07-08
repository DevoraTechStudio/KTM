
const md5 = require('md5');
const express = require('express');

const nodemailer = require('nodemailer');
const Driver = require('../model/Driver'); // Adjust the path as needed
const trip = require('../model/Order');
const Truck = require('../model/Truck'); // Ensure schema is registered for populate
const Trailer = require('../model/Trailer'); // Ensure schema is registered for populate

const driverlogin = async (req, res) => {
    try {
        const { email , password,fcmtoken} = req.body;
        
        if (!email || !password) {
            return res.status(200).json({ success: false, message: 'Email and password are required' });
        }

        const trimmedEmail = email.trim();
        const emailRegex = new RegExp(`^${trimmedEmail}$`, 'i');
        
        // Find driver by email
        const driver = await Driver.findOne({ email: emailRegex })
            .populate('truckinfo') // Populate the truckinfo field
            .populate('trailerinfo') // Populate the trailerinfo field
            .exec();

        if (!driver) {
            return res.status(200).json({success: false , message: 'Driver Not Found' });
        }

        // Hash the input password
        const hashedPassword = md5(password);

        // Compare the hashed password with the stored hashed password
        const id = driver.id;
        const drivertrips = await trip.find({
            drivername: id,
            tripstatus: 2 
        });
        
        // Calculate total product rate
        const totalProductRate = drivertrips.reduce((total, trip) => {
            let productRate = 0;
            if (trip.productrate) {
                if (typeof trip.productrate === 'string') {
                    productRate = parseFloat(trip.productrate.replace(/,/g, '')) || 0;
                } else if (typeof trip.productrate === 'number') {
                    productRate = trip.productrate;
                }
            }
           
            const commission = productRate * 0.08; // Calculate 8% commission
            return total + (productRate - commission); // Subtract commission from product rate
        }, 0);

        const totleincome =  totalProductRate.toFixed(2);

        const updatedFields = { fcmtoken } ; // Save the FCM token
        
        const addfcm = await Driver.findByIdAndUpdate( id , updatedFields, { new: true });

        if (hashedPassword === driver.password) {
            return  res.status(200).json({success: true , message: 'Login successful', driver,totleincome });
        } else {
            return   res.status(200).json({success: false , message: 'Incorrect password' });
        } 
    } catch (err) {
        console.error(err);
        return  res.status(500).json({  success: false , message: 'Internal server error' });
    }
};

module.exports = {
    driverlogin,
};

