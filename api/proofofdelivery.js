const trip = require('../model/Order');
const Driver = require('../model/Driver');
const User = require('../model/User');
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
        const { token, driverid, deliveryaddressid, tripid, traileropenphoto,tripstarttemperature,type, billandingphoto, lumperfeephoto,  chekindate, checkintime, checkoutdate, checkouttime, traileropenphotodes, billandingdes, lumperfeedes } = req.body;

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

    // Save images
const uniquetripid = existingTrip.uniquetripid;
const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-');
const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;

// Validate image format only if an image is provided
const isValidImage = (imgData) => imgData && mimeRegex.test(imgData);

// Check if file is a PDF or invalid format
const isInvalidFile = (fileData) => fileData && !mimeRegex.test(fileData);

// Array holding multiple images for each category
const images = {
    traileropenphoto: [],  // Multiple images for traileropenphoto
    billandingphoto: [],                      // Multiple images for billandingphoto
    lumperfeephoto: []       // Multiple images for lumperfeephoto
};

// Store the images from req.body in the images array
if (traileropenphoto && Array.isArray(traileropenphoto)) {
  images.traileropenphoto = traileropenphoto;  // Assuming traileropenphoto is an array
} else if (traileropenphoto) {
  images.traileropenphoto = [traileropenphoto];  // If it's a single image, convert it to an array
}

if (billandingphoto && Array.isArray(billandingphoto)) {
  images.billandingphoto = billandingphoto;  // Assuming billandingphoto is an array
} else if (billandingphoto) {
  images.billandingphoto = [billandingphoto];  // If it's a single image, convert it to an array
}

if (lumperfeephoto && Array.isArray(lumperfeephoto)) {
  images.lumperfeephoto = lumperfeephoto;  // Assuming lumperfeephoto is an array
} else if (lumperfeephoto) {
  images.lumperfeephoto = [lumperfeephoto];  // If it's a single image, convert it to an array
}

// console.log("billandingphoto",billandingphoto);

const savedFilenames = {
  traileropenphoto: [],
  billandingphoto: [],
  lumperfeephoto: []
};

// Save image function
const saveImage = (imgData, index, category) => {
  return new Promise((resolve, reject) => {
    if (!imgData) {
      // If no image data, save null for this index in the category
      savedFilenames[category][index] = null;
      return resolve();
    }
    const saveDirectory = path.join(__dirname, '../uploads');

    const mimeRegex = /^data:image\/(jpeg|jpg|png);base64,/;
    if (!mimeRegex.test(imgData)) {
      return res.status(200).json({
        success: false,
        message: 'Invalid image format. Only JPEG, JPG, and PNG are allowed. ',
     
    });
    }

    // Generate the filename
    const filename = `${uniquetripid}_${currentDatetime}_${category}_img${index + 1}.jpg`;
    const base64Data = imgData.replace(mimeRegex, ""); // Remove base64 prefix
    const filepath = path.join(saveDirectory, `${filename}`);

    // Save the image file
    require("fs").writeFile(filepath, base64Data, "base64", (err) => {
      if (err) {
        return reject(err);
      }

      // Save the filename in the corresponding category array
      savedFilenames[category][index] = filename;
      resolve();
    });
  });
};

// Process and save images for each category
const saveImagePromises = Object.keys(images).map((category) => {
  const imageArray = images[category];

  // Save all images in this category
  return Promise.all(
    imageArray.map((imgData, index) => saveImage(imgData, index, category))
  );
});

  await Promise.all(saveImagePromises);

  // After all promises resolve, log the saved filenames
  console.log("Saved filenames:", savedFilenames);


        // If some images were not uploaded, use existing ones or set to null
        const updatedFields = {
          traileropenphoto: savedFilenames.traileropenphoto.length > 0 
            ? savedFilenames.traileropenphoto 
            : traileropenphoto, // Use new filenames or fallback to existing
          billandingphoto: savedFilenames.billandingphoto.length > 0 
            ? savedFilenames.billandingphoto 
            : billandingphoto,
          lumperfeephoto: savedFilenames.lumperfeephoto.length > 0 
            ? savedFilenames.lumperfeephoto 
            : lumperfeephoto,
          traileropenphotodes,  // Assume these are passed from the request body or elsewhere
          billandingdes,
          lumperfeedes,
          chekindate,
          checkintime,
          checkoutdate,
          checkouttime,
          tripstarttemperature,
          type,
          status: 1 // Assuming status is always 1 when submitting proof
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
            // // Filter stops to only include those with stoptype 'delivery'
            // const deliveryStops = updatedTrip.stops.filter(stop => stop.stoptype == 'delivery');
          
            // // Check if all 'delivery' stops have status 1
            // const allDeliveryStopsCompleted = deliveryStops.every(stop => stop.status == 1);
          
            // if (allDeliveryStopsCompleted) {
            //   await trip.findOneAndUpdate(
            //     { _id: updatedTrip._id }, // Match the trip by its ID
            //     { $set: { tripstatus: 2 } }, // Update tripstatus to 2
            //     { new: true } // Return the updated document
            //   );
            // }


            const allStopsCompleted = updatedTrip.stops.every(stop => stop.status == 1);

if (allStopsCompleted) {
  await trip.findOneAndUpdate(
    { _id: updatedTrip._id }, // Match the trip by its ID
    { $set: { tripstatus: 2 } }, // Update tripstatus to 2
    { new: true } // Return the updated document
  );
}

            if(allStopsCompleted){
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

          if (savedFilenames.lumperfeephoto.length > 0 ) {
          const lumperfeephotos = {
            lumperfee: savedFilenames.lumperfeephoto.length > 0 
            ? savedFilenames.lumperfeephoto 
            : lumperfeephoto, // Ensure it matches the schema
        };
       
          const lumperfeeArray = lumperfeephotos.lumperfee;
        
          // Map the array of strings to an array of objects
          const lumperfeeData = lumperfeeArray.map(photo => ({ lumperfee: photo }));
        
          // Ensure `lumperfee` exists in the document (initialize as an empty array if it doesn't exist)
          await trip.updateOne(
            { _id: tripid },
            { $setOnInsert: { lumperfee: [] } }, // Initialize as an empty array if it doesn't exist
            { upsert: true }
          );
        
          // Push the mapped objects into the `lumperfee` field
          await trip.updateOne(
            { _id: tripid },
            { $push: { lumperfee: { $each: lumperfeeData } } } // Use $each to insert multiple objects
          );
        }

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



// Function to add an image that fills the page and adds text to the right
function addImageWithText(title, imagePath) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const marginTop = 20; // Space below text before the image

  if (fs.existsSync(imagePath)) {
      // Add the image after some margin below the text
      const imageY = doc.y + marginTop; // Current vertical position of the text
      doc.image(imagePath, 50, imageY, {
          width: pageWidth - 100, // Fit within the page width, leaving margin
          height: pageHeight / 2, // Make the height half the page height
      });
  } else {
      // If the image doesn't exist, skip it without error
      doc.text(`Image for ${title} not found`, { color: 'red' });
  }
}
const imagePaths = [
  savedFilenames.traileropenphoto.length > 0 ? savedFilenames.traileropenphoto : traileropenphoto,
  savedFilenames.billandingphoto.length > 0 ? savedFilenames.billandingphoto : billandingphoto,
  savedFilenames.lumperfeephoto.length > 0 ? savedFilenames.lumperfeephoto : lumperfeephoto,
]
 console.log(imagePaths);
// Add content to the PDF
doc.fontSize(20).text('Proof of Delivery', { align: 'center' });
doc.moveDown();
doc.text(`Delivery Address : ${stop.stopadress}`);
doc.text(`Check-in Date: ${chekindate}`);
doc.text(`Check-in Time: ${checkintime}`);
doc.text(`Check-out Date: ${checkoutdate}`);
doc.text(`Check-out Time: ${checkouttime}`);
doc.text(`Type: ${type}`);
doc.text(`Trip Temperature: ${tripstarttemperature}`);
doc.addPage(); // Start new page

// Add images and descriptions for each
// Iterate over imagePaths array
for (let i = 0; i < imagePaths.length; i++) {
  // Skip undefined values
  if (!imagePaths[i]) {
    continue;
  }

  // For each image array, add each image and its title
  const description = [
    'Trailer Open Photo',
    'Bill of Lading Photo',
    'Lumper Fee Photo'
  ][i];

  // Handle multiple images in a single array
  const imageArray = imagePaths[i];
  for (let j = 0; j < imageArray.length; j++) {
    const imagePath = imageArray[j];
    const saveDirectory = path.join(__dirname, '../uploads');
 
    // Define the full path to the image (assuming images are stored in the 'uploads' directory)
    const fullImagePath = path.join(saveDirectory, imagePath);
    
    // Title text with image index
    doc.text(`${description} ${j + 1}`, 50, 50); 

    // Add image with description
    addImageWithText(description, fullImagePath);

    // Add a new page after each image, except for the last image in the array
    if (j < imageArray.length - 1) {
      doc.addPage(); // Start new page for next image/description
    }
  }

  // Add a new page for the next main entry (if more images exist)
  if (i < imagePaths.length - 1) {
    doc.addPage();
  }
}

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


const cancelstop = async (req, res) => {
    try {
        const { token, driverid, deliveryaddressid, tripid, canclereason } = req.body;

        // Verify if the driver exists
        const driver = await Driver.findOne({ _id: driverid });
        if (!driver) {
            return res.status(200).json({ success: false, message: 'Driver not found' });
        }

        // Check if the token matches
        if (token !== driver.verifytoken) {
            return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
        }

        // Check if the trip exists
        const existingTrip = await trip.findOne({ _id: tripid, drivername: driverid });
        if (!existingTrip) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

        // Find the specific stop within the trip
        const currentStop = existingTrip.stops.find(
            (stop) => stop._id.toString() === deliveryaddressid
        );

        if (!currentStop) {
            return res.status(200).json({ success: false, message: 'Stop not found in the trip' });
        }

        // Update the stop fields
        currentStop.canclereason = canclereason;
        currentStop.cancle = 1;
        currentStop.status = 1;

        // Save the updated trip
        const updatedTrip = await trip
            .findOneAndUpdate(
                { _id: tripid, drivername: driverid, 'stops._id': deliveryaddressid },
                { $set: { 'stops.$': currentStop } }, // Update the specific stop
                { new: true } // Return the updated document
            )
            .populate('drivername') // Populate driver details
            .populate('manager'); // Populate manager details

        // If the trip update failed
        if (!updatedTrip) {
            return res.status(200).json({ success: false, message: 'Failed to cancel the stop' });
        }

        // Respond with success
        return res.status(200).json({
            success: true,
            message: 'Stop successfully canceled',
            updatedTrip,
        });
    } catch (error) {
        console.error(error);
        return res.status(200).json({ success: false, message: 'Internal server error', error });
    }
};

module.exports = { 
    proofofdelivery,
    cancelstop
};
