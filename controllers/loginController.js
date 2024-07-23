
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
          const result = hashedPassword === user.password;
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
      // check if the user exists
      const {  email } = req.body;
    // Check if the email already exists
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      req.session.error = 'Add Register Email.';
      res.redirect('/forgotpassword');
    }
 
    // const transporter = nodemailer.createTransport(transport[, defaults]);
    // const transporter = nodemailer.createTransport({
    //   service: 'gmail',
    //   auth: {
    //     user: secure_configuration.EMAIL_USERNAME,
    //     pass: secure_configuration.PASSWORD
    //   }
    // });

    // Define email options
    const mailOptions = {
      from: 'suryainfotechpc6@gmail.com', // Sender address
      to: email, // List of recipients
      subject: 'Password Reset Request', // Subject line
      text: 'Please use the following link to reset your password: [RESET LINK]', // Plain text body
      html: '<p>Please use the following link to reset your password: <a href="[RESET LINK]">Reset Password</a></p>' // HTML body
    };

    // Send email
    await transporter.sendMail(mailOptions);

    req.session.message = 'Mail Send  successfully';
    res.redirect('/forgotpassword');
    } catch (error) {
      res.status(400).json({ error });
    }
};


module.exports = {
  checklogin,
  sendemail
};
