
const md5 = require('md5');
const express = require('express');
const base64Img = require('base64-img');
const nodemailer = require('nodemailer');
const Driver = require('../model/Driver'); 

const driverproofupload = async (req, res) => {
    try {

        const { driverid, leaseagreement, rulesandregulation, insurance, drugtest, driverfrontside, driverbackside, dotmedical, substances } = req.body;

        // Find driver by ID
        const driver = await Driver.findOne({ _id: driverid }).populate('truckinfo').populate('trailerinfo').exec();
        if (!driver) {
            return res.status(200).json({ success: false, message: 'Driver Not Found' });
        }

        // Prepare an object to store the filenames for each field
        const uploadedFiles = {};

        // Helper function to handle image upload
        const uploadFile = (base64Image, fieldName) => {
            return new Promise((resolve, reject) => {
                if (!base64Image) {
                    return resolve(); // If there's no image data, just resolve without uploading
                }

                const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Filesystem-friendly datetime
                const filename = `${fieldName}_${currentDatetime}`; // Unique filename for each field
                const mimeRegex = /^data:(.*);base64,/;

                // Extract MIME type from base64 string
                const matches = base64Image.match(mimeRegex);
                if (!matches) {
                    return reject(`Invalid format for ${fieldName}. Only JPEG, PNG, JPG, PDF, DOC, DOCX, XLS, and XLSX are allowed.`);
                }
                
                const mimeType = matches[1]; // Extract the MIME type
                
                // Define MIME types and their corresponding extensions
                const mimeTypes = {
                    'image/jpeg': 'jpeg',
                    'image/png': 'png',
                    'image/jpg': 'jpg',
                    'application/pdf': 'pdf',
                    'application/msword': 'doc',
                    'application/vnd.ms-excel': 'xls',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx'
                };
                
                // Validate MIME type
                if (!mimeTypes[mimeType]) {
                    return reject(`Unsupported file type for ${fieldName}. Allowed types are JPEG, PNG, JPG, PDF, DOC, DOCX, XLS, and XLSX.`);
                }
                
                // Save the image using base64Img
                base64Img.img(base64Image, 'uploads', filename, (err, filepath) => {
                    if (err) {
                        return reject(`Error saving image for ${fieldName}: ${err}`);
                    }

                    // Extract filename and resolve the promise with the filename
                    const extractedFilename = filepath.split(/[/\\]/).pop();
                    uploadedFiles[fieldName] = extractedFilename;
                    resolve();
                });
            });
        };

        // Upload all files in parallel if they exist
        const filesToUpload = [
            { file: leaseagreement, field: 'leaseagreement' },
            { file: rulesandregulation, field: 'rulesandregulation' },
            { file: insurance, field: 'insurance' },
            { file: drugtest, field: 'drugtest' },
            { file: driverfrontside, field: 'driverfrontside' },
            { file: driverbackside, field: 'driverbackside' },
            { file: dotmedical, field: 'dotmedical' },
            { file: substances, field: 'substances' }
        ];

        // Upload each file if it exists
        await Promise.all(filesToUpload.map(({ file, field }) => {
            return uploadFile(file, field);
        }));

        // Now update the driver's document only with the fields that were updated
        if (uploadedFiles.leaseagreement) driver.leaseagreement = uploadedFiles.leaseagreement;
        if (uploadedFiles.rulesandregulation) driver.rulesandregulation = uploadedFiles.rulesandregulation;
        if (uploadedFiles.insurance) driver.insurance = uploadedFiles.insurance;
        if (uploadedFiles.drugtest) driver.drugtest = uploadedFiles.drugtest;
        if (uploadedFiles.driverfrontside) driver.driverfrontside = uploadedFiles.driverfrontside;
        if (uploadedFiles.driverbackside) driver.driverbackside = uploadedFiles.driverbackside;
        if (uploadedFiles.dotmedical) driver.dotmedical = uploadedFiles.dotmedical;
        if (uploadedFiles.substances) driver.substances = uploadedFiles.substances;

        // Save the driver document with the updated file paths (filenames)
        await driver.save();

        return res.status(200).json({ success: true, message: 'Files uploaded and driver updated successfully', uploadedFiles });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

module.exports = {
    driverproofupload,
};


