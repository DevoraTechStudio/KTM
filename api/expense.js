const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const fs = require('fs');
const path = require('path');
 
const expense = async (req, res) => {
    try {
        const { token, driverid, tripid, expenseimg, expensename, expenseprice, description } = req.body;
        // return res.status(200).json({ success: false, expenseimg });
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

        // Define a function to handle file saving
        const saveBase64File = (base64Str, callback) => {
            const mimeRegex = /^data:(.*);base64,/;
            const matches = base64Str.match(mimeRegex);
            const mimeType = matches ? matches[1] : 'application/octet-stream'; // Default if no MIME type is found
            
            const mimeTypes = {
                'image/jpeg': 'jpeg',
                'image/png': 'png',
                'image/jpg': 'jpg',
                'application/pdf': 'pdf',
                'application/msword': 'doc',
                'application/vnd.ms-excel': 'xls',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx'
            };

            const extension = mimeTypes[mimeType] || 'bin'; // Default to binary if MIME type is unknown
            const base64Data = base64Str.replace(mimeRegex, '');
            const buffer = Buffer.from(base64Data, 'base64');
            const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `${tripid}_${currentDatetime}.${extension}`;
            const filepath = path.join('uploads', filename);

            fs.writeFile(filepath, buffer, (err) => {
                if (err) {
                    return callback(err);
                }
                callback(null, filename);
            });
        };

        saveBase64File(expenseimg, (err, filename) => {
            if (err) {
                return res.status(200).json({ success: false, message: 'Error saving file', error: err });
            }

            console.log(filename);
            const tripexpensesData = [{
                tripexpenses: filename,
                expensename,
                expenseprice,
                description,
            }];
            
            // Ensure the field exists by initializing it if necessary
            trip.updateOne(
                { _id: tripid },
                { $setOnInsert: { tripexpenses: [] } }, // Initialize tripexpenses field if it does not exist
                { upsert: true }
            ).then(() => {
                // Push new data to the tripexpenses field
                trip.updateOne(
                    { _id: tripid },
                    { $push: { tripexpenses: { $each: tripexpensesData } } }
                ).then(updatedTrip => {
                    if (!updatedTrip) {
                        return res.status(200).json({ success: false, message: 'Proof not submitted' });
                    }

                    return res.status(200).json({
                        success: true,
                        message: 'Successfully Submitted Proof',
                        updatedTrip
                    });
                }).catch(error => {
                    console.error(error);
                    res.status(500).json({ success: false, message: 'Error updating trip', error });
                });
            }).catch(error => {
                console.error(error);
                res.status(500).json({ success: false, message: 'Error initializing trip expenses', error });
            });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Error submitting proof', error });
    }
};

module.exports = { expense };