const JSZip = require('jszip');
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

function createZip(pdfFiles='', docFiles='', xlsFiles='', imageFiles='', dynamicText='', outputZipPath) {
    const zip = new JSZip();
    if (!Array.isArray(pdfFiles)) pdfFiles = [];
    if (!Array.isArray(docFiles)) docFiles = [];
    if (!Array.isArray(xlsFiles)) xlsFiles = [];
    if (!Array.isArray(imageFiles)) imageFiles = [];
    try {
        // Add PDFs to zip
        if (pdfFiles != "") {
        const pdf = zip.folder('pdf');
        pdfFiles.forEach((pdfFile) => {
            const pdfData = fs.readFileSync(pdfFile);
            const pdfFileName = path.basename(pdfFile);
            zip.file(`pdf/${pdfFileName}`, pdfData); // Place PDFs in 'pdf' folder
        });
    }
        // Add DOCs to zip
        if (docFiles != "") {
        const DOCs = zip.folder('docs');

        docFiles.forEach((docFile) => {
            const docData = fs.readFileSync(docFile); 
            const docFileName = path.basename(docFile);
            zip.file(`docs/${docFileName}`, docData); // Place DOCs in 'docs' folder
        });
    }
        // Add XLSs to zip
        if (xlsFiles != "") {

        const xls = zip.folder('xls');

        xlsFiles.forEach((xlsFile) => {
            const xlsData = fs.readFileSync(xlsFile);
            const xlsFileName = path.basename(xlsFile);
            zip.file(`xls/${xlsFileName}`, xlsData); // Place XLSs in 'xls' folder
        });
    }
        // Create and add dynamic PDF
        const dynamicPdfPath = 'details.pdf';
        const doc = new PDFDocument();
        const dynamicPdfStream = fs.createWriteStream(dynamicPdfPath);
        
        doc.pipe(dynamicPdfStream);
        doc.text(dynamicText);
        doc.end();

        dynamicPdfStream.on('finish', () => {
            const dynamicPdfData = fs.readFileSync(dynamicPdfPath);
            zip.file('detailspdf.pdf', dynamicPdfData); // Add dynamic PDF directly to the root of the ZIP

            // Add images to a folder inside the zip
        if (imageFiles != "") {
            
            const img = zip.folder('images');
            imageFiles.forEach((imageFile) => {
                const imageData = fs.readFileSync(imageFile);
                const imageFileName = path.basename(imageFile);
                img.file(imageFileName, imageData); // Place images in 'images' folder
            });
        }
            // Generate the zip file
            zip.generateNodeStream({ type: 'nodebuffer', streamFiles: true })
                .pipe(fs.createWriteStream(outputZipPath))
                .on('finish', function () {
                    console.log(`${outputZipPath} written.`);
                });
        });

    } catch (err) {
        console.error(err);
    }
}

module.exports = {
    createZip
};
