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
        const todayDate = new Date()

        
        const { tripstartdate, tripenddate ,tripweek,tripmonth,tripyear} = req.query;
        let twoDaysAgo = '' ;
        let pastweek = tripweek ;
        let pastmonth = tripmonth;
        let pastyear = tripyear;
        // currunt month 
        const startOfMonth = moment(todayDate).startOf('month').format('YYYY-MM-DD');
        const endOfMonth = moment(todayDate).endOf('month').format('YYYY-MM-DD');
// last week 
        const startDayOfPrevWeek = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
        const lastDayOfPrevWeek = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
// last month
        const startDayOfPrevmonth = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
        const lastDayOfPrevmonth = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
// last year 
        const startDayOfPrevyear = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
        const lastDayOfPrevyear = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD') 

        if (tripstartdate && tripenddate) {
            const startDate = new Date(tripstartdate);
            const endDate = new Date(tripenddate);
            
            // Calculate the difference in milliseconds
            const differenceInMilliseconds = endDate - startDate;
            
            // Convert milliseconds to days
            const differenceInDays = Math.ceil(differenceInMilliseconds / (1000 * 60 * 60 * 24));
            
            // Calculate the date 2 days before the start date
            let twoDaysAgo = new Date(startDate.getTime() - (differenceInDays * 24 * 60 * 60 * 1000));

            const formatDate = (date) => {
                const d = new Date(date);
                const month = String(d.getMonth() + 1).padStart(2, '0'); // Months are zero-based
                const day = String(d.getDate()).padStart(2, '0');
                const year = d.getFullYear();
                
                return `${year}-${month}-${day}`;
            };
            const passtdatestart = formatDate(twoDaysAgo);

            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: passtdatestart, $lte: tripstartdate } },
                    { tripenddate: { $gte: passtdatestart, $lte: tripstartdate } }
                ]
            });

         
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: tripstartdate, $lte: tripenddate } },
                    { tripenddate: { $gte: tripstartdate, $lte: tripenddate } }
                ]
            });
        } else if(tripweek){
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } },
                    { tripenddate: { $gte: startDayOfPrevWeek, $lte: lastDayOfPrevWeek } }
                ]
            });
            const prevweekstartday = moment(startDayOfPrevWeek).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
            const preweekendday = moment(lastDayOfPrevWeek).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
  
            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });

        }
        else if(tripmonth){
    
            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
                    { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
                ]
            });

            const prevweekstartday = moment(startDayOfPrevmonth).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
            const preweekendday = moment(startDayOfPrevmonth).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });
        }
        else if(tripyear){

            tripss = await trip.find({
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } },
                    { tripenddate: { $gte: startDayOfPrevyear, $lte: lastDayOfPrevyear } }
                ]
            });

            const prevweekstartday = moment(startDayOfPrevyear).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
            const preweekendday = moment(startDayOfPrevyear).subtract(1, 'year').endOf('year').format('YYYY-MM-DD')

      
            ratioprevdata= await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });
      
        }
        else {
            tripss = await trip.find();
        }
        // console.log()

        if (tripstatus) {
            trips = await trip.find({ tripstatus: tripstatus }).populate('drivername').populate('truckinfo').populate('clientname')
            .populate('trailerinfo').sort({ tripstartdate: -1 }).exec();
        }else {
            trips = await trip.find()
            .populate('drivername')
            .populate('truckinfo')
            .populate('trailerinfo')
            .populate('clientname')
            .sort({ createdAt: -1 })  // Sort by createdAt (newest to oldest)
            .exec();
        }
        booktrips = await trip.find().populate('drivername').populate('truckinfo')
        .populate('trailerinfo').populate('clientname').sort({ tripstartdate: -1 }).exec();
    
        const plannedTripCount = tripss.filter(trip => trip.tripstatus == 0).length;
        const ongoingTripCount = tripss.filter(trip => trip.tripstatus == 1).length;
        const CompleteTripCount = tripss.filter(trip => trip.tripstatus == 2).length;
        const totalTripCount = plannedTripCount + ongoingTripCount + CompleteTripCount;




 
   // Calculate the total product rate for trips with tripstatus == 0
   const PendingProductRate = tripss
   .filter(trip => trip.tripstatus == 0)
   .reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
   

   
   // Calculate the total product rate for ongoing trip with tripstatus == 1
   const ongoingProductRate = tripss
   .filter(trip => trip.tripstatus == 1)
   .reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);

    
   // Calculate the total product rate for deleverd with tripstatus == 2
   const CompleteProductRate = tripss   
   .filter(trip => trip.tripstatus == 2)
   .reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);


   const totalProductRate  = PendingProductRate + ongoingProductRate + CompleteProductRate;
   



// ratio 
    
      

//   filter ratio count
let tripData = [];
if (tripweek || tripmonth || tripyear || tripstartdate || tripenddate ) {
    // Calculate ratios for filtered data
    const filtergetTripRatios = (trips) => {
      const plannedTrips = trips.filter(trip => trip.tripstatus == 0).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
      const ongoingTrips = trips.filter(trip => trip.tripstatus == 1).reduce((total, trip) => total + parseFloat((trip.productrate || "0").replace(/,/g, '')), 0);
      const completeTrips = trips.filter(trip => trip.tripstatus == 2).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
      const totalTrips = plannedTrips + ongoingTrips + completeTrips;
      
      return { plannedTrips, ongoingTrips, completeTrips, totalTrips };
    };
  
    const filtercalculateRatio = (current, previous) => {
      return previous === 0 ? 0 : (current / previous) * 100;
    };
  
    const filtercompareRatios = (currentRatios, prevRatios) => {
      const ratios = {};
      ['plannedTrips', 'ongoingTrips', 'completeTrips', 'totalTrips'].forEach(type => {
        ratios[type] = filtercalculateRatio(currentRatios[type], prevRatios[type]);
      });
      return ratios;
    };
  
    const filtercurrentRatios = filtergetTripRatios(tripss);
    const filterprevRatios = filtergetTripRatios(ratioprevdata);
    const filtertripRatios = filtercompareRatios(filtercurrentRatios, filterprevRatios);
  
     tripData = Object.keys(filtertripRatios).map(type => {
      const ratio = filtertripRatios[type].toFixed(2); // Format to 2 decimal places
      const formattedRatio = `${ratio}%`; // Format the ratio with percentage sign
      const ratiovalue = filtercurrentRatios[type] < filterprevRatios[type] ? 'Decrease' : 'Increase'; // Determine if it's a decrease or increase
    
      return {
        type: type,
        ratio: formattedRatio,
        value: ratiovalue
      };
    });
  
  } else {
    // Calculate ratios for monthly data
    const currentMonthtripsratio = await trip.find({
      $or: [
        { tripstartdate: { $gte: startOfMonth, $lte: endOfMonth } },
        { tripenddate: { $gte: startOfMonth, $lte: endOfMonth } }
      ]
    });
  
    const PrevtripmonthCountratio = await trip.find({
      $or: [
        { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
        { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
      ]
    });
  
    const getTripRatios = (trips) => {
      const plannedTrips = trips.filter(trip => trip.tripstatus == 0).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
      const ongoingTrips = trips.filter(trip => trip.tripstatus == 1).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
      const completeTrips = trips.filter(trip => trip.tripstatus == 2).reduce((total, trip) => total + parseFloat((trip.productrate || 0).replace(/,/g, '')), 0);
      const totalTrips = plannedTrips + ongoingTrips + completeTrips;
      console.log('ongoingTrips',ongoingTrips);
      return { plannedTrips, ongoingTrips, completeTrips, totalTrips };
    };
  
    const calculateRatio = (current, previous) => {
      return previous === 0 ? 0 : (current / previous) * 100;
    };
  
    const compareRatios = (currentRatios, prevRatios) => {
      const ratios = {};
      ['plannedTrips', 'ongoingTrips', 'completeTrips', 'totalTrips'].forEach(type => {
        ratios[type] = calculateRatio(currentRatios[type], prevRatios[type]);
      });
      return ratios;
    };
  
    const currentMonthRatios = getTripRatios(currentMonthtripsratio);
    const prevMonthRatios = getTripRatios(PrevtripmonthCountratio);
    const tripRatios = compareRatios(currentMonthRatios, prevMonthRatios);
  
     tripData = Object.keys(tripRatios).map(type => {
      const ratio = tripRatios[type].toFixed(2); // Format to 2 decimal places
      const formattedRatio = `${ratio}%`; // Format the ratio with percentage sign
      const ratiovalue = currentMonthRatios[type] < prevMonthRatios[type] ? 'Decrease' : 'Increase'; // Determine if it's a decrease or increase
    
      return {
        type: type,
        ratio: formattedRatio,
        value: ratiovalue
      };
    });
  
  }
  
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
            }).populate('clientname').exec();

       
            for (const trip of trips) {
                const driver = await Driver.findById(trip.drivername);
                const driverName = driver ? `${driver.firstname} ${driver.lastname}` : 'Unknown';

         
                allTrips.push({
                    tripstartdate: trip.tripstartdate,
                    tripenddate: trip.tripenddate,
                    driverid: trip.drivername, 

                    drivername: driverName, // Update to use driverName
                    clientname: trip.clientname.clientname,
                    color: trip.clientname.color,
                    stops: trip.stops
                });
            }

            // Find leaves associated with the current driver
            const leaves = await driverleave.find({
                driverid: driver._id // Replace `driverid` with your actual field name
            });

          

            for (const leave of leaves) {
                const driver = await Driver.findById(leave.driverid);
                const driverName = driver ? `${driver.firstname} ${driver.lastname}` : 'Unknown';

                allLeaves.push({
            
                    drivername: driverName,
                    leaveStartDate: leave.startdate,
                    leaveEndDate: leave.enddate,
                    driverid: leave.driverid,
                }); 
            }
        }

        // Calculate min and max dates
        const { minStartDate, maxEndDate } = calculateMinMaxDates(allTrips, allLeaves);

        // Return the result including min and max dates
        return {
            minStartDate,
            maxEndDate, 
            drivertrips: allTrips,
            leaves: allLeaves
        };
    } catch (error) {
        console.error('Error fetching drivers, trips, and leaves:', error);
    }
};

// Function to calculate min and max dates
function calculateMinMaxDates(drivertrips, leaves) {
    // const allStartDates = drivertrips.map(trip => new Date(trip.tripstartdate))
    //     .concat(leaves.map(leave => new Date(leave.leaveStartDate)));
    // const allEndDates = drivertrips.map(trip => new Date(trip.tripenddate))
    //     .concat(leaves.map(leave => new Date(leave.leaveEndDate)));

        const allTripStartDates = drivertrips.map(trip => new Date(trip.tripstartdate));
        const allTripEndDates = drivertrips.map(trip => new Date(trip.tripenddate));
        
        const allLeaveStartDates = leaves.map(leave => new Date(leave.leaveStartDate));
        const allLeaveEndDates = leaves.map(leave => new Date(leave.leaveEndDate));

        const hasTrips = allTripStartDates.length > 0 || allTripEndDates.length > 0;
    
        // // If there are trips, use trip dates; otherwise, use leave dates
 

// Combine both trip and leave dates if available
const startDates = [...allTripStartDates, ...allLeaveStartDates];
const endDates = [...allTripEndDates, ...allLeaveEndDates];

// Return null if no valid dates are found
if (startDates.length === 0 || endDates.length === 0) {
    return {
        minStartDate: null,
        maxEndDate: null
    };
}

// Calculate the smallest start date (current date - 3 days)
const currentDate = new Date(); 
const minStartDate = new Date(currentDate.setDate(currentDate.getDate() - 3));

// Reset the current date for maxEndDate calculation (reset to today)
const today = new Date();
const maxEndDate = new Date(today.setDate(today.getDate() + 7)); // current date + 7 days

return {
    minStartDate: minStartDate.toISOString().split('T')[0], // Format to YYYY-MM-DD
    maxEndDate: maxEndDate.toISOString().split('T')[0] // Format to YYYY-MM-DD
};


}

// Call the function to execute
getDriversTripsAndLeaves().then(result => {
    // console.log('Result:', result);
}); 

const result = await getDriversTripsAndLeaves();
const { minStartDate, maxEndDate ,drivertrips,leaves} = result;
 const startDate = new Date(minStartDate );
const endDate = new Date( maxEndDate );

// Initialize an array to hold date strings
let dateArray = [];

// Loop from startDate to endDate
for (let date = startDate; date <= endDate; date.setDate(date.getDate() + 1)) {
    // Format the date as YYYY-MM-DD
    dateArray.push(new Date(date).toISOString().split('T')[0]);
}

const getDriverTripsAndLeavesByDate = async () => {
    const result = await getDriversTripsAndLeaves();
    const { drivertrips, leaves } = result;

    // Create a dictionary to store driver data
    const driverData = {};

    // Helper function to add events to driver data
    const addEventToDriver = (driverId, drivername, startDate, endDate, clientName, type,stops,color) => {
// console.log(stops);

        if (!driverData[driverId]) {
            driverData[driverId] = { name: drivername, events: {} };
        }
    
   // Safely check if stops is defined and is an array
   let startcity = Array.isArray(stops) && stops.length > 0 ? stops[0].city : null;
   let startstate = Array.isArray(stops) && stops.length > 0 ? stops[0].state : null;
   let laststate = Array.isArray(stops) && stops.length > 0 ? stops[stops.length - 1].state : null;
   let lastcity = Array.isArray(stops) && stops.length > 0 ? stops[stops.length - 1].city : null;


        let currentDate = new Date(startDate);
        while (currentDate <= new Date(endDate)) {
            const dateString = currentDate.toISOString().split('T')[0];
            if (!driverData[driverId].events[dateString]) {
                driverData[driverId].events[dateString] = [];
            }
            driverData[driverId].events[dateString].push({ clientName,startDate,endDate, type,drivername ,startcity,
                startstate,laststate,lastcity,color
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
    };







    // Process trips
    for (const trip of drivertrips) {

        addEventToDriver(trip.driverid, trip.drivername, trip.tripstartdate, trip.tripenddate, trip.clientname, 'Trip',  trip.stops,trip.color);
    }

    // Process leaves
    for (const leave of leaves) {
        addEventToDriver(leave.driverid, leave.drivername, leave.leaveStartDate, leave.leaveEndDate, '', 'Leave');
    }

    return driverData;
};

const driverData = await getDriverTripsAndLeavesByDate();
        res.render("dashboard",{  dateArray,drivertrips,driverData,tripData,twoDaysAgo,pastyear,pastmonth,pastweek,
           driver,booktrips,user,trips,tripstatus,formatDate,plannedTripCount,totalProductRate,PendingProductRate,ongoingProductRate,CompleteProductRate,totalTripCount,CompleteTripCount,ongoingTripCount,message,error });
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
