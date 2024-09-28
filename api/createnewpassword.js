const md5 = require('md5');
const Driver = require('../model/Driver'); // Adjust the path as needed

// Confirm Email API
const confirmemail = async (req, res) => {
  try {
    // Extract email from the request body
    const { email } = req.body;
    const emailRegex = new RegExp(`^${email}$`, 'i');
    // Check if the user exists
    const existingUser = await Driver.findOne({ emailRegex });
    if (!existingUser) {
      return res.status(200).json({ success: false, message: 'Email not registered. Please use a registered email.'  });
    }


    // Respond with success
    return res.status(200).json({ success: true, message:  'Email confirmed, proceed to create password.' ,email :email});
  } catch (error) {
    console.error('Error confirming email:', error);
    return res.status(200).json({ success: false, message:  'Failed to confirm email. Try again later.' });
  }
};

// Create New Password API
const createnewpassword = async (req, res) => {
  try {
    // Extract email, password, and confirm password from the request body
    const { email, confirmpassword} = req.body;

    // Hash the confirmed password
    const hashedPassword = md5(confirmpassword);

    // Update the user's password
    const user = await Driver.findOneAndUpdate(
      { email },                    // Find the user by email
      { password: hashedPassword },  // Update the password with the hashed password
      { new: true }                  // Optionally return the updated document
    );

    if (!user) {
      return res.status(200).json({ success: false, message:  'User not found.' });
    }

    // Respond with success
    return res.status(200).json({success: true,  message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Error updating password:', error);
    return res.status(200).json({ success: false, message: 'Failed to update password. Try again later.' });
  }
};

module.exports = {
  confirmemail,
  createnewpassword
};
