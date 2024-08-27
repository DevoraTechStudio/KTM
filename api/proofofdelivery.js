
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const base64Img = require('base64-img');
const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};


// check token
const proofofdelivery = async (req, res) => {
try{
    const { token, driverid,deliveryaddressid,tripid } = req.body;
    // const { token, driverid,deliveryaddressid,tripid,traileropenphotodes,traileropenphoto,billandingdes,billandingphoto,lumperfeedes,lumperfeephoto,appointmenttime,chekindate,checkintime,checkoutdate,checkouttime,contactname,conatctphone,contactemail } = req.body;
    // console.log(req.body);
   // Verify the token
   const driver = await Driver.findOne({ _id : driverid });
   if (!driver) {
       return res.status(200).json({ success: false, message: 'driver not found' });
   }
   if (token !== driver.verifytoken) {
    return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
}

const updatedFields = {
    traileropenphotodes:req.body.traileropenphotodes,
    traileropenphoto:req.body.traileropenphoto,
    billandingdes:req.body.billandingdes,
    billandingphoto:req.body.billandingphoto,
    lumperfeedes:req.body.lumperfeedes,
    lumperfeephoto:req.body.lumperfeephoto,
    appointmenttime:req.body.appointmenttime,
    chekindate:req.body.chekindate,
    checkintime:req.body.checkintime,
    checkoutdate:req.body.checkoutdate,
    checkouttime:req.body.checkouttime,
    contactname:req.body.contactname,
    conatctphone:req.body.conatctphone,
    contactemail:req.body.contactemail
};



const trips = await trip.findOne({
    _id: tripid,
    drivername: driverid,
    'stops._id': deliveryaddressid
});
if (trips) {
    // Stop exists, update it
    // Fetch the current stop details to merge fields
    const currentStop = trips.stops.find(stop => stop._id.toString() === deliveryaddressid);

    // Create an updated stop object by merging existing fields with new fields
    const updatedStop = {
        ...currentStop.toObject(), // Convert to plain object to merge fields
        ...updatedFields        // Add or update fields from updatedFields
    };

    // Perform the update
    const updatedTrip = await trip.findOneAndUpdate(
        { _id: tripid, drivername: driverid, 'stops._id': deliveryaddressid },
        {
            $set: { 'stops.$': updatedStop }
        },
        { new: true } // Return the updated document
    );

}else{
    return res.status(200).json({ success: false, message: 'Trip Not Found' });
}
console.log(updatedTrip);
if (!updatedTrip) {
    return res.status(200).json({ success: false, message: 'proof not submit' });
}
return res.status(200).json({
    success: true,
    message: 'Successfully Submit  Proof',
    // drivertrips,
    // trips: tripsWithStatus

});
        } catch (updateError) {
            console.error(updateError);
            res.status(200).json({ success: false, message: 'Error Submit proof', error: updateError });
        }

    }



module.exports = {
    proofofdelivery,
};
