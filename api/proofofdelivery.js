
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const base64Img = require('base64-img');
const { createCanvas, loadImage } = require('canvas');
const path = require("path");
const fs = require('fs');
const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};

// Function to draw text on canvas
const drawWrappedText = (ctx, text, x, y, maxWidth, fontSize = '20px', fontFamily = 'Arial', backgroundColor = 'white', textColor = 'black') => {
    // Set the font style
    ctx.font = `${fontSize} ${fontFamily}`;
    
    // Split the text into lines that fit within maxWidth
    const words = text.split(' ');
    let line = '';
    const lineHeight = parseInt(fontSize) + 10; // Line height including padding
    const lines = [];

    for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
            lines.push(line);
            line = words[i] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line);

    // Draw the background rectangles and text lines
    const textWidth = Math.max(...lines.map(line => ctx.measureText(line).width));
    ctx.fillStyle = backgroundColor;
    lines.forEach((line, index) => {
        ctx.fillRect(x - 10, y + index * lineHeight - parseInt(fontSize) - 10, textWidth + 20, lineHeight);
    });
    
    ctx.fillStyle = textColor;
    lines.forEach((line, index) => {
        ctx.fillText(line, x, y + index * lineHeight);
    });
};


// check token
const proofofdelivery = async (req, res) => {
    try {
        const { token, driverid, deliveryaddressid, tripid, traileropenphoto, billandingphoto, lumperfeephoto ,appointmenttime,chekindate,checkintime,checkoutdate,checkouttime,traileropenphotodes,billandingdes,lumperfeedes} = req.body;

        // Verify the token
        const driver = await Driver.findOne({ _id: driverid });
        if (!driver) {
            return res.status(200).json({ success: false, message: 'Driver not found' });
        }
        if (token !== driver.verifytoken) {
            return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
        }

        // save imges 
        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;

        // Function to validate image data
        const isValidImage = (imgData) => mimeRegex.test(imgData);
        const images = [traileropenphoto, billandingphoto, lumperfeephoto];
        const savedFilenames = []; // Array to store saved image filenames

        const saveImage = (imgData, index) => {
            return new Promise((resolve, reject) => {
                if (!isValidImage(imgData)) {
                    return reject(new Error('Invalid image format. Only JPEG, JPG, and PNG images are valid.'));
                }
                const filename = `${tripid}_${currentDatetime}_img${index + 1}`; // Unique filename with index
                base64Img.img(imgData, 'uploads', filename, (err, filepath) => {
                    if (err) {
                        reject(err); // Reject the promise if there's an error
                    } else {
                        const extractedFilename = filepath.split(/[/\\]/).pop();
                        savedFilenames[index] = extractedFilename; // Store the saved filename
                        resolve(); // Resolve the promise once the image is saved
                    }
                });
            });
        };

        // creat  details imges 

        // Map saveImage function to each image
        const saveImagePromises = images.map((imgData, index) => saveImage(imgData, index));



                



                            // Wait for all images to be saved
                            await Promise.all(saveImagePromises);

                            // Prepare the fields to update
                            const updatedFields = {
                                traileropenphotodes: req.body.traileropenphotodes,
                                traileropenphoto: savedFilenames[0] || req.body.traileropenphoto, // Use saved filename or existing value
                                billandingdes: req.body.billandingdes,
                                billandingphoto: savedFilenames[1] || req.body.billandingphoto,
                                lumperfeedes: req.body.lumperfeedes,
                                lumperfeephoto: savedFilenames[2] || req.body.lumperfeephoto,
                                appointmenttime: req.body.appointmenttime,
                                chekindate: req.body.chekindate,
                                checkintime: req.body.checkintime,
                                checkoutdate: req.body.checkoutdate,
                                checkouttime: req.body.checkouttime,
                                contactname: req.body.contactname,
                                conatctphone: req.body.conatctphone,
                                contactemail: req.body.contactemail
                            };

                            const trips = await trip.findOne({
                                _id: tripid,
                                drivername: driverid,
                                'stops._id': deliveryaddressid
                            });


                        // Create canvas and context
                        const width = 800;
                        const height = 1000;
                        const canvas = createCanvas(width, height);
                        const ctx = canvas.getContext('2d');
                
                        // Set canvas background color
                        ctx.fillStyle = '#fff';
                        ctx.fillRect(0, 0, width, height);
                
                        // Set text properties
                        ctx.fillStyle = '#000';
                        ctx.font = '20px Arial';
                
                        // Draw text on canvas
                      
                        
                   
                     
                        
                        // Example usage
                        let yPosition = 50;
                        const verticalSpacing = 50;
                        const canvasWidth = 500; // Adjust to your canvas width
                        
                        // Draw the text on the canvas with wrapping
                        const deliveryAddress = trips.stops.find(stop => stop._id.toString() === deliveryaddressid)?.stopadress || 'N/A';
                        drawWrappedText(ctx, `Delivery Address: ${deliveryAddress}`, 50, yPosition, canvasWidth - 100);
                        yPosition += 80 + verticalSpacing; 

                        
                        drawWrappedText(ctx, `Appointment Time: ${appointmenttime}`, 50, yPosition, canvasWidth - 100);
                        yPosition += verticalSpacing;
                        
                        drawWrappedText(ctx, `Check In Date & Time: ${chekindate} ${checkintime}`, 50, yPosition, canvasWidth - 100);
                        yPosition += verticalSpacing;
                        
                        drawWrappedText(ctx, `Check Out Date & Time: ${checkoutdate} ${checkouttime}`, 50, yPosition, canvasWidth - 100);
                        yPosition += verticalSpacing;
                     
                        
                        drawWrappedText(ctx, `Trailer Open or Photo: ${traileropenphotodes}`, 50, yPosition);
                        yPosition += verticalSpacing;
                        const additionalImage = await loadImage(path.join(__dirname, '..', 'uploads', savedFilenames[0])); // Load the image
                        // Draw the image on the canvas
                        ctx.drawImage(additionalImage, 50, yPosition, 100, 100); 
                        yPosition += 100 + verticalSpacing; 

                        drawWrappedText(ctx, `Bill of Landing or Photo : ${billandingdes}`, 50, yPosition);
                        yPosition += verticalSpacing;
                        const billandingimg = await loadImage(path.join(__dirname, '..', 'uploads', savedFilenames[1])); // Load the image
                        // Draw the image on the canvas
                        ctx.drawImage(billandingimg, 50, yPosition, 100, 100); 
                        yPosition += 100 + verticalSpacing; 

                        drawWrappedText(ctx, `Lumper Fees or Photo: ${lumperfeedes}`, 50, yPosition);
                        yPosition += verticalSpacing;
                        const lumperfeeimg = await loadImage(path.join(__dirname, '..', 'uploads', savedFilenames[2])); // Load the image
                        // Draw the image on the canvas
                        ctx.drawImage(lumperfeeimg, 50, yPosition, 100, 100); 
                        yPosition += 100 + verticalSpacing; 
        
                
                
                        // Save the final proof of delivery image
                        const outputFilename = `${tripid}_${currentDatetime}_proof_of_delivery.png`;
                        const outputPath = path.join('uploads', outputFilename);
                        const buffer = canvas.toBuffer('image/png');
                        fs.writeFileSync(outputPath, buffer);

                        


        if (!trips) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

        // Stop exists, update it
        const currentStop = trips.stops.find(stop => stop._id.toString() === deliveryaddressid);
        const updatedStop = {
            ...currentStop.toObject(), // Convert to plain object to merge fields
            ...updatedFields           // Add or update fields from updatedFields
        };

        const updatedTrip = await trip.findOneAndUpdate(
            { _id: tripid, drivername: driverid, 'stops._id': deliveryaddressid },
            { $set: { 'stops.$': updatedStop } },
            { new: true } // Return the updated document
        );

        if (!updatedTrip) {
            return res.status(200).json({ success: false, message: 'Proof not submitted' });
        }



        
        // Update lumperfee arry
        const lumperfeeData = {
            lumperfee: savedFilenames[2] || req.body.lumperfeephoto // Correctly set the file path
        };

        // Ensure the lumperfee field exists by initializing it if necessary
        await trip.updateOne(
            { _id: tripid },
            { $setOnInsert: { lumperfee: [] } }, // Initialize lumperfee field if it does not exist
            { upsert: true }
        );

        // Push new images to the lumperfee field
        await trip.updateOne(
            { _id: tripid },
            { $push: { lumperfee: lumperfeeData } }
        );


         
        // Update Proof of delivery  arry
        const proofofdata = {
            deliveryproof: outputFilename // Correctly set the file path
        };

        // Ensure the lumperfee field exists by initializing it if necessary
        await trip.updateOne(
            { _id: tripid },
            { $setOnInsert: { deliveryproof: [] } }, // Initialize lumperfee field if it does not exist
            { upsert: true }
        );

        // Push new images to the lumperfee field
        await trip.updateOne(
            { _id: tripid },
            { $push: { deliveryproof: proofofdata } }
        );







        return res.status(200).json({
            success: true,
            message: 'Successfully Submitted Proof',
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
