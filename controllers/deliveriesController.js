const trip = require('../model/Order');
const multer = require('multer');
const path = require("path");
const uploadfile = require('./funcation/uploadfile');
const { createZip } = require('./funcation/expportzip');
const fs = require('fs');

const { generateCombinedPdf } = require('./funcation/invoicepdf');



const fields = [
    { name: 'tenderimg', maxCount: 1000000 },
    { name: 'deliveryproof', maxCount: 1000000 },
    { name: 'lumperfee', maxCount: 1000000 },
    { name: 'extradoc', maxCount: 1000000 },
    { name: 'tripexpenses', maxCount: 1000000 },
    // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');

const upload = uploadfile(fields, destinationpath);




const uploadtenderimg = async (req, res) => {

    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/deliveries');
            }
            const tripid = req.body.maintripid; // Assuming tripid is sent in the request body
            const tenderimgs = req.files['tenderimg']; // Array of uploaded files

            // Create an array of file paths or data
            const tenderimgData = tenderimgs.map(file => ({
                tenderimg: `${file.filename}` // Correctly set the file path
            }));
            console.log(tenderimgData);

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
            res.redirect('/deliveries');
        });
    } catch (error) {
        req.session.error = 'Failed Tender Img Upload';
        res.redirect('/deliveries');
    }
}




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
            const tripid = req.body.maintripid; // Assuming tripid is sent in the request body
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
            res.redirect('/deliveries');
        });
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
            const tripid = req.body.maintripid; // Assuming tripid is sent in the request body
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
            res.redirect('/deliveries');
        });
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
            const tripid = req.body.maintripid; // Assuming tripid is sent in the request body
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
            res.redirect('/deliveries');
        });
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
            const { maintripid, expensename, expenseprice, description } = req.body;
            const tripexpensess = req.files['tripexpenses']; // Array of uploaded files

            // Create an array of file paths or data
            const tripexpensesData = tripexpensess.map(file => ({
                tripexpenses: `${file.filename}`,// Correctly set the file path
                expensename: expensename,
                expenseprice: expenseprice,
                description: description,

            }));
            // console.log(tripexpensesData);

            // Find the trip by tripid and update the tripexpenses field
            // Step 1: Ensure the field exists by initializing it if necessary
            await trip.updateOne(
                { _id: maintripid },
                { $setOnInsert: { tripexpenses: [] } }, // Initialize tripexpenses field if it does not exist
                { upsert: true }
            );

            // Step 2: Push new images to the tripexpenses field
            await trip.updateOne(
                { _id: maintripid },
                { $push: { tripexpenses: { $each: tripexpensesData } } }
            );

            req.session.message = 'Trip Expense Img Upload successfully';
            res.redirect('/deliveries');
        });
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
        const { id, type, tripid } = req.params;
        // Find the trailer by ID
        const tripids = tripid;
        let exporttenderimg;
        let imgtype;
        let docname

        if (type === 'tender') {
            exporttenderimg = await trip.findById(id, 'tenderimg');
            console.log('exporttenderimg', exporttenderimg)
            imgtype = 'tenderimg';
            docname = `tenderimg-${tripid}.pdf`;

        } else if (type === 'proof') {
            exporttenderimg = await trip.findById(id, 'deliveryproof');
            imgtype = 'deliveryproof';
            docname = `deliveryproof-${tripid}.pdf`;


        } else if (type === 'lumper') {
            exporttenderimg = await trip.findById(id, 'lumperfee');
            imgtype = 'lumperfee';
            docname = `lumperfee-${tripid}.pdf`;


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

        const zipDir = path.join(__dirname, '../Zip');
        if (!fs.existsSync(zipDir)) {
            fs.mkdirSync(zipDir, { recursive: true });
        }
        const combinedPdfDoc = await generateCombinedPdf({ pdfFiles, docFiles, xlsFiles, imageFiles });
        const outputPdfPath = path.join(zipDir, 'combined.pdf');

        const pdfBytes = await combinedPdfDoc.save();
        console.log('pdfBytes', pdfBytes)
        await fs.promises.writeFile(outputPdfPath, pdfBytes);
        res.download(outputPdfPath, docname, async (err) => {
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
        req.session.error = 'Failed to Download Zip deliveries';
        res.redirect('/deliveries');
    }
};


const downloadinvoice = async (req, res) => {
    try {
        console.log(req.body);
        const tripid = req.body.maintripid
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
        // Ensure the Zip directory exists
        const zipDir = path.join(__dirname, '../Zip');
        if (!fs.existsSync(zipDir)) {
            fs.mkdirSync(zipDir, { recursive: true });
        }
        const combinedPdfDoc = await generateCombinedPdf({ pdfFiles, docFiles, xlsFiles, imageFiles });
        const outputPdfPath = path.join(zipDir, 'combined.pdf');

        const pdfBytes = await combinedPdfDoc.save();
        await fs.promises.writeFile(outputPdfPath, pdfBytes);
        res.download(outputPdfPath, `${tripid}.invoice.pdf`, async (err) => {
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
}
module.exports = {
    delettenderimg,
    uploadtenderimg,
    uploadproof, deletdeliveryproof,
    deletextradoc, uploadextradoc, deletlumper, uploadlumper, delettripexpenses, uploadtripexpenses, downloadtenderimg, downloadinvoice
};