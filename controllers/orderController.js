const express = require('express');
const app = express();
const fs = require('fs');
const http = require('http');

const router = express.Router();
const multer = require('multer');
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const uploadfile = require('./funcation/uploadfile'); 
const jsonformate = require('./funcation/jsonformate'); 
const pdftoimg = require('./funcation/pdftoimg'); 
const { createZip } = require('./funcation/expportzip'); 
const Notification = require('../model/Notifications');
const sendNotification = require('./funcation/sendnotifications');  
const path = require("path");
const xlsx = require('xlsx');
const { exit } = require('process');

const fields = [
  { name: 'tenderimg', maxCount: 1000000},
  { name: 'tendersheet', maxCount: 1000000},
  // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');
 
const upload = uploadfile(fields,destinationpath); 


//  creat trip
const addorder = async (req, res) => {

    // json = jsonformate(destinationpath);
    // console.log('Request Body:', req.body);
    try {
        upload(req, res, async function (err) {
            console.log(err);
            if (err) {
                req.session.error = 'Error uploading files: ' + err.message;
                return res.redirect('/creatorder');
            }
            // const getNexttripId = async () => {
            //     const lastorder = await trip.findOne().sort({ uniquetripid: -1 }).exec();
            //     if (!lastorder || !lastorder.uniquetripid) {
            //         return '1';
            //     }
            //     const lastId = parseInt(lastorder.uniquetripid, 10);
            //     const nextId = (lastId + 1).toString();
            //     return nextId;
            // };

            const stopTypes = req.body.stoptype;
         
            const stopAddresses = req.body.stopadress;
            // const latitude = req.body.latitude;
            // const longitude = req.body.longitude;
            // const city = req.body.city;
            // const state = req.body.state;

            const latitude = req.body.latitude ;
            const longitude = req.body.longitude ;
            const city = req.body.city ;
            const state = req.body.state ;

            const appointmentTimes = req.body.appointmenttime;
            const stopDatetimes = req.body.stopdatetime;
            const customername = req.body.customername;
            const notes = req.body.notes;
            const tenderimgs = req.files['tenderimg']; // Array of uploaded files
            const tendersheets = req.files['tendersheet']; // Array of uploaded files

         
            // Create an array of file paths or data
            const tenderimgData = tenderimgs ? tenderimgs.map(file => ({
                tenderimg: `${file.filename}`
            })) : [];
            
            // Create an array of file paths or data for tendersheet if it exists
            const tendersheetData = tendersheets ? tendersheets.map(file => ({
                tendersheet: `${file.filename}`
            })) : [];

     
            // const stopsData = stopTypes.map((stopType, index) => ({
                
            //     stoptype: stopType,
            //     stopadress: stopAddresses[index],
            //     // latitude: latitude[index] ?? "21.2312248" ,
            //     // longitude: longitude[index] ?? "72.8675254",
            //     // city: city[index] ??"surat",
            //     // state: state[index] ?? "Gujrat" ,

            //     latitude: latitude[index]?.trim() || "21.2312248",
            //     longitude: longitude[index]?.trim() || "72.8675254",
            //     city: city[index]?.trim() || "Surat",
            //     state: state[index]?.trim() || "Gujarat",

            //     appointmenttime: appointmentTimes[index],
            //     stopdatetime: stopDatetimes[index],
            //     customername: customername[index],
            //     notes: notes[index],
            //     status:0
            // }));


            const stopsData = stopTypes.map((stopType, index) => ({
                stoptype: stopType,
                stopadress: stopAddresses[index] || "Default Address", // Default address if not provided
                latitude:
                    stopType === "pickup" ? latitude[index]?.trim() || "21.2312248 " : stopType === "delivery" ? latitude[index]?.trim() || "21.2416256" : latitude[index]?.trim() || "00000" , // Default latitude
                longitude:
                stopType === "pickup" ? longitude[index]?.trim() || "72.8675254" : stopType === "delivery" ? longitude[index]?.trim() || "72.8777254" :longitude[index]?.trim() || "000000" , // Default latitude
                
                city: city[index]?.trim() || "Surat",
                state: state[index]?.trim() || "Gujarat",
                appointmenttime: appointmentTimes[index] || "Default Time",
                stopdatetime: stopDatetimes[index] || new Date().toISOString(), // Default to current datetime
                customername: customername[index]?.trim() || "Default Customer",
                notes: notes[index]?.trim() || "No Notes",
                status: 0, // Default status
                cancle: 0, // Default status
            }));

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
            ordernumber, 
            ponumber, 
            tripenddate, 
            tripstartdate, 
            manager, 
        
        } = req.body;
        const cleanedProductRate = productrate.replace(/^\$/, '');
        const cleanedlinerate = linerate.replace(/^\$/, '');
        const cleaneddetention = detention.replace(/^\$/, '');
        const cleanedfule = fule.replace(/^\$/, '');
            const getFileName = (file) => file ? path.basename(file[0].path) : null;
            // const nexttripId = await getNexttripId();

          // Create new trailer object
   // Assuming you have all your necessary data and imports for trip model
// for (let i = 0; i < 7000; i++) {
    // Ensure newtrip is declared correctly here
    const newtrip = new trip({
        clientname,
        productrate: cleanedProductRate,
        linerate: cleanedlinerate,
        detention: cleaneddetention,
        fule: cleanedfule,
        temperature,
        temptype,
        temperaturetime,
        tenderconfirmation,
        truckinfo,
        trailerinfo,
        drivername,
        ordernumber, 
        ponumber, 
        tripenddate, 
        tripstartdate, 
        manager, 
        stops: stopsData,
        tenderimg: tenderimgData,
        tendersheet: tendersheetData,
        tripstatus: 0,
        uniquetripid: tripid // Ensure tripid is properly defined or assigned
    });

//     try {
//         // Save each new trip to the database
//         const newOrder = await newtrip.save();
//         console.log(`Trip ${i + 1} saved successfully`);
//     } catch (error) {
//         console.error(`Error saving trip ${i + 1}:`, error);
//     }
// }   
const newOrder = await newtrip.save();
// Populate the necessary fields
const populatedOrder = await trip.findById(newOrder._id) // Assuming Trip is your Mongoose model
                                   .populate('drivername') // Populate drivername
                                   .populate('manager') // Populate manager
                                   .exec();

// Check if the populated order exists
if (populatedOrder) {
    const notificationMessage = `You Have New Trip`;

    // Create a new Notification
    const notifications = new Notification({
        fromid: populatedOrder.manager._id, 
        fromidname: populatedOrder.manager.firstname, 
        toid: populatedOrder.drivername._id,
        message: notificationMessage,
        type: 'TripCreat',
        fromidimg: populatedOrder.drivername.driverimg,
        read: 'false'
    });

    // Save the notification
    await notifications.save();

    // Send a push notification to the driver
    const message = {
        title: 'New Trip Created',
        body: notificationMessage
    };
    await sendNotification(populatedOrder.drivername._id, message);


}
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
        })
        .populate({
            path: 'clientname', // Assuming 'trailerinfo' references the trailer
            select: 'clientname' // Adjust the fields to include as needed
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
        const filteredTrips = specificTripId
        ? exportrip.filter(trip => trip._id.toString() === specificTripId.toString())
        : exportrip;
      
      console.log('filteredTrips', filteredTrips);
        const dynamicText = filteredTrips.map(trip => {
            let stopsText = '';
            const   totallummperFees = trip.stops.reduce((total, stop) => total + parseFloat((stop.lumperfeedes || 0).toString().replace(/,/g, '')), 0);
            trip.stops.forEach(stop => {
                // if (stop.stoptype === 'pickup') {
                //     stopsText += `pickup point: ${stop.stopadress}, `;
                // } else if (stop.stoptype === 'delivery') {
                //     stopsText += `delivery point: ${stop.stopadress}, `;
                // }

                // stopsText += stop.lumperfeedes;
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
                ClientName: trip.clientname ? `${trip.clientname.clientname}` : 'N/A',
                TruckModel: trip.truckinfo.truckmodel,
                TrailerName: trip.trailerinfo.trailermodel,
                DriverName: trip.drivername ? `${trip.drivername.firstname} ${trip.drivername.lastname}` : 'N/A', // Concatenate first and last names
                Rate: trip.productrate,
                LineRate: trip.linerate || '',
                Detention: trip.detention || '',
                Fule: trip.fule || 'Not Fule',
                // TenderInformation: trip.tenderconfirmation,
                LumperFee: totallummperFees,
                TripStatus: tripStatusText,
                TripStartDate: trip.tripstartdate,
                TripEndDate: trip.tripenddate
            };
        });

       
        const zipFolderPath = path.join(__dirname, '../Zip');
        const outputZipPath = path.join(zipFolderPath, 'sample.zip');
        
        // Ensure the folder exists
        if (!fs.existsSync(zipFolderPath)) {
















            
          fs.mkdirSync(zipFolderPath, { recursive: true }); // Create folder if it doesn't exist
        }
        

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
            // const latitude = req.body.latitude || [];
            // const longitude = req.body.longitude || [];
            // const city = req.body.city || [];
            // const state = req.body.state || [];

            const latitude = req.body.latitude || "21.2312248";
            const longitude = req.body.longitude || "72.8675254";
            const city = req.body.city ||"surat";
            const state = req.body.state || "Gujrat";


            const appointmentTimes = req.body.appointmenttime || [];
            const stopDatetimes = req.body.stopdatetime || [];
            const customername = req.body.customername || [];
            const notes = req.body.notes || [];
            const contactname = req.body.contactname || [];
            const conatctphone = req.body.conatctphone || [];
            const contactemail = req.body.contactemail || [];
            const checkintime = req.body.checkintime || [];
            const chekindate = req.body.chekindate || [];
            const checkouttime = req.body.checkouttime || [];
            const checkoutdate = req.body.checkoutdate || [];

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
                notes: notes[index],
                contactname: contactname[index],
                conatctphone: conatctphone[index],
                contactemail: contactemail[index],
                chekindate: chekindate[index],
                checkintime: checkintime[index],
                checkouttime: checkouttime[index],
                checkoutdate: checkoutdate[index]
            }));

            console.log('Stops Data:', stopsData);

            



            // If updating an existing trip, find it by ID
            const tripId = req.body.id; // Assuming tripId is passed in the request
            const updatedTrip = await trip.findByIdAndUpdate(tripId, {
                stops: stopsData
            }, { new: true });

            if (!updatedTrip) {
                req.session.error = 'Trip not found';
                return res.redirect('/deliveries');
            }

            console.log('Updated Trip:', updatedTrip);

            // Respond with success message
            req.session.message = 'Trip updated successfully';
            res.redirect('/deliveries');
        });
    } catch (error) {
        console.error('Error updating trip:', error);
        req.session.error = 'Failed to update trip';
        res.redirect('/deliveries');
    }
};

module.exports = {
    addorder,
    exporttriptabel,
    holdtrip,unholdtrip,canceltrip,
    edittrip,updatetrip
};
