
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const Notification = require('../model/Notifications');
const moment = require('moment');



// check token
const notifactionapi = async (req, res) => {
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



// Fetch notifications for the logged-in user
const notifications = await Notification.find({
    $or: [
        { toid: driverid}
    ]
})
.sort({ createdAt: -1 });

return res.status(200).json({
    success: true,
    message: 'Successfully found trips',
 
    data: notifications
    
    
});
        } catch (updateError) {
            console.error(updateError);
            res.status(500).json({ success: false, message: 'Error updating trip', error: updateError });
        }

    }



module.exports = {
    notifactionapi,
};
