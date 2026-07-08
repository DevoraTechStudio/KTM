const md5 = require('md5');
const express = require('express');

const nodemailer = require('nodemailer');
const Driver = require('../model/Driver'); 
const Truck = require('../model/Truck');
const Trailer = require('../model/Trailer');

const updateapi = async (req, res) => {
    try {
        const { driverid } = req.body;
        // Find driver by email
        const driver = await Driver.findOne({ _id: driverid }).populate('truckinfo') // Populate the truckinfo field
        .populate('trailerinfo') // Populate the trailerinfo field
        .exec();


        if (!driver) {
            return   res.status(200).json({success: false , message: 'Driver Not Found' });
        }

  
            return  res.status(200).json({success: true , message: ' successful', driver });
    
    } catch (err) {
        console.error(err);
        return  res.status(500).json({  success: false , message: 'Internal server error' });
    }
};

module.exports = {
    updateapi,
};
