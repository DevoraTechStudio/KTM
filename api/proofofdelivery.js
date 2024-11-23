
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const PDFDocument = require('pdfkit');
const path = require("path");
const base64Img = require('base64-img');
const Notification = require('../model/Notifications');
const fs = require('fs');
const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};




const proofofdelivery = async (req, res) => {
    try {
        const { token, driverid, deliveryaddressid, tripid, traileropenphoto, billandingphoto, lumperfeephoto, appointmenttime, chekindate, checkintime, checkoutdate, checkouttime, traileropenphotodes, billandingdes, lumperfeedes,contactemail,conatctphone,contactname } = req.body;

        // Verify the token
        const driver = await Driver.findOne({ _id: driverid });
        if (!driver) {
            return res.status(200).json({ success: false, message: 'Driver not found' });
        }
        if (token !== driver.verifytoken) {
            return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
        }


        const existingTrip = await trip.findOne({ _id: tripid });
        if (!existingTrip) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

// console.log('existingTrip',existingTrip);

        // Save images
        const uniquetripid = existingTrip.uniquetripid;
        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-');
        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;

        const isValidImage = (imgData) => mimeRegex.test(imgData);
        const images = [traileropenphoto, billandingphoto, lumperfeephoto];
        const savedFilenames = [];

        const saveImage = (imgData, index) => {
            return new Promise((resolve, reject) => {
                if (!isValidImage(imgData)) {
                    return reject(new Error('Invalid image format. Only JPEG, JPG, and PNG images are valid.'));
                }
                const filename = `${uniquetripid}_${currentDatetime}_img${index + 1}`;
                base64Img.img(imgData, 'uploads', filename, (err, filepath) => {
                    if (err) {
                        reject(err);
                    } else {
                        const extractedFilename = filepath.split(/[/\\]/).pop();
                        savedFilenames[index] = extractedFilename;
                        resolve();
                    }
                });
            });
        };

        const saveImagePromises = images.map((imgData, index) => saveImage(imgData, index));
        await Promise.all(saveImagePromises);


        
        const updatedFields = {
            traileropenphotodes,
            traileropenphoto: savedFilenames[0] || traileropenphoto,
            billandingdes,
            billandingphoto: savedFilenames[1] || billandingphoto,
            lumperfeedes,
            lumperfeephoto: savedFilenames[2] || lumperfeephoto,
            appointmenttime,
            chekindate,
            checkintime,
            checkoutdate,
            checkouttime,
            contactname: req.body.contactname,
            conatctphone: req.body.conatctphone,
            contactemail: req.body.contactemail,
            status:1
        };

        const trips = await trip.findOne({
            _id: tripid,
            drivername: driverid,
            'stops._id': deliveryaddressid
        });

        // Check if the trip was found
 
        const stop = trips.stops.find(stop => stop._id.toString() === deliveryaddressid);

      



        if (!trips) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

        const currentStop = trips.stops.find(stop => stop._id.toString() === deliveryaddressid);
        const updatedStop = {
            ...currentStop.toObject(),
            ...updatedFields
        };

        const updatedTrip = await trip.findOneAndUpdate(
            { _id: tripid, drivername: driverid, 'stops._id': deliveryaddressid }, // Match by trip ID, driver ID, and stop ID
            { $set: { 'stops.$': updatedStop } }, // Update the specific stop
            { new: true } // Return the updated document
          )
          .populate('drivername') // Populate clientname
          .populate('manager') // Populate manager
          .exec(); // Execute the query
          

        if (!updatedTrip) {
            return res.status(200).json({ success: false, message: 'Proof not submitted' });
        }
        if (updatedTrip) {
            // Filter stops to only include those with stoptype 'delivery'
            const deliveryStops = updatedTrip.stops.filter(stop => stop.stoptype == 'delivery');
          
            // Check if all 'delivery' stops have status 1
            const allDeliveryStopsCompleted = deliveryStops.every(stop => stop.status == 1);
          
            if (allDeliveryStopsCompleted) {
              await trip.findOneAndUpdate(
                { _id: updatedTrip._id }, // Match the trip by its ID
                { $set: { tripstatus: 2 } }, // Update tripstatus to 2
                { new: true } // Return the updated document
              );
            }

            if(allDeliveryStopsCompleted){
                const notificationMessage = `Trip ${updatedTrip.uniquetripid} Complete`
    
                const Notifications = new Notification({
             fromid : updatedTrip.drivername._id, 
             fromidname :updatedTrip.drivername.firstname, 
             toid :  updatedTrip.manager._id,
             message :notificationMessage,
             type : 'tripcomplet',
              fromidimg :updatedTrip.drivername.driverimg,
              read: 'false'
                });
                  await Notifications.save();
              }
              
          }


        const lumperfeeData = {
            lumperfee: savedFilenames[2] || req.body.lumperfeephoto
        };

        await trip.updateOne(
            { _id: tripid },
            { $setOnInsert: { lumperfee: [] } },
            { upsert: true }
        );

        await trip.updateOne(
            { _id: tripid },
            { $push: { lumperfee: lumperfeeData } }
        );

   
        
    // Ensure the uploads folder exists
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir);
    }

    // Generate PDF for proof of delivery
    const doc = new PDFDocument();
    const pdfFilename = `proofofdelivery-${currentDatetime}-${uniquetripid}.pdf`;
    const pdfPath = path.join(uploadsDir, pdfFilename);
    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);

    // const addImageToPDF = (description, imagePath) => {
    //     doc.fontSize(12).text(description);
    //     doc.moveDown(0.5); // Add a little space before the image
    
    //     if (fs.existsSync(imagePath)) {
    //         doc.addPage();

    //         // Get the dimensions of the new page
    //         const pageWidth = doc.page.width;
    //         const pageHeight = doc.page.height;
        
    //         // Draw the image to fill the full width and height of the page
    //         doc.image(imagePath, 0, 0, {
    //             width: pageWidth,
    //             height: pageHeight
    //         });
        

    //         doc.moveDown(8); // Add space after the image
    //     } else {
    //         doc.text('Image not found', { color: 'red' });
    //         doc.moveDown();
    //     }
    // };

// Function to add an image that fills the page and adds text to the right
function addImageWithText(doc, title, imagePath) {
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    if (fs.existsSync(imagePath)) {
        // Draw the image to fill the page width and height
        doc.image(imagePath, 0, 0, {
            width: pageWidth,
            height: pageHeight,
        });

        // Optionally add a title or label on top of the image
        doc.fillColor('black').fontSize(12).text(title, 10, 10);
        doc.fillColor('black'); // Reset to black text
    } else {
        doc.fillColor('red').text('Image not found', 50, 50);
        doc.fillColor('black'); // Reset to black text
    }
}

// Define paths to images
const trailerOpenPhotoPath = path.join(uploadsDir, savedFilenames[0]);
const billLandingPhotoPath = path.join(uploadsDir, savedFilenames[1]);
const lumperFeePhotoPath = path.join(uploadsDir, savedFilenames[2]);



    // Add content to the PDF
    doc.fontSize(20).text('Proof of Delivery', { align: 'center' });
    doc.moveDown();;
    doc.text(`Delivery Address : ${stop.stopadress}`);
    
    doc.text(`Appointment Time: ${appointmenttime}`);
    doc.text(`Contact Name: ${contactname}`);
    doc.text(`Contact Phone: ${conatctphone}`);
    doc.text(`Contact Email: ${contactemail}`);
    doc.text(`Check-in Date: ${chekindate}`);
    doc.text(`Check-in Time: ${checkintime}`);
    doc.text(`Check-out Date: ${checkoutdate}`);
    doc.text(`Check-out Time: ${checkouttime}`);
    doc.addPage();
    doc.text(`Trailer Open Description: ${traileropenphotodes}`, { align: 'left', continued: false });
    addImageWithText(doc, 'Trailer Open Photo', trailerOpenPhotoPath);
    
    doc.addPage();
    doc.text(`Bill of Lading Description: ${billandingdes}`, { align: 'left', continued: false });
    addImageWithText(doc, 'Bill of Lading Photo', billLandingPhotoPath);
    
    doc.addPage();
    doc.text(`Lumper Fee Description: ${lumperfeedes}`, { align: 'left', continued: false });
    addImageWithText(doc, 'Lumper Fee Photo', lumperFeePhotoPath);
    


 

    
    


    // Finalize PDF file
    doc.end();
 // Wait for the PDF to be fully written to disk
    writeStream.on('finish', async () => {
        // Update the trip document with the PDF filename
        const proofdataData = {
            deliveryproof: pdfFilename
        };

        await trip.updateOne(
            { _id: tripid },
            { $setOnInsert: { deliveryproof: [] } },
            { upsert: true }
        );

        await trip.updateOne(
            { _id: tripid },
            { $push: { deliveryproof: proofdataData } }
        );

    
    });


            // Respond with success
            return res.status(200).json({
                success: true,
                message: 'Successfully Submitted Proof ',
                updatedTrip
            });

    } catch (updateError) {
        console.error(updateError);
        res.status(200).json({ success: false, message: 'Error submitting proof', error: updateError });
    }
};



module.exports = { 
    proofofdelivery,
};
