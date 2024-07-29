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





//    get cureemt week date 

function getCurrentWeekDates() {
    const startOfWeek = moment().startOf('week');
    const endOfWeek = moment().endOf('week');

    let currentWeekDates = [];
    let day = startOfWeek;

    while (day <= endOfWeek) {
        currentWeekDates.push(day.format('MM/DD/YYYY'));
        day = day.add(1, 'day');
    }

    return currentWeekDates;
}
const curruntweekdates = getCurrentWeekDates();

driver = await Driver.find();

const getDriversTripsAndLeaves = async () => {
    try {
        // Retrieve all drivers
        const drivers = await Driver.find();

        // Initialize arrays to hold trip and leave dates
        const allTrips = [];
        const allLeaves = [];

        // Loop through each driver
        for (const driver of drivers) {
            // Find trips associated with the current driver and filter by status
            const trips = await trip.find({
                drivername: driver._id, // Replace `drivername` with your actual field name
                tripstatus: { $in: ['0', '1'] } // Adjust according to your status field values
            });

            // Add trip dates to the allTrips array
            trips.forEach(trip => {
                allTrips.push({
                    tripstartdate: trip.tripstartdate,
                    tripenddate: trip.tripenddate,
                });
            });

            // Find leaves associated with the current driver
            const leaves = await driverleave.find({
                driverid: driver._id // Replace `driverid` with your actual field name
            });

            // Add leave dates to the allLeaves array
            leaves.forEach(leave => {
                allLeaves.push({
                    leaveStartDate: leave.startdate,
                    leaveEndDate: leave.enddate,
                });
            });
        }

        // Calculate min and max dates
        const { minStartDate, maxEndDate } = calculateMinMaxDates(allTrips, allLeaves);

        // Return the result including min and max dates
        return {
            minStartDate,
            maxEndDate,
            trips: allTrips,
            leaves: allLeaves
        };
    } catch (error) {
        console.error('Error fetching drivers, trips, and leaves:', error);
    }
};

// Function to calculate min and max dates
function calculateMinMaxDates(trips, leaves) {
    const allStartDates = trips.map(trip => new Date(trip.tripstartdate))
        .concat(leaves.map(leave => new Date(leave.leaveStartDate)));
    const allEndDates = trips.map(trip => new Date(trip.tripenddate))
        .concat(leaves.map(leave => new Date(leave.leaveEndDate)));

    const minStartDate = new Date(Math.min(...allStartDates));
    const maxEndDate = new Date(Math.max(...allEndDates));

    return {
        minStartDate: minStartDate.toISOString().split('T')[0], // Format to YYYY-MM-DD
        maxEndDate: maxEndDate.toISOString().split('T')[0] // Format to YYYY-MM-DD
    };
}

// Call the function to execute
getDriversTripsAndLeaves().then(result => {
    console.log('Result:', result);
});

const result = await getDriversTripsAndLeaves();
const { minStartDate, maxEndDate } = result;
 const startDate = new Date(minStartDate );
const endDate = new Date( maxEndDate );

// Initialize an array to hold date strings
let dateArray = [];

// Loop from startDate to endDate
for (let date = startDate; date <= endDate; date.setDate(date.getDate() + 1)) {
    // Format the date as YYYY-MM-DD
    dateArray.push(new Date(date).toISOString().split('T')[0]);
}


        res.render("dashboard",{  dateArray,
           driver,curruntweekdates,booktrips,user,trips,tripstatus,formatDate,plannedTripCount,totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate,totalTripCount,CompleteTripCount,ongoingTripCount,message,error });
    } else {
        res.redirect("/"); // Redirect to login if user is not authenticated
    }
};



module.exports = {
    dashboard
};
