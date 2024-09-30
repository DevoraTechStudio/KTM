

const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const User = require('../model/User'); // Adjust the path as needed

const uploadfile = require('./funcation/uploadfile'); 
const { createZip } = require('./funcation/expportzip'); 
const md5 = require('md5');

const path = require("path");

const fields = [
  { name: 'profileimg', maxCount: 1 },
  // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');

const upload = uploadfile(fields,destinationpath);


const createUser = async (req, res) => {
 
  try {
    upload(req, res, async function (err) {
      if (err) { 
          req.session.error = 'Error uploading files: ' + err.message;
          res.redirect(`/user?role=${roll}`);

      }
      const { firstname, lastname, email, password, roll,address,phonenumber,countery } = req.body;
      const { profileimg} = req.files;
    // Check if the email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.session.error = 'This email already exists. Please use another email.';
      return res.redirect(`/user?role=${roll}`); // Adjust the redirection as needed
    }

    // Hash the password using MD5
    const hashedPassword = md5(password);
    const getFileName = (file) => file ? path.basename(file[0].path) : null;

    const newUser = {
      firstname,
      lastname,
      email,
      password: hashedPassword, // Store hashed password
      roll,
      address,
      phonenumber,
      countery,
      profileimg: getFileName(profileimg),
      active: 0
    };

    const user = await User.create(newUser);

    // Respond with success message
    req.session.message = `${roll} Created successfully`;
    
    res.redirect(`/user?role=${roll}`);
  });
  } catch (error) {
    req.session.error = `Failed to create ${roll}`;
    res.redirect(`/user?role=${roll}`);
  }
};

const deletuser = async (req, res) => {

  try {
      const { id } = req.params; 
      const { roll } = req.params; 
      const deletedUser = await User.findByIdAndDelete(id);

      if (!deletedUser) {
      req.session.message = `User not found`;
      res.redirect(`/user?role=${roll}`);

      }

      req.session.message = `${roll} Delet successfully`;
    
    res.redirect(`/user?role=${roll}`);
  } catch (error) {
    console.error('Error creating user:', error);
    req.session.error = `Failed to Delet ${roll}`;
    res.redirect(`/user?role=${roll}`);
  }
}


const activeuser = async (req, res) => {

  try {
      const { id } = req.params; 
      const { roll } = req.params; 

     
      const active = {
        active: 0

    };
    const activeuser = await User.findByIdAndUpdate(id, active, { new: true });

      req.session.message = `${roll} Active Successfully`;
    
    res.redirect(`/user?role=${roll}`);
  } catch (error) {
    console.error('Error creating user:', error);
    req.session.error = `Failed to Active ${roll}`;
    res.redirect(`/user?role=${roll}`);
  }
}


const blockuser = async (req, res) => {
  try {
    const { id, roll } = req.params; // Extract id and roll from req.params

    const active = {
      active: 1
    };

    const blockuser = await User.findByIdAndUpdate(id, active, { new: true });

    req.session.message = `${roll} Blocked Successfully`;
    res.redirect(`/user?role=${roll}`);
  } catch (error) {
    req.session.error = `Failed to Block ${roll}`;
    res.redirect(`/user?role=${roll}`);
  }
};


const updateuser = async (req, res) => {


    

    try {
      // Check if the email already exists
      upload(req, res, async function (err) {
        if (err) {
            req.session.error = 'Error uploading files: ' + err.message;
            res.redirect(`/user?role=${roll}`);
  
        }
  
      // Hash the password using MD5 
  const { firstname, lastname, email, password, roll,address,phonenumber,countery ,id} = req.body;

      const { profileimg} = req.files;
      const getFileName = (existingFile, newFile) => {
        return newFile ? newFile[0].filename : existingFile;
    };


    // const existingUser = await User.findOne({ email });
    // if (existingUser) {
    //   req.session.error = 'This email already exists. Please use another email.';
    //   return res.redirect(`/user?role=${roll}`); // Adjust the redirection as needed
    // }
      const newUser = {
        firstname,
        lastname,
        email,
        address,
        phonenumber,
        roll,
        countery
      };
      if (profileimg) {
        newUser.profileimg = getFileName(req.body.existingprofileimg, profileimg);
    }

      // Update the database record
      const updatedUser = await User.findByIdAndUpdate(id, newUser, { new: true });

      req.session.message = `${roll} Update successfully`;
    
      res.redirect(`/user?role=${roll}`);
   }); } catch (error) {
      console.error('Error creating user:', error);
      req.session.error = `Failed to Update ${roll}`;
      res.redirect(`/user?role=${roll}`);
    }


}

const updatpassword = async (req, res) => {


    

  const {  password, roll ,id } = req.body;
    try {
      // Check if the email already exists
    
  
      // Hash the password using MD5
      const hashedPassword = md5(password);
  
      const newUser = {
        password: hashedPassword, // Store hashed password
      };
   

      // Update the database record
      const updatedUser = await User.findByIdAndUpdate(id, newUser, { new: true });

      req.session.message = ` Update Password successfully`;
    
      res.redirect(`/user?role=${roll}`);
    } catch (error) {
      console.error('Error creating user:', error);
      req.session.error = `Failed to Update Password `;
      res.redirect(`/user?role=${roll}`);
    }


}
module.exports = {
  createUser,
  deletuser,
  updateuser,
  updatpassword,blockuser,activeuser
};
