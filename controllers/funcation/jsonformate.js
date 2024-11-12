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
        url: 'http://3.143.231.12/tql_information_sheet/', // URL for tql
        file: 'files' // Use 'files' as the field name for uploads
    },
    ruan: {
        url: 'http://3.143.231.12/process_image/',  // URL for ruan
        file: 'file'  // Only one file needed, so use 'file' as the field name
    },
    trans99: {
        url: 'http://3.143.231.12/trans99/',  // URL for trans99
        file: 'files'  // Use 'files' as the field name for uploads
    }
};
// async function jasonformate(file,clientname) {
//     const destinationPath = path.join(__dirname, '../../uploads', file.filename); // Use the file parameter
//     console.log(destinationPath);

//     // Check if the file exists
//     if (fs.existsSync(destinationPath)) {
//         console.log('File exists:', destinationPath);
//     } else {
//         console.error('File does not exist:', destinationPath); 
//         return; // Exit if the file doesn't exist
//     }

//     // Create FormData and append the file
//     const clientConfig = clientUrls[clientname];
//     const formData = new FormData();
//     formData.append(clientConfig.file, fs.createReadStream(destinationPath)); // Read the file stream
//     const clientUrl = clientConfig.url; // Get the URL for the client
//     if (!clientUrl) {
//         console.error('No URL found for client:', clientname);
//         return;
//     }
//     try {
//         const response = await axios({
//             method: 'post',
//             url: clientUrl,
//             data: formData,
//             headers: {
//                 ...formData.getHeaders(), // Set headers for FormData
//             },
//         });

//         console.log('Response:', response.data); // Log response data
//         return response.data;
//          // Accessing data directly from response
//         // console.log('Response:', response.data);

//     } catch (error) {
//         console.error('Error during file upload:', error.response ? error.response.data : error.message);
//     }
// }

async function jasonformate(files, clientname) {
    // Create a FormData instance for the entire file set
    const formData = new FormData();

    // Loop through all the uploaded files
    for (let file of files) {
        const destinationPath = path.join(__dirname, '../../uploads', file.filename);
        console.log('Processing File:', destinationPath);

        // Check if the file exists
        if (!fs.existsSync(destinationPath)) {
            console.error('File does not exist:', destinationPath);
            continue; // Skip this file if it doesn't exist
        }

        // Get the client-specific configuration (URL and field name for the upload)
        const clientConfig = clientUrls[clientname];
        if (!clientConfig) {
            console.error('No configuration found for client:', clientname);
            return;
        }

        // Append the file to FormData
        formData.append(clientConfig.file, fs.createReadStream(destinationPath));
    }

    const clientUrl = clientUrls[clientname]?.url; // Get the URL for the client
    if (!clientUrl) {
        console.error('No URL found for client:', clientname);
        return;
    }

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
