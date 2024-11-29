const express = require('express');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const FormData = require('form-data'); // Import FormData

const app = express();


const clientUrls = {
    Scotlynn: {
        url: 'http://3.143.231.12/scotlynn/', // URL for Scotlynn
        file: 'files' // Use 'files' as the field name for uploads
    },
    tql: {
        sheetUrl: 'http://3.143.231.12/tql_information_sheet/', // URL for tql file
        fileUrl: 'http://3.143.231.12/tql_tender_confirmation/ ', // URL for tql sheet
        file: 'file',  // Field name for files
        sheet: 'files',  // Field name for files
    },
    ruan: {
        url: 'http://3.143.231.12/process_image/',  // URL for ruan
        file: 'file'  // Only one file needed, so use 'file' as the field name
    },
    trans99: {
        url: 'http://3.143.231.12/trans99/',  // URL for trans99
        file: 'files'  // Use 'files' as the field name for uploads
    },
    allenlund: {
        url: 'http://3.143.231.12/allenlund/',  // URL for trans99
        file: 'files'  // Use 'files' as the field name for uploads
    }   
};


async function jasonformate(files, tendersheet, clientname) {
    // Create a FormData instance for the entire file set
    console.log(files);
    console.log("files",files);
    exit;
    const formData = new FormData();
    const clientConfig = clientUrls[clientname];
    if (!clientConfig) {
        console.error('No configuration found for client:', clientname);
        return;
    }
    let clientUrl;
    let fileUploadComplete = false; 
    let sheetUploadComplete = false;
    // Determine URL based on client and file type
    if (clientname === 'tql') {
        // If user uploads a tender image (file)
        if (files.length > 0) {
            clientUrl = clientConfig.fileUrl;  // URL for files
            for (let file of files) {
                const destinationPath = path.join(__dirname, '../../uploads', file.filename);
                console.log('Processing File:', destinationPath);
                if (fs.existsSync(destinationPath)) {
                    formData.append(clientConfig.file, fs.createReadStream(destinationPath));
                    fileUploadComplete = true;
                } else {
                    fileUploadComplete = false;
                }
            }
        }
        if (tendersheet.length > 0 && !sheetUploadComplete) {
            clientUrl = clientConfig.sheetUrl;  // URL for sheets
            for (let sheet of tendersheet) {
                const destinationPath = path.join(__dirname, '../../uploads', sheet.filename);
                console.log('Processing Tender Sheet:', destinationPath);
                if (fs.existsSync(destinationPath)) {
                    formData.append(clientConfig.sheet, fs.createReadStream(destinationPath));
                    sheetUploadComplete = true;
                } else {
                    sheetUploadComplete = false;
                }
            }
        }
    } else {
        // Use the same URL for other clients
        clientUrl = clientConfig.url;

        // Append all files (tender images and tender sheets) for other clients
        for (let file of files) {
            console.log('Processing File:',  file);

            const destinationPath = path.join(__dirname, '../../uploads', file.filename);
            if (fs.existsSync(destinationPath)) {
                formData.append(clientConfig.file, fs.createReadStream(destinationPath));
            } else {
                console.error('File does not exist:', destinationPath);
            }
        }

        for (let sheet of tendersheet) {
            const destinationPath = path.join(__dirname, '../../uploads', sheet.filename);
            console.log('Processing Tender Sheet:', destinationPath);
            if (fs.existsSync(destinationPath)) {
                formData.append(clientConfig.file, fs.createReadStream(destinationPath));
            } else {
                console.error('Tender sheet does not exist:', destinationPath);
            }
        }
    }

    if (!clientUrl) {
        console.error('No URL found for client:', clientname);
        return;
    }

// console.log('formData',formData);
    try {
        // Send POST request to the client's URL with all files in the FormData
        const response = await axios({
            method: 'post',
            url: clientUrl,
            data: formData,
            headers: {
                ...formData.getHeaders(), // Set headers for the FormData
            },
        });

        console.log('Response from server:', response.data); // Log the response data
        return response.data; // Return the response data

    } catch (error) {
        console.error('Error during file upload:', error.response ? error.response.data : error.message);
    }
}

module.exports = jasonformate;
