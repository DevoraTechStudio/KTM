const DriverLeave = require('../model/Driverleave');
const Driver = require('../model/Driver');

// Leave function to handle driver leave submission
const leave = async (req, res) => {
  try {
    const { token, driverid, startdate, starttime, endtime, enddate, reason } = req.body;

    // Check if all required fields are present
    if (!token || !driverid || !startdate || !starttime || !endtime || !enddate || !reason) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Verify the driver's existence
    const driver = await Driver.findById(driverid);
    if (!driver) {
      return res.status(200).json({ success: false, message: 'Driver not found' });
    }

    // Verify the token
    if (token !== driver.verifytoken) {
      return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
    }

    // Create a new driver leave record
    const newLeave = new DriverLeave({
      driverid, // Associate leave with the driver
      startdate,
      starttime,
      endtime,
      enddate,
      reason,
    });

    // Save the leave record
    await newLeave.save();

    const updateleave = {
        leave :1

    };
    const id =driverid;
    const driverleave = await Driver.findByIdAndUpdate(id, updateleave, { new: true });

    // Send a success response
    return res.status(200).json({
      success: true,
      message: 'Leave submitted successfully',
      data: newLeave,
    });

  } catch (error) {
    console.error(error);
    return res.status(200).json({ success: false, message: 'Error submitting form', error });
  }
};

module.exports = {
  leave,
};
