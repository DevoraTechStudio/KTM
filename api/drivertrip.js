
const trip = require('../model/Order');
const Driver = require('../model/Driver');

const drivertrip = async (req, res) => {
try{
    const { token, driverid, } = req.body;
   // Verify the token
   const driver = await Driver.findOne({ _id : driverid });
   if (!driver) {
       return res.status(200).json({ success: false, message: 'driver not found' });
   }
   if (token !== driver.verifytoken) {
    return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
}



// find login driver trip 

const drivertrips = await trip.find({
    drivername: driverid, // Replace `drivername` with your actual field name
    tripstatus: { $in: ['0', '1'] } // Adjust according to your status field values
});

if (!drivertrips.length) {
    return res.status(404).json({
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
    drivertrip,
};
