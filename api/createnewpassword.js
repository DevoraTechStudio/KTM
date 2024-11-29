const md5 = require('md5');
const Driver = require('../model/Driver'); // Adjust the path as needed

const nodemailer = require('nodemailer');
// Confirm Email API

require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: 'smtpout.secureserver.net',    // GoDaddy SMTP server
  port: 587,                           // TLS Port
  secure: false,                       // Use TLS (false for port 587, true for port 465)
  auth: {
    user: 'your-email@yourdomain.com', // Replace with your GoDaddy email address
    pass: 'your-email-password'        // Replace with your GoDaddy email password
  }
});


// Generate OTP function
const generateOTP = () => {
  const otp = Math.floor(1000 + Math.random() * 9000); // Generate a 6-digit OTP
  return otp;
};


const confirmemail = async (req, res) => {
  try {
    // Extract email from the request body
    const { email } = req.body;
    console.log(email);
    const emailRegex = new RegExp(`^${email}$`, 'i');
    // Check if the user exists
    const existingUser = await Driver.findOne({ email: emailRegex })
    if (!existingUser) {
      return res.status(200).json({ success: false, message: 'Email not registered. Please use a registered email.'  });
    }
    const otp = generateOTP();


    await Driver.updateOne(
      { _id: existingUser._id },  // Find the driver by ID
      { $set: { emailotp: 5252 } }  // Set the OTP value
    );

    // Send OTP via email
    const mailOptions = {
      from: 'admin@ktmlogisticsiowa.com', // Sender's email address
      to: 'suryainfotechpc2@gmail.com', // Receiver's email address
      subject: 'Your OTP for Email Confirmation', // Email subject
      text: `Your OTP is: ${otp}` // OTP message
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Respond with success and OTP sent message
    return res.status(200).json({
      success: true,
      message: 'Email confirmed, OTP sent to your email. Please verify.',
      email: email,
      otp: otp // Optional: You can remove this from the response for security
    });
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


const verifyotp = async (req, res) => {
  try {
    // Extract email, password, and confirm password from the request body
    const { email, otp} = req.body;
    const emailRegex = new RegExp(`^${email}$`, 'i');
    // Update the user's password
    const driver = await Driver.findOne({ email: emailRegex })

    if (!driver) {
      return res.status(200).json({ success: false, message:  'User not found.' });
    }

    if (otp === driver.emailotp) {
      return  res.status(200).json({success: true , message: 'Otp Meacth Sucessfully', driver });
  } else {
      return   res.status(200).json({success: false , message: 'Invalid Otp' });
  } 

    // Respond with success
  } catch (error) {
    console.error('Error updating password:', error);
    return res.status(200).json({ success: false, message: 'Failed to update password. Try again later.' });
  }
};

module.exports = {
  confirmemail,
  createnewpassword,
  verifyotp
};
