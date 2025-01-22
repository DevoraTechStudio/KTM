const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs').promises;
const User = require("../model/User");
const Truck = require("../model/Truck");
const Trailer = require('../model/Trailer');
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const driverleave = require('../model/Driverleave');
const path = require("path");
const moment = require('moment');
const { getDriverTripsAndLeavesByDate } = require('./funcation/getDriverData');
const { getTripData } = require('./funcation/tripFunctions'); 
const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};
const tripsPerPage = 10;
const dashboard = async (req, res) => {
    if (req.session.user) { 

        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
 
        req.session.message = null; 
        req.session.error = null; 
        const tripstatus = req.query.tripstatus; 
        const todayDate = new Date()

        const { tripstartdate, tripenddate ,tripweek,tripmonth,tripyear,viewall} = req.query;
        let pastweek = tripweek ;
        let pastmonth = tripmonth;
        let pastyear = tripyear;


        const startOfMonth = moment().startOf('month').toISOString();
        const endOfMonth = moment().endOf('month').toISOString();

        
        
        if (tripstatus) {
            trips = await trip.find({
                tripstatus: tripstatus,
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            })
            .populate('drivername')
            .populate('truckinfo')
            .populate('clientname')
            .populate('trailerinfo')
            .sort({ tripstartdate: -1 })
            .exec();
        } else if (viewall) {
            trips = await trip.find()
            .populate('drivername')
            .populate('truckinfo')
            .populate('clientname')
            .populate('trailerinfo')
            .sort({ tripstartdate: -1 })
            .exec();
        } else {
            trips = await trip
            .find({
                createdAt: { $gte: startOfMonth, $lte: endOfMonth }
            })
            .populate('drivername')
            .populate('truckinfo')
            .populate('trailerinfo')
            .populate('clientname')
            .sort({ tripstartdate: -1 }) // Sort by tripstartdate in descending order
            .exec();
        }


        const {
          tripData,
          plannedTripCount,
          ongoingTripCount,
          CompleteTripCount,
          totalTripCount,
          totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate
        } = await getTripData(todayDate, tripstartdate, tripenddate, tripweek, tripmonth, tripyear);
      



// ratio 
    
      



    const driverData = await getDriverTripsAndLeavesByDate();
    const getCurrentWeekDates = () => {
      const currentDate = new Date();
      const dayOfWeek = currentDate.getDay();
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - dayOfWeek); // Set to Sunday
  
      const weekDates = [];
      for (let i = 0; i < 7; i++) {
          const date = new Date(startOfWeek);
          date.setDate(startOfWeek.getDate() + i);
          weekDates.push(date.toISOString().split('T')[0]); // Get date in YYYY-MM-DD format
      }
      return weekDates;
  };
  
  // In your route or controller function:
  const dateArray = getCurrentWeekDates();
        res.render("dashboard",{  tripData,pastyear,pastmonth,pastweek,driverData,dateArray,
  user,trips,tripstatus,formatDate,plannedTripCount,totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate,totalTripCount,CompleteTripCount,ongoingTripCount,message,error });
    } else {
        res.redirect("/"); // Redirect to login if user is not authenticated
    }
};

const tripupdatesatus = async (req, res) => {

   
    const {  status, id } = req.params;
    const updatetripsatus = {
        tripstatus: status // Trip start status
    };

    try {
        const updatedTrip = await trip.findByIdAndUpdate(id, updatetripsatus, { new: true });
        if (!updatedTrip) {
            return res.status(200).json({ success: false, message: 'Trip not found' });
        }

        req.session.message = ` Update Trip Status successfully`;
  
    res.redirect(`/dashboard`);
    } catch (error) {
        console.error(error);
        req.session.error = `Failed to Update Trip Status `;
        res.redirect(`/dashboard`);
    }
  
  }

module.exports = {
    dashboard,
    tripupdatesatus
};
