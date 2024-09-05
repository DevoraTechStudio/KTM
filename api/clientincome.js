const express = require('express');
const router = express.Router();
const moment = require('moment');

const Trip = require('../model/Order'); // Adjust the path according to your project structure
const formatDate = (date) => {
    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
};
// Define the route to get trip data
// booked,panding =0 
//     en-route=1
//     belivered=2
    const clientincome = async (req, res) => {
   
    
     
}


module.exports = {
    clientincome
  };
