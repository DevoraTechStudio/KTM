
const md5 = require('md5');
const express = require('express');

const nodemailer = require('nodemailer');
const Driver = require('../model/Driver'); // Adjust the path as needed

const driverlogin = async (req, res) => {
    try {
        const email = req.body.email;
        const password = req.body.password;
 console.log(email);
        // Find driver by email
        const driver = await Driver.findOne({ email: email });

        if (!driver) {
            return   res.status(200).json({success: false , message: 'Driver Not Found' });
        }

        // Hash the input password
        const hashedPassword = md5(password);

        // Compare the hashed password with the stored hashed password
        if (hashedPassword === driver.password) {
            return  res.status(200).json({success: true , message: 'Login successful', driver });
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
