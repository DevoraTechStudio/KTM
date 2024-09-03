const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const base64Img = require('base64-img');



const expense = async (req, res) => {
    try {
        const { token, driverid, tripid, expenseimg, expensename, expenseprice, description } = req.body;

        // Verify the token
        const driver = await Driver.findOne({ _id: driverid });
        if (!driver) {
            return res.status(200).json({ success: false, message: 'Driver not found' });
        }
        if (token !== driver.verifytoken) {
            return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
        }

        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
        const filename = `${tripid}_${currentDatetime}`;

        // Extract only the current time
        const currentTime = new Date().toLocaleTimeString('en-GB', { hour12: false }); // 'en-GB' for 24-hour format

        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;
        const matches = expenseimg.match(mimeRegex);

        if (!matches) {
            return res.status(200).json({ success: false, message: 'Invalid image format. Upload only JPEG, PNG, JPG' });
        }

        base64Img.img(expenseimg, 'uploads', filename, async (err, filepath) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Error saving image', error: err });
            }
            const extractedFilename = filepath.split(/[/\\]/).pop();

            const tripexpensesData = [{
                tripexpenses: extractedFilename, // Correctly set the file path
                expensename,
                expenseprice,
                description,
            }];
            
            // Step 1: Ensure the field exists by initializing it if necessary
            await trip.updateOne( 
                { _id: tripid },
                { $setOnInsert: { tripexpenses: [] } }, // Initialize tripexpenses field if it does not exist
                { upsert: true }
            );

            // Step 2: Push new images to the tripexpenses field
            const updatedTrip = await trip.updateOne(
                { _id: tripid },
                { $push: { tripexpenses: { $each: tripexpensesData } } }
            );

            if (!updatedTrip) {
                return res.status(200).json({ success: false, message: 'Proof not submitted' });
            }

            return res.status(200).json({
                success: true,
                message: 'Successfully Submitted Proof',
                updatedTrip
            });
        });
    } catch (error) {
        console.error(error);
        res.status(200).json({ success: false, message: 'Error submitting proof', error });
    }
};

module.exports = { expense };
    