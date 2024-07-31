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

const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    
    return `${month}/${day}/${year}`;
};

const dashboard = async (req, res) => {
    if (req.session.user) { 

        const user = req.session.user; 
        const message = req.session.message;
        const error = req.session.error; 
 
        req.session.message = null; 
        req.session.error = null; 
        const tripstatus = req.query.tripstatus; 
        
        const { tripstartdate, tripenddate ,tripweek,tripmonth,tripyear} = req.query;
        if (tripstartdate && tripenddate) {
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: tripstartdate, $lte: tripenddate } },
                    { tripenddate: { $gte: tripstartdate, $lte: tripenddate } }
                ]
            });
        } else if(tripweek){
            const todayDate = new Date()
            const startDayOfPrevWeek = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
            const lastDayOfPrevWeek = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } },
                    { tripenddate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } }
                ]
            });

        }
        else if(tripmonth){
            const todayDate = new Date()
            const startDayOfPrevmonth = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
            const lastDayOfPrevmonth = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
                    { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
                ]
            });
        }
        else if(tripyear){
            const todayDate = new Date()
            const startDayOfPrevyear = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
            const lastDayOfPrevyear = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD')
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } },
                    { tripenddate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } }
                ]
            });

        }
        else {
            tripss = await trip.find();
        }

        if (tripstatus) {
            trips = await trip.find({ tripstatus: tripstatus }).populate('drivername').populate('truckinfo')
            .populate('trailerinfo').exec();
        }else {
            trips = await trip.find().populate('drivername').populate('truckinfo')
            .populate('trailerinfo').exec();
        }
        // console.log(trips)
        booktrips = await trip.find().populate('drivername').populate('truckinfo')
        .populate('trailerinfo').exec();
    

        const plannedTripCount = tripss.filter(trip => trip.tripstatus == 0).length;
        const ongoingTripCount = tripss.filter(trip => trip.tripstatus == 1).length;
        const CompleteTripCount = tripss.filter(trip => trip.tripstatus == 2).length;
        const totalTripCount = plannedTripCount + ongoingTripCount + CompleteTripCount;

   // Calculate the total product rate for trips with tripstatus == 0
   const PendingProductRate = tripss
   .filter(trip => trip.tripstatus == 0)
   .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);
   

   
   // Calculate the total product rate for ongoing trip with tripstatus == 1
   const ongoingProductRate = tripss
   .filter(trip => trip.tripstatus == 1)
   .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);

    
   // Calculate the total product rate for deleverd with tripstatus == 2
   const CompleteProductRate = tripss   
   .filter(trip => trip.tripstatus == 2)
   .reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);


   const totalProductRate  = PendingProductRate + ongoingProductRate + CompleteProductRate;








        res.render("dashboard",{  
           booktrips,user,trips,tripstatus,formatDate,plannedTripCount,totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate,totalTripCount,CompleteTripCount,ongoingTripCount,message,error });
    } else {
        res.redirect("/"); // Redirect to login if user is not authenticated
    }
};



module.exports = {
    dashboard
};
