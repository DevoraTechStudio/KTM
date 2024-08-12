const trip = require('../model/Order');
const multer = require('multer');
const path = require("path");
const uploadfile = require('./funcation/uploadfile');

const delettenderimg = async (req, res) => {

    try {
        const { id } = req.params; 
        const updatedTrip = await trip.findByIdAndUpdate(
            id,
            { $unset: { tenderimg: "" } }, // Unset the field
            { new: true } // Return the updated document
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
                tenderimg: `uploads/${file.filename}` // Correctly set the file path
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
        res.redirect('/deliveries');   });
    } catch (error) {
        req.session.error = 'Failed Tender Img Upload';
        res.redirect('/deliveries');
    }
}
module.exports = {
    delettenderimg,
    uploadtenderimg
};