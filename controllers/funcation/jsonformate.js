const express = require('express');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const FormData = require('form-data'); // Import FormData

const app = express();

async function jasonformate(file) {
    const destinationPath = path.join(__dirname, '../../uploads', file); // Use the file parameter
    console.log(destinationPath);

    // Check if the file exists
    if (fs.existsSync(destinationPath)) {
        console.log('File exists:', destinationPath);
    } else {
        console.error('File does not exist:', destinationPath);
        return; // Exit if the file doesn't exist
    }

    // Create FormData and append the file
    const formData = new FormData();
    formData.append('file', fs.createReadStream(destinationPath)); // Read the file stream

    try {
        const response = await axios({
            method: 'post',
            url: 'http://3.143.231.12/process_image/',
            data: formData,
            headers: {
                ...formData.getHeaders(), // Set headers for FormData
            },
        });
        return response.data;
         // Accessing data directly from response
        // console.log('Response:', response.data);

    } catch (error) {
        console.error('Error during file upload:', error.response ? error.response.data : error.message);
    }
}

module.exports = jasonformate;
