const trip = require('../model/Order');
const multer = require('multer');
const path = require("path");
const uploadfile = require('./funcation/uploadfile');
const { createZip } = require('./funcation/expportzip'); 
const fs = require('fs');

const PDFLib = require('pdf-lib');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const archiver = require('archiver');
const officegen = require('officegen');
const XLSX = require('xlsx');
const mammoth = require('mammoth');
const puppeteer = require('puppeteer');
const unoconv = require('unoconv-promise');
const docxPdf = require('docx-pdf');


const delettenderimg = async (req, res) => {

    const { tripid, tenderimgid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { tenderimg: { _id: tenderimgid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}



const fields = [
    { name: 'tenderimg', maxCount: 1000000 },
    { name: 'deliveryproof', maxCount: 1000000 },
    { name: 'lumperfee', maxCount: 1000000 },
    { name: 'extradoc', maxCount: 1000000 },
    { name: 'tripexpenses', maxCount: 1000000 },
    // Add more fields as needed
  ];
  const destinationpath = path.join(__dirname, '../uploads');
  
  const upload = uploadfile(fields,destinationpath);




const uploadtenderimg = async (req, res) => {
 
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const tenderimgs = req.files['tenderimg']; // Array of uploaded files
            
            // Create an array of file paths or data
            const tenderimgData = tenderimgs.map(file => ({
                tenderimg: `${file.filename}` // Correctly set the file path
            }));
            // console.log(tenderimgData);
            
            // Find the trip by tripid and update the tenderimg field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { tenderimg: [] } }, // Initialize tenderimg field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the tenderimg field
await trip.updateOne(
    { _id: tripid },
    { $push: { tenderimg: { $each: tenderimgData } } }
);

        req.session.message = 'Tender Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Tender Img Upload';
        res.redirect('/deliveries');
    }
}


// proof 
const uploadproof = async (req, res) => {
 console.log('helllo');

    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const deliveryproofs = req.files['deliveryproof']; // Array of uploaded files
            
            // Create an array of file paths or data
            const deliveryproofData = deliveryproofs.map(file => ({
                deliveryproof: `${file.filename}` // Correctly set the file path
            }));
            // console.log(deliveryproofData);
            
            // Find the trip by tripid and update the deliveryproof field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { deliveryproof: [] } }, // Initialize deliveryproof field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the deliveryproof field
await trip.updateOne(
    { _id: tripid },
    { $push: { deliveryproof: { $each: deliveryproofData } } }
);

        req.session.message = 'Proof of Delivery Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Proof of Delivery Img Upload';
        res.redirect('/deliveries');
    }
}
const deletdeliveryproof = async (req, res) => {

    const { tripid, deliveryproofid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { deliveryproof: { _id: deliveryproofid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}


// lumper 

const uploadlumper = async (req, res) => {
   console.log("hello");
       try {
           upload(req, res, async function (err) {
               console.log(err);
               if (err) {
                   req.session.error = 'Error uploading files: ' + err.message;
                   return res.redirect('/deliveries');
               }
               const tripid = req.body.tripid; // Assuming tripid is sent in the request body
               const lumperfees = req.files['lumperfee']; // Array of uploaded files
               console.log(lumperfees);
               // Create an array of file paths or data
               const lumperfeeData = lumperfees.map(file => ({
                lumperfee: `${file.filename}` // Correctly set the file path
               }));
               // console.log(lumperfeeData);
               
               // Find the trip by tripid and update the lumperfee field
            // Step 1: Ensure the field exists by initializing it if necessary
   await trip.updateOne(
       { _id: tripid },
       { $setOnInsert: { lumperfee: [] } }, // Initialize lumperfee field if it does not exist
       { upsert: true }
   );
   
   // Step 2: Push new images to the lumperfee field
   await trip.updateOne(
       { _id: tripid },
       { $push: { lumperfee: { $each: lumperfeeData } } }
   );
   
           req.session.message = 'Lumper Fee Img Upload successfully';
           res.redirect('/deliveries');   });
       } catch (error) {
           req.session.error = 'Failed Lumper Fee Img Upload';
           res.redirect('/deliveries');
       }
   }
   const deletlumper = async (req, res) => {
   
       const { tripid, lumperid } = req.params;
   
       try {
           await trip.findByIdAndUpdate(
               tripid,
               { $pull: { lumperfee: { _id: lumperid } } },
               { new: true }
           );
   
   
   
           req.session.message = 'Img Delet successfully';
           res.redirect('/deliveries');
       } catch (error) {
           req.session.error = 'Failed Delet Img';
           res.redirect('/deliveries');
       }
   }


//    extra doc 


const uploadextradoc = async (req, res) => {
   
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.tripid; // Assuming tripid is sent in the request body
            const extradocs = req.files['extradoc']; // Array of uploaded files
            
            // Create an array of file paths or data
            const extradocData = extradocs.map(file => ({
             extradoc: `${file.filename}` // Correctly set the file path
            }));
            // console.log(extradocData);
            
            // Find the trip by tripid and update the extradoc field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { extradoc: [] } }, // Initialize extradoc field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the extradoc field
await trip.updateOne(
    { _id: tripid },
    { $push: { extradoc: { $each: extradocData } } }
);

        req.session.message = 'Extra Documents Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Extra Documents Img Upload';
        res.redirect('/deliveries');
    }
}
const deletextradoc = async (req, res) => {

    const { tripid, extradocid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { extradoc: { _id: extradocid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}


// tripexpense

const uploadtripexpenses = async (req, res) => {
   
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const {tripid,  expensename, expenseprice, description } = req.body;
            const tripexpensess = req.files['tripexpenses']; // Array of uploaded files
            
            // Create an array of file paths or data
            const tripexpensesData = tripexpensess.map(file => ({
             tripexpenses: `${file.filename}` ,// Correctly set the file path
             expensename:expensename,
             expenseprice:expenseprice,
             description:description,
           
            }));
            // console.log(tripexpensesData);
             
            // Find the trip by tripid and update the tripexpenses field
         // Step 1: Ensure the field exists by initializing it if necessary
await trip.updateOne(
    { _id: tripid },
    { $setOnInsert: { tripexpenses: [] } }, // Initialize tripexpenses field if it does not exist
    { upsert: true }
);

// Step 2: Push new images to the tripexpenses field
await trip.updateOne(
    { _id: tripid },
    { $push: { tripexpenses: { $each: tripexpensesData } } }
);

        req.session.message = 'Trip Expense Img Upload successfully';
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Trip Expense Img Upload';
        res.redirect('/deliveries');
    }
}
const delettripexpenses = async (req, res) => {

    const { tripid, tripexpensesid } = req.params;

    try {
        await trip.findByIdAndUpdate(
            tripid,
            { $pull: { tripexpenses: { _id: tripexpensesid } } },
            { new: true }
        );



        req.session.message = 'Img Delet successfully';
        res.redirect('/deliveries');
    } catch (error) {
        req.session.error = 'Failed Delet Img';
        res.redirect('/deliveries');
    }
}





const downloadtenderimg = async (req, res) => {
    try {
        const { id , type} = req.params;
        // Find the trailer by ID
        let exporttenderimg;
        let imgtype

    if (type === 'tender') {
        exporttenderimg = await trip.findById(id, 'tenderimg');
        imgtype = 'tenderimg';
    } else if (type === 'proof') {
        exporttenderimg = await trip.findById(id, 'deliveryproof');
        imgtype = 'deliveryproof';

    } else if (type === 'lumper') {
        exporttenderimg = await trip.findById(id, 'lumperfee');
        imgtype = 'lumperfee';

    }

        if (!exporttenderimg) {
            req.session.error = 'Trip not found';
            return res.redirect('/deliveries');
        }

        // Initialize arrays for files to be included in the ZIP
        const pdfFiles = [];
        const docFiles = [];
        const xlsFiles = [];
        const imageFiles = [];

    // Function to check if a file path ends with a specific extension
// Assuming 'uploads' is the folder where all files are stored
const basePath = path.join(__dirname, '..', 'uploads');

// Function to check if a file path ends with a specific extension or any in a list
// Function to check if a file path ends with a specific extension
function isFileType(filePath, extensions) {
    const lowerCasePath = filePath.toLowerCase();
    return extensions.some(ext => lowerCasePath.endsWith(`.${ext}`));
}


if (type === 'tender') {

    exporttenderimg.tenderimg.forEach(imgObj => {
        const imgPath = imgObj.tenderimg; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });
  
} else if (type === 'proof') {
    exporttenderimg.deliveryproof.forEach(imgObj => {
        const imgPath = imgObj.deliveryproof; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });
} else if (type === 'lumper') {
    exporttenderimg.lumperfee.forEach(imgObj => {
        const imgPath = imgObj.lumperfee; // Access the tenderimg field
        console.log('Processing image:', imgPath);
        
        if (typeof imgPath === 'string') {
            // Determine file type and push to corresponding array
            if (isFileType(imgPath, ['pdf'])) {
                pdfFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['xls', 'xlsx'])) {
                xlsFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['jpg', 'jpeg', 'png'])) {
                imageFiles.push(path.join(basePath, imgPath));
            } else if (isFileType(imgPath, ['doc', 'docx'])) {
                docFiles.push(path.join(basePath, imgPath));
            }
        }
    });

}

dynamicText='';
        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');
console.log(imageFiles);
        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles,dynamicText, outputZipPath);
            // Ensure the zip is created before proceeding
            setTimeout(resolve, 1000);
        });

   
        res.download(outputZipPath, 'deliveries.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/deliveries');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
            return res.redirect('/deliveries');

                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Truck Zip Download successful';

            }
        });

    } catch (error) {
        console.error('Failed to export deliveries:', error);
        req.session.error = 'Failed to Download Zip deliveries';
        res.redirect('/deliveries');
    }
};


const downloadinvoice = async (req, res) => {
    try {
        console.log(req.body);
        const pdfFiles = [];
        const docFiles = [];
        const xlsFiles = [];
        const imageFiles = [];
        const basePath = path.join(__dirname, '..', 'uploads');

        function isFileType(filePath, extensions) {
            const lowerCasePath = filePath.toLowerCase();
            return extensions.some(ext => lowerCasePath.endsWith(`.${ext}`));
        }

        Object.keys(req.body).forEach(key => {
            const filePath = req.body[key];
            console.log('Processing file:', filePath);

            if (typeof filePath === 'string') {
                if (isFileType(filePath, ['pdf'])) {
                    pdfFiles.push(path.join(basePath, filePath));
                } else if (isFileType(filePath, ['xls', 'xlsx'])) {
                    xlsFiles.push(path.join(basePath, filePath));
                } else if (isFileType(filePath, ['jpg', 'jpeg', 'png'])) {
                    imageFiles.push(path.join(basePath, filePath));
                } else if (isFileType(filePath, ['doc', 'docx'])) {
                    docFiles.push(path.join(basePath, filePath));
                }
            }
        });

                            const combinedPdfDoc = await PDFLib.PDFDocument.create();


                            // docx convert
                            async function convertDocxToPdf(docFilePath) {
                        const outputPdfPath = docFilePath.replace(/\.docx$/, '.pdf');
                        return new Promise((resolve, reject) => {
                            docxPdf(docFilePath, outputPdfPath, (err) => {
                                if (err) {
                                    reject(err);
                                } else {
                                    fs.promises.readFile(outputPdfPath).then(resolve).catch(reject);
                                }
                            });
                        });
                    }
                            // doc convert
                            
                    async function convertDocToPdf(docFilePath) {
                        const outputPdfPath = docFilePath.replace(/\.doc$/, '.pdf');
                        await unoconv.convert(docFilePath, 'pdf', outputPdfPath);
                        const pdfBuffer = await fs.promises.readFile(outputPdfPath);
                        return pdfBuffer;
                    }
        
        
          // Convert and add DOC/DOCX files to the PDF
          for (const docFilePath of docFiles) {
            try {
                const fileExtension = path.extname(docFilePath).toLowerCase();
                let docPdfBytes;

                if (fileExtension === '.docx') {
                    docPdfBytes = await convertDocxToPdf(docFilePath);
                } else if (fileExtension === '.doc') {
                    docPdfBytes = await convertDocToPdf(docFilePath);
                } else {
                    throw new Error(`Invalid file format for file: ${docFilePath}`);
                }

                const docPdfDoc = await PDFLib.PDFDocument.load(docPdfBytes);
                const copiedPages = await combinedPdfDoc.copyPages(docPdfDoc, docPdfDoc.getPageIndices());
                copiedPages.forEach(page => combinedPdfDoc.addPage(page));
            } catch (error) {
                console.error(`Failed to process file ${docFilePath}:`, error);
                continue; // Skip the current file and proceed with the next one
            }
        }
        
         // Convert XLS to PDF
        for (const xlsFilePath of xlsFiles) {
           
            const workbook = XLSX.readFile(xlsFilePath);
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    
            // Create a new PDF document using PDFKit
            const pdfDoc = new PDFDocument({ autoFirstPage: false }); // Prevent automatic first page
            const tempPdfPath = path.join(__dirname, '../Zip', path.basename(xlsFilePath, path.extname(xlsFilePath)) + '.pdf');
            const pdfStream = fs.createWriteStream(tempPdfPath);
            pdfDoc.pipe(pdfStream);
    
            // Add a page only if there is content
            if (sheetData.length > 0) {
                pdfDoc.addPage();
            }
    
           // Define table properties
           const tableTop = 50;
           const tableLeft = 50;
           const tableWidth = 500;
           const tableHeight = 700;
           const cellPadding = 5;
           const rowHeight = 20;
           const columnWidth = tableWidth / sheetData[0].length;

           // Draw table header
           pdfDoc.fontSize(12).font('Helvetica-Bold');
           let y = tableTop;
           sheetData[0].forEach((header, index) => {
               pdfDoc.rect(tableLeft + columnWidth * index, y, columnWidth, rowHeight).stroke();
               pdfDoc.text(header, tableLeft + columnWidth * index + cellPadding, y + cellPadding);
           });

           y += rowHeight;
           pdfDoc.fontSize(10).font('Helvetica');
           
           // Draw table rows
           sheetData.slice(1).forEach(row => {
               row.forEach((cell, index) => {
                   pdfDoc.rect(tableLeft + columnWidth * index, y, columnWidth, rowHeight).stroke();
                   pdfDoc.text(cell ? cell.toString() : '', tableLeft + columnWidth * index + cellPadding, y + cellPadding);
               });
               y += rowHeight;
           });
       
            pdfDoc.end();
    
            // Wait for the PDFKit stream to finish writing
            await new Promise(resolve => pdfStream.on('finish', resolve));
    
            // Load the generated PDF with pdf-lib
            const pdfBytes = await fs.promises.readFile(tempPdfPath);
            const xlsPdfDoc = await PDFLib.PDFDocument.load(pdfBytes);
    
            // Copy pages from xlsPdfDoc to combinedPdfDoc
            const copiedPages = await combinedPdfDoc.copyPages(xlsPdfDoc, xlsPdfDoc.getPageIndices());
            copiedPages.forEach(page => combinedPdfDoc.addPage(page));
    
            // Clean up temporary file
            await fs.promises.unlink(tempPdfPath);
        }
    


        // Add images to the PDF
        for (const imagePath of imageFiles) {
            const imgData = await fs.promises.readFile(imagePath);
            const imgDoc = new PDFDocument({ autoFirstPage: false });
            const tempOutputPath = path.join(__dirname, '../Zip', path.basename(imagePath, path.extname(imagePath)) + '.pdf');
            imgDoc.pipe(fs.createWriteStream(tempOutputPath));
            imgDoc.addPage();

            const pageWidth = imgDoc.page.width;
            const pageHeight = imgDoc.page.height;
            const margin = 72;

            const imgWidth = pageWidth - 2 * margin;
            const imgHeight = pageHeight - 2 * margin;

            imgDoc.image(imgData, margin, margin, { width: imgWidth, height: imgHeight });
            imgDoc.end();
            await new Promise(resolve => imgDoc.on('end', resolve));

            const imgPdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(tempOutputPath));
            const [copiedPage] = await combinedPdfDoc.copyPages(imgPdfDoc, [0]);
            combinedPdfDoc.addPage(copiedPage);

            await fs.promises.unlink(tempOutputPath);
        }



        // Add existing PDFs to the combined PDF
        for (const pdfFilePath of pdfFiles) {
            const pdfDoc = await PDFLib.PDFDocument.load(await fs.promises.readFile(pdfFilePath));
            const copiedPages = await combinedPdfDoc.copyPages(pdfDoc, pdfDoc.getPageIndices());
            copiedPages.forEach(page => combinedPdfDoc.addPage(page));
        }


        const outputPdfPath = path.join(__dirname, '../Zip', 'combined.pdf');
        const pdfBytes = await combinedPdfDoc.save();
        await fs.promises.writeFile(outputPdfPath, pdfBytes);

        res.download(outputPdfPath, 'invoice.pdf', async (err) => {
            if (err) {
                console.error('Error sending PDF file:', err);
                req.session.error = 'Error downloading PDF file';
                return res.redirect('/deliveries');
            } else {
                try {
                    await fs.promises.unlink(outputPdfPath);
                    console.log(`Deleted PDF file: ${outputPdfPath}`);
                    req.session.message = 'Invoice Download successful';
                    return res.redirect('/deliveries');
                } catch (unlinkErr) {
                    console.error('Error deleting PDF file:', unlinkErr);
                }
            }
        });

    } catch (error) {
        console.error('Failed to export deliveries:', error);
        req.session.error = 'Failed to Download PDF deliveries';
        res.redirect('/deliveries');
    }
};
module.exports = {
    delettenderimg,
    uploadtenderimg,
    uploadproof,deletdeliveryproof,
    deletextradoc,uploadextradoc,deletlumper,uploadlumper,delettripexpenses,uploadtripexpenses,downloadtenderimg,downloadinvoice
};