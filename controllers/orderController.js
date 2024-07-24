const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const trip = require('../model/Order');
const uploadfile = require('./funcation/uploadfile'); 
const { createZip } = require('./funcation/expportzip'); 
const path = require("path");
const { exit } = require('process');

const fields = [
  { name: 'tenderimg', maxCount: 1 },
  // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');

const upload = uploadfile(fields,destinationpath);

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
            const stopAddresses = req.body.stopadress;
            const appointmentTimes = req.body.appointmenttime;
            const stopDatetimes = req.body.stopdatetime;
            const customername = req.body.customername;
            const notes = req.body.notes;
    
            const stopsData = stopTypes.map((stopType, index) => ({
                stoptype: stopType,
                stopadress: stopAddresses[index],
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
            const { tenderimg} = req.files;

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
            tenderimg: getFileName(tenderimg),
            stops: stopsData,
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

const exporttriptabel = async (req, res) => {

    
    try {
        const { id } = req.params; 


        // Find the trailer by ID
        let exportrip = [];

            // Export all trips
            exportrip = await trip.find();
        

//         const exportrip = await trip.find();
// console.log(exportrip);
        if (!exportrip) {
            req.session.error = 'Trip not found';
            return res.redirect('/dashboard');
        }

         // Initialize arrays for files to be included in the ZIP
         const pdfFiles = [];
         const docFiles = [];
         const xlsFiles = [];
         const imageFiles = [];
 
     // Function to check if a file path ends with a specific extension
 // Assuming 'uploads' is the folder where all files are stored
 const basePath = path.join(__dirname, '..', 'uploads');
 

 const specificTripId = id; // Replace this with the actual ID
console.log(specificTripId);
const filteredTrips = specificTripId ? trips.filter(trip => trip.uniquetripid === specificTripId) : trips;

const dynamicText = filteredTrips.map(trip => {
    let stopsText = ''; // Initialize stops text for the trip

    // Ensure trip.stops is defined and is an array

            // Loop through stops array
            trip.stops.forEach(stop => {
                if (stop.stoptype === 'pickup') {
                    stopsText += `pickup point: ${stop.stopadress}, `;
                } else if (stop.stoptype === 'delivery') {
                    stopsText += `delivery point: ${stop.stopadress}, `;
                }
            });

            stopsText = stopsText.trim().replace(/,\s*$/, ''); // Remove trailing comma and space
        //   booked,panding =0 
        //     en-route=1
        //     belivered=2
        //     Invoiced =3
        //     paid=4
        //     onhold=5
        //     Cancelled =6 
              // Map trip status to readable text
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
  
              // Construct the final string for the trip with customized titles and status text
              return `Trip ID: ${trip.uniquetripid},\nClient Name: ${trip.clientname},\nTruck Modal: ${trip.truckinfo.truckmodel},\nTrailer Name: ${trip.trailerinfo.trailermodel},\nDriver Name: ${trip.drivername.firstname},\nRate: ${trip.productrate},\n${trip.linerate ? `Line Rate: ${trip.linerate},\n` : ''}${trip.detention ? `Detention: ${trip.detention},\n` : ''}${trip.fule ? `Fule: ${trip.fule},\n` : ''}Tender Information: ${trip.tenderconfirmation},\nRoute: ${stopsText},\nTrip Status: ${tripStatusText},\nTrip Start Date: ${trip.tripstartdate},\nTrip End Date: ${trip.tripenddate}`;
          }).join('\n\n\n\n\n');
  
 
        //   console.log(dynamicText);



        
         const outputZipPath = path.join(__dirname, '../Zip', 'sample.zip');
 
         // Call the createZip function to generate the ZIP file
         await new Promise((resolve, reject) => {
             createZip(pdfFiles, docFiles, xlsFiles, imageFiles, dynamicText, outputZipPath);
             // Ensure the zip is created before proceeding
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
module.exports = {
    addorder,
    exporttriptabel,
    holdtrip,unholdtrip,canceltrip
};
