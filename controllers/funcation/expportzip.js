const JSZip = require('jszip');
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');

function createZip(pdfFiles = [], docFiles = [], xlsFiles = [], imageFiles = [], dynamicText = [], outputZipPath) {
    const zip = new JSZip();
    console.log
    // Ensure all input parameters are arrays
    if (!Array.isArray(pdfFiles)) pdfFiles = [];
    if (!Array.isArray(docFiles)) docFiles = [];
    if (!Array.isArray(xlsFiles)) xlsFiles = [];
    if (!Array.isArray(imageFiles)) imageFiles = [];
    if (!Array.isArray(dynamicText)) dynamicText = [];
    
    try {
        // Add PDFs to zip
        if (pdfFiles.length) {
            const pdf = zip.folder('pdf');
            pdfFiles.forEach((pdfFile) => {
                const pdfData = fs.readFileSync(pdfFile);
                const pdfFileName = path.basename(pdfFile);
                pdf.file(pdfFileName, pdfData);
            });
        }

        // Add DOCs to zip
        if (docFiles.length) {
            const DOCs = zip.folder('docs');
            docFiles.forEach((docFile) => {
                const docData = fs.readFileSync(docFile);
                const docFileName = path.basename(docFile);
                DOCs.file(docFileName, docData);
            });
        }

        // Add XLSs to zip
        if (xlsFiles.length) {
            const xls = zip.folder('xls');
            xlsFiles.forEach((xlsFile) => {
                const xlsData = fs.readFileSync(xlsFile);
                const xlsFileName = path.basename(xlsFile);
                xls.file(xlsFileName, xlsData);
            });
        }

        // Create and add dynamic Excel file
        if (dynamicText.length > 0) {
         const dynamicExcelPath = 'details.xlsx';

        const workbook = xlsx.utils.book_new();
        const worksheet = xlsx.utils.json_to_sheet(dynamicText);
        // console.log(worksheet);
        xlsx.utils.book_append_sheet(workbook, worksheet, 'Details');
        xlsx.writeFile(workbook, dynamicExcelPath);

        const dynamicExcelData = fs.readFileSync(dynamicExcelPath);
        // console.log(dynamicExcelData);


        zip.file('details.xlsx', dynamicExcelData); // Add dynamic Excel directly to the root of the ZIP
        }
        // Add images to a folder inside the zip
        if (imageFiles.length) {
            const img = zip.folder('images');
            imageFiles.forEach((imageFile) => {
                const imageData = fs.readFileSync(imageFile);
                const imageFileName = path.basename(imageFile);
                img.file(imageFileName, imageData);
            });
        }

        // Generate the zip file
        zip.generateNodeStream({ type: 'nodebuffer', streamFiles: true })
            .pipe(fs.createWriteStream(outputZipPath))
            .on('finish', function () {
                console.log(`${outputZipPath} written.`);
            });
    } catch (err) {
        console.error(err);
    }
}

module.exports = {
    createZip
};
