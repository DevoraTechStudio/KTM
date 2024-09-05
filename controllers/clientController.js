

const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const Client = require('../model/Client');
const md5 = require('md5');
const path = require("path");
const uploadfile = require('./funcation/uploadfile'); 
const fields = [
  { name: 'profile', maxCount: 1 },
  // Add more fields as needed
];
const destinationpath = path.join(__dirname, '../uploads');

const upload = uploadfile(fields,destinationpath);


const addclient = async (req, res) => {
 
  try {
    upload(req, res, async function (err) {
      if (err) { 
          req.session.error = 'Error uploading files: ' + err.message;
          res.redirect('/client');

      }
      const { clientname, clienttype, invoicetemplates,color } = req.body;
      const { profile} = req.files;



      const getFileName = (file) => file ? path.basename(file[0].path) : null;
    const newUser = {
        clienttype,
        clientname,
      profile: getFileName(profile),
      invoicetemplates,color
    };

    const Clients = await Client.create(newUser);

    // Respond with success message
    req.session.message = 'Client created successfully';
    
    res.redirect('/client');
  });
  } catch (error) {
    req.session.error = 'Failed to create client';
    res.redirect('/client');
  }
};

const deletclient = async (req, res) => {

    try {
        const { id } = req.params; 
        const deleteclient = await Client.findByIdAndDelete(id);
  
        if (!deleteclient) {
        req.session.message ='Client not found';
        res.redirect('/client');
  
        }
  
        req.session.message ='Client Delet successfully';
      
       res.redirect('/client');
    } catch (error) {
      console.error('Error creating user:', error);
      req.session.error ='Failed to Delet Client';
       res.redirect('/client');
    }
  }
  

  const updateclient = async (req, res) => {


    

    try {
      // Check if the email already exists
      upload(req, res, async function (err) {
        if (err) {
            req.session.error = 'Error uploading files: ' + err.message;
            res.redirect('/client');
  
        }
  
      // Hash the password using MD5 
      const { clientname, clienttype, invoicetemplates,id,color } = req.body;
      const { profile} = req.files;
      const getFileName = (existingFile, newFile) => {
        return newFile ? newFile[0].filename : existingFile;
    };

      const newUser = {
        clienttype,
        clientname,
      invoicetemplates,
      color
      };
      if (profile) {
        newUser.profile = getFileName(req.body.existingprofile, profile);
    }

      // Update the database record
      const updatedUser = await Client.findByIdAndUpdate(id, newUser, { new: true });

      req.session.message = `Client Update successfully`;
    
      res.redirect(`/client`);
   }); } catch (error) {
      console.error('Error creating user:', error);
      req.session.error = `Failed to Update Client`;
      res.redirect(`/client`);
    }


}

module.exports = {
  addclient,
  deletclient,updateclient
};
