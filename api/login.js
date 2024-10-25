
const md5 = require('md5');
const express = require('express');
const sendNotification = require('../controllers/funcation/sendnotifications'); 
const nodemailer = require('nodemailer');
const Driver = require('../model/Driver'); // Adjust the path as needed
const trip = require('../model/Order');

const driverlogin = async (req, res) => {
    try {
        const { email , password,fcmtoken} = req.body;
 const emailRegex = new RegExp(`^${email}$`, 'i');
        // Find driver by email
        const driver = await Driver.findOne({ email: emailRegex }).populate('truckinfo') // Populate the truckinfo field
        .populate('trailerinfo') // Populate the trailerinfo field
        .exec();


        if (!driver) {
            return   res.status(200).json({success: false , message: 'Driver Not Found' });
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
            const productRate = parseFloat(trip.productrate) || 0; // Ensure to parse product rates
            const commission = productRate * 0.08; // Calculate 8% commission
            return total + (productRate - commission); // Subtract commission from product rate
        }, 0);


        const totleincome =  totalProductRate.toFixed(2);

        updatedFields= { fcmtoken } ; // Save the FCM token
        

        const addfcm = await Driver.findByIdAndUpdate( id , updatedFields, { new: true });



        const message = {
            title: 'New Message',
            body: 'You have received a new notification!',
          };
        await sendNotification(id, message);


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
