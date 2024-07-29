const md5 = require('md5');

const http = require('http');
const base64Img = require('base64-img');
const express = require('express');
const nodemailer = require('nodemailer');
const trip = require('../model/Order');


const pretrip = async (req, res) => {

    const token = req.body.token; 
    const driverid = req.body.driverid; 
    const tripid = req.body.tripid; 
    const odometer = req.body.odometer; 
    const tripstarttemperature = req.body.tripstarttemperature; 
    const type = req.body.type; 
    const odometerimg = req.body.odometerimg; 

    const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
    const filename = `${tripid}_${currentDatetime}`;
    console.log(req.body);
    const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;
    const matches = odometerimg.match(mimeRegex);

    if (!matches) {
        return res.status(400).json({ message: 'Invalid image   upload only Jpeg , Png , Jpg' });
    }
    base64Img.img(odometerimg, 'uploads', filename, (err, filepath) => {
        if (err) {
            return res.status(500).json({ message: 'Error saving image', error: err });
        }
        res.json({
            message: 'Image received and saved',
            filepath: filepath
        });
    });
};




module.exports = {
    pretrip,
};
