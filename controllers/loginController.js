
const md5 = require('md5');

const nodemailer = require('nodemailer');
const User = require('../model/User'); // Adjust the path as needed




const checklogin = async (req, res) => {
    try {
        // check if the user exists
        const user = await User.findOne({ email: req.body.email });
        if (user) {
            const hashedPassword = md5(req.body.password);
          //check if password matches
          const result = hashedPassword == user.password;
          if (result) {
            req.session.user = user;
        res.redirect('/dashboard');
          } else {
            req.session.error = 'Incorrect Password'; 
        res.redirect('/');

          }
        } else {
           req.session.error = 'Incorrect User';
        res.redirect('/');

        }
      } catch (error) {
        res.status(400).json({ error });
      }
};

const sendemail = async (req, res) => {
  try {
    // Extract email from the request body
    const { email } = req.body;

    // Check if the user exists
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      req.session.error = 'Email not registered. Please use a registered email.';
      return res.redirect('/forgotpassword');
    }
    req.session.resetEmail = email;
 
    await User.updateOne(
      { _id: existingUser._id },  // Find the driver by ID
      { $set: { emailotp: 5252 } }  // Set the OTP value
    );
    res.redirect('/otp');
  } catch (error) {
    console.error('Error sending email:', error);
    req.session.error = 'Failed Try again later.';
    res.redirect('/forgotpassword');
  }
};


const verfywebotp = async (req, res) => {
  try {
    const { email , otp} = req.body;
    // Extract email, password, and confirm password from the request body
    const user = await User.findOne({ email: email });
        if (user) {
          //check if password matches
          if (user.emailotp !== otp) {
            req.session.user = user;
            req.session.resetEmail = email; 
            req.session.error = 'Incorrect OTP. Please try again.';
            return res.redirect('/otp'); // Redirect to the OTP page if OTP is incorrect
          }
      
          // If OTP matches, save the user session and redirect to create password page
          req.session.user = user;
          req.session.resetEmail = email;  // Save email for resetting password
          return res.redirect('/creatpassword');  // Redirect to the create password page
      
        } else {
           req.session.error = 'Incorrect User';
        res.redirect('/');

        }
      } catch (error) {
        res.status(400).json({ error });
      }
};


const setnewpassword = async (req, res) => {
  try {
    // Extract email from the request body
    const { email , confirmpassword,password } = req.body;



    const hashedPassword = md5(confirmpassword);
    const user = await User.findOneAndUpdate(
      { email },                   // Find the user by email
      { password: hashedPassword }, // Update the password with the hashed password
      { new: true }                 // Optionally return the updated document
    );
    console.log(user);

    req.session.success = 'Password updated successfully. ';
    res.redirect('/');
  } catch (error) {
    console.error('Error sending email:', error);
    req.session.error = 'Failed to update password. Try again later.';
    res.redirect('/forgotpassword');
  }
};

// Example function to generate a reset token (this could be a JWT or another secure token mechanism)

module.exports = { sendemail };

module.exports = {
  checklogin,
  sendemail,setnewpassword,
  verfywebotp
};
