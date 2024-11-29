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
    return {
        files,
    }
}

module.exports = jasonformate;
