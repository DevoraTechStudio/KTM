
const Driver = require('../model/Driver');
const User = require("../model/User");
// Leave function to handle driver leave submission
const chatlist = async (req, res) => {
  try {
    const { token, driverid, filter} = req.body;
console.log(req.body);
    // Verify the driver's existence
    const driver = await Driver.findById(driverid);
    if (!driver) {
      return res.status(200).json({ success: false, message: 'Driver not found' });
    }

    // Verify the token
    if (token !== driver.verifytoken) {
      return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
    }

    if (filter === "manager") {
        chatuser = await User.find({ roll: "manager" });
        
    }else if (filter === "admin") {
        chatuser = await User.find({ roll: "superadmin" });
    } else {
        chatuser = await Driver.find()
            .populate('truckinfo')
            .populate('trailerinfo')
            .exec();
    }
    // Send a success response
    return res.status(200).json({
      success: true,
      message: 'Fetch List successfully',
      data: chatuser,
    });

  } catch (error) {
    console.error(error);
    return res.status(200).json({ success: false, message: 'Error submitting form', error });
  }
};

module.exports = {
  chatlist,
};
