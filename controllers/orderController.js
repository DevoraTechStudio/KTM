const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const uploadfile = require('./funcation/uploadfile'); 
const { createZip } = require('./funcation/expportzip'); 
const path = require("path");
const xlsx = require('xlsx');
const { exit } = require('process');

const fields = [
  { name: 'tenderimg', maxCount: 1000000},
  // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');

const upload = uploadfile(fields,destinationpath);
//  creat trip
const addorder = async (req, res) => {


    // console.log('Request Body:', req.body);
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/vehicles');
            }
            const getNexttripId = async () => {
                const lastorder = await trip.findOne().sort({ uniquetripid: -1 }).exec();
                if (!lastorder || !lastorder.uniquetripid) {
                    return '1';
                }
                const lastId = parseInt(lastorder.uniquetripid, 10);
                const nextId = (lastId + 1).toString();
                return nextId;
            };

            const stopTypes = req.body.stoptype;
            console.log('sdsadasd',stopTypes);
            const stopAddresses = req.body.stopadress;
            const latitude = req.body.latitude;
            const longitude = req.body.longitude;
            const city = req.body.city;
            const state = req.body.state;
            const appointmentTimes = req.body.appointmenttime;
            const stopDatetimes = req.body.stopdatetime;
            const customername = req.body.customername;
            const notes = req.body.notes;
            const tenderimgs = req.files['tenderimg']; // Array of uploaded files
            
            // Create an array of file paths or data
            const tenderimgData = tenderimgs.map(file => ({
                tenderimg: `${file.filename}` // Correctly set the file path
            }));
    
            const stopsData = stopTypes.map((stopType, index) => ({
                stoptype: stopType,
                stopadress: stopAddresses[index],
                latitude: latitude[index],
                longitude: longitude[index],
                city: city[index],
                state: state[index],
                appointmenttime: appointmentTimes[index],
                stopdatetime: stopDatetimes[index],
                customername: customername[index],
                notes: notes[index]
            }));

            console.log(stopsData);

        const {    
            clientname,
            tripid,
            productrate,
            linerate,
            detention,
            fule,
            temperature,
            temperaturetime,
            temptype,
            tenderconfirmation,
            truckinfo,
            trailerinfo,
            drivername, 
            tripenddate, 
            tripstartdate, 
        
        } = req.body;

            const getFileName = (file) => file ? path.basename(file[0].path) : null;
            const nexttripId = await getNexttripId();

          // Create new trailer object
          const newtrip = new trip({
            
            clientname,
            tripid,
            productrate,
            linerate,
            detention,
            fule,
            temperature,
            temptype,
            temperaturetime,
            tenderconfirmation,
            truckinfo,
            trailerinfo,
            drivername,
            tripenddate, 
            tripstartdate, 
            stops: stopsData,
            tenderimg: tenderimgData,
tripstatus:0,
            uniquetripid:nexttripId
            // Add other fields as needed
        });
console.log(newtrip);
        // Save the trailer data to the database
        const Order = await newtrip.save();
  
        // Respond with success message
        req.session.message = 'Order created successfully';
        res.redirect('/creatorder');
         });
         } catch (error) {
        console.error('Error creating order:', error);
        req.session.error = 'Failed to create Order';
        res.redirect('/creatorder');
    }
};

// exprttriptabrl
const exporttriptabel = async (req, res) => {
    try {
        const { id } = req.params; 

        // Find the trailer by ID
        let exportrip = await trip.find()
        .populate({
            path: 'drivername', // Assuming 'drivername' references the driver
            select: 'firstname lastname' // Fetch both first and last names
        })
        .populate({
            path: 'truckinfo', // Assuming 'truckinfo' references the truck
            select: 'truckmodel' // Adjust the fields to include as needed
        })
        .populate({
            path: 'trailerinfo', // Assuming 'trailerinfo' references the trailer
            select: 'trailermodel' // Adjust the fields to include as needed
        });

        if (!exportrip) {
            req.session.error = 'Trip not found';
            return res.redirect('/dashboard');
        }

        // Initialize arrays for files to be included in the ZIP
        const pdfFiles = [];
        const docFiles = [];
        const xlsFiles = [];
        const imageFiles = [];

        // Filter trips if specific ID is provided
        const specificTripId = id;
        const filteredTrips = specificTripId ? exportrip.filter(trip => trip.uniquetripid === specificTripId) : exportrip;


        const dynamicText = filteredTrips.map(trip => {
            let stopsText = '';
            trip.stops.forEach(stop => {
                if (stop.stoptype === 'pickup') {
                    stopsText += `pickup point: ${stop.stopadress}, `;
                } else if (stop.stoptype === 'delivery') {
                    stopsText += `delivery point: ${stop.stopadress}, `;
                }
            });
            stopsText = stopsText.trim().replace(/,\s*$/, '');

            let tripStatusText = '';
            switch (trip.tripstatus) {
                case '0':
                    tripStatusText = 'Pending';
                    break;
                case '1':
                    tripStatusText = 'En-Route';
                    break;
                case '2':
                    tripStatusText = 'Delivered';
                    break;
                case '3':
                    tripStatusText = 'Invoiced';
                    break;
                case '4':
                    tripStatusText = 'Paid';
                    break;
                case '5':
                    tripStatusText = 'On Hold';
                    break;
                case '6':
                    tripStatusText = 'Cancelled';
                    break;
                default:
                    tripStatusText = 'Unknown';
            }

            return {
                TripID: trip.uniquetripid,
                ClientName: trip.clientname,
                TruckModel: trip.truckinfo.truckmodel,
                TrailerName: trip.trailerinfo.trailermodel,
                DriverName: trip.drivername ? `${trip.drivername.firstname} ${trip.drivername.lastname}` : 'N/A', // Concatenate first and last names
                Rate: trip.productrate,
                LineRate: trip.linerate || '',
                Detention: trip.detention || '',
                Fule: trip.fule || '',
                TenderInformation: trip.tenderconfirmation,
                Route: stopsText,
                TripStatus: tripStatusText,
                TripStartDate: trip.tripstartdate,
                TripEndDate: trip.tripenddate
            };
        });

        const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');

        // Call the createZip function to generate the ZIP file
        await new Promise((resolve, reject) => {
            createZip(pdfFiles, docFiles, xlsFiles, imageFiles, dynamicText, outputZipPath);
            setTimeout(resolve, 1000);
        });

        res.download(outputZipPath, 'trip.zip', async (err) => {
            if (err) {
                console.error('Error sending ZIP file:', err);
                req.session.error = 'Error downloading ZIP file';
                return res.redirect('/dashboard');
            } else {
                try {
                    await fs.unlink(outputZipPath);
                    console.log(`Deleted ZIP file: ${outputZipPath}`);
                    return res.redirect('/dashboard');
                } catch (unlinkErr) {
                    console.error('Error deleting ZIP file:', unlinkErr);
                }

                req.session.message = 'Trip Zip Download successful';
            }
        });

    } catch (error) {
        console.error('Failed to export trailer:', error);
        req.session.error = 'Failed to Download Zip trailer';
        res.redirect('/dashboard');
    }
};

// holdtrip
const holdtrip = async (req, res) => {

    try {
        const { id } = req.params; 
        const tripstatus = {
            tripstatus: 5

        };
        const tripstatustrailer = await trip.findByIdAndUpdate(id, tripstatus, { new: true });



        req.session.message = 'Trip On Hold';
        res.redirect('/dashboard');
    } catch (error) {
        req.session.error = 'Failed Trip On Hold';
        res.redirect('/dashboard');
    }
}

// unholdtrip
const unholdtrip = async (req, res) => {

    try {
        const { id } = req.params; 
        const tripstatus = {
            tripstatus: 0

        };
        const tripstatustrailer = await trip.findByIdAndUpdate(id, tripstatus, { new: true });



        req.session.message = 'Trip Un Hold';
        res.redirect('/dashboard');
    } catch (error) {
        req.session.error = 'Failed Trip Un Hold';
        res.redirect('/dashboard');
    }
}

// cancel trip
const canceltrip = async (req, res) => {

    try {
        const { id } = req.params; 
        const tripstatus = {
            tripstatus: 6

        };
        const tripstatustrailer = await trip.findByIdAndUpdate(id, tripstatus, { new: true });



        req.session.message = 'Trip Canceld';
        res.redirect('/dashboard');
    } catch (error) {
        req.session.error = 'Failed Trip Un Hold';
        res.redirect('/dashboard');
    }
}


// edit trip 

const edittrip = async (req, res) => {

    try {
        const { id } = req.params; 
        const edittrip = await trip.findById(id);
        req.session.edittrip = edittrip
        res.redirect("/edittrips");
    } catch (error) {
        req.session.error = 'Failed to Find Truck Data';
        res.redirect('/edittrips');
    }
}


// updatetrip
const updatetrip = async (req, res) => {
    try {
        upload(req, res, async function (err) {
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/vehicles');
            }

            const stopTypes = req.body.stoptype || [];
            const stopAddresses = req.body.stopadress || [];
            const latitude = req.body.latitude || [];
            const longitude = req.body.longitude || [];
            const city = req.body.city || [];
            const state = req.body.state || [];
            const appointmentTimes = req.body.appointmenttime || [];
            const stopDatetimes = req.body.stopdatetime || [];
            const customername = req.body.customername || [];
            const notes = req.body.notes || [];

            const stopsData = stopTypes.map((stopType, index) => ({
                stoptype: stopType,
                stopadress: stopAddresses[index],
                latitude: latitude[index],
                longitude: longitude[index],
                city: city[index],
                state: state[index],
                appointmenttime: appointmentTimes[index],
                stopdatetime: stopDatetimes[index],
                customername: customername[index],
                notes: notes[index]
            }));

            console.log('Stops Data:', stopsData);

            const {
                clientname,
                tripid,
                productrate,
                linerate,
                detention,
                fule,
                temperature,
                temperaturetime,
                temptype,
                tenderconfirmation,
                truckinfo,
                trailerinfo,
                drivername,
                tripenddate,
                tripstartdate
            } = req.body;



            // If updating an existing trip, find it by ID
            const tripId = req.body.id; // Assuming tripId is passed in the request
            const updatedTrip = await trip.findByIdAndUpdate(tripId, {
                clientname,
                tripid,
                productrate,
                linerate,
                detention,
                fule,
                temperature,
                temptype,
                temperaturetime,
                tenderconfirmation,
                truckinfo,
                trailerinfo,
                drivername,
                tripenddate,
                tripstartdate,
                stops: stopsData,
                tripstatus: 0,
            }, { new: true });

            if (!updatedTrip) {
                req.session.error = 'Trip not found';
                return res.redirect('/creatorder');
            }

            console.log('Updated Trip:', updatedTrip);

            // Respond with success message
            req.session.message = 'Trip updated successfully';
            res.redirect('/creatorder');
        });
    } catch (error) {
        console.error('Error updating trip:', error);
        req.session.error = 'Failed to update trip';
        res.redirect('/creatorder');
    }
};

module.exports = {
    addorder,
    exporttriptabel,
    holdtrip,unholdtrip,canceltrip,
    edittrip,updatetrip
};
