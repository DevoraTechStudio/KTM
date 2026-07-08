const trip = require('../model/Order');
const Driver = require('../model/Driver');
const Truck = require('../model/Truck');
const Trailer = require('../model/Trailer');
const Client = require('../model/Client');
const User = require('../model/User');
const moment = require('moment');

const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};


// check token
const driverpretrip = async (req, res) => {
try{
    const { token, driverid, } = req.body;
    console.log(req.body);
   // Verify the token
   const driver = await Driver.findOne({ _id : driverid });
   if (!driver) {
       return res.status(200).json({ success: false, message: 'driver not found' });
   }
   if (token !== driver.verifytoken) {
    return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
}



// find login driver trip 
// Calculate the start of the current date and the end of the day (next day minus 1 second)
const today = moment().startOf('day').format('YYYY-MM-DD');
// const today ='2024-10-27';
console.log(today);

// Get tomorrow's date in 'YYYY-MM-DD' format
const tomorrow = moment().add(1, 'day').startOf('day').format('YYYY-MM-DD');
// const tomorrow ='2024-10-27';
console.log(tomorrow);
const drivertrips = await trip.find({
    drivername: driverid, // Find trips by driver ID
    tripstatus: { $in: ['0'] }, // Filter by trip status
    $or: [
        { tripstartdate: today }, // Trips starting today
        { tripstartdate: tomorrow }  // Trips starting tomorrow
    ]
})
.populate('drivername') // Populate the drivername field
.populate('truckinfo') // Populate the truckinfo field
.populate('trailerinfo')
.populate('clientname')
.populate('manager') // Populate the trailerinfo field
.exec();
console.log(drivertrips);

if (!drivertrips.length) {
    return res.status(200).json({
        success: false,
        message: 'No trips found'
    });
}

const tripsWithStatus = drivertrips.map(trip => {    
    let tripstatus = '';
    if (trip.tripstatus === '0') {
        tripstatus = 'Booked';
    } else if (trip.tripstatus === '1') {
        tripstatus = 'En Route';
    }
    return { tripstatus }; // Include tripstatus in the trip object
});

return res.status(200).json({
    success: true,
    message: 'Successfully found trips',
    drivertrips,
    trips: tripsWithStatus
    
    
});
        } catch (updateError) {
            console.error(updateError);
            res.status(500).json({ success: false, message: 'Error updating trip', error: updateError });
        }

    }



module.exports = {
    driverpretrip,
};
