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
    const tripdata = async (req, res) => {
      const filter = req.query.filter;
      let startDate, endDate;

      // Calculate date ranges based on the filter
      const todayDate = new Date();
      if (filter == 'lastweek') {
          startDate = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD');
          endDate = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD');
      } else if (filter == 'lastmonth') {
        console.log("everver");

          startDate = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD');
          endDate = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD');
      } else if (filter == 'lastyear') {
          startDate = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD');
          endDate = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD');
      } else {
          startDate = moment(todayDate).startOf('year').format('YYYY-MM-DD');
          endDate = moment(todayDate).endOf('year').format('YYYY-MM-DD');
      }


      const trips = await fetchTrips(startDate, endDate,filter); 
      
      const formattedTrips = formatTrips(trips, filter); 

      res.json({ formattedTrips, startDate, endDate });
  } 
  const fetchTrips = async (startDate, endDate,filter) => {
    try {
        // Fetch trips based on the date range
        const trips = await Trip.find({
          $or: [
            { tripstartdate: { $gte: startDate, $lte: endDate } },
            { tripenddate: { $gte: startDate, $lte: endDate } }
        ]
        
        }).exec();

        return trips;
    } catch (err) {
        console.error('Error fetching trips:', err);
        return [];
    }
};
console.log(fetchTrips);
const formatTrips = (trips, filter) => {
    let formattedTrips;

    if (filter == 'lastmonth') {
        // For yearly filter - Track monthly data
      

        formattedTrips = {
            ongoingOrders: new Array(31).fill(0),
            pendingOrders: new Array(31).fill(0),
            completeOrders: new Array(31).fill(0),
            totalOrders: new Array(31).fill(0),
        };
    } else if (filter == 'lastweek'){
         formattedTrips = {
            ongoingOrders: new Array(7).fill(0), // 7 days in a week
            pendingOrders: new Array(7).fill(0),
            completeOrders: new Array(7).fill(0),
            totalOrders: new Array(7).fill(0),
        };
    }else{
   
        // For weekly or monthly filter - Track daily data
        formattedTrips = {
            ongoingOrders: new Array(12).fill(0),
            pendingOrders: new Array(12).fill(0),
            completeOrders: new Array(12).fill(0),
            totalOrders: new Array(12).fill(0),
    
    }
    }

    trips.forEach(trip => {
     const start = moment(trip.tripstartdate);
        const end = moment(trip.tripenddate);
        const status = trip.tripstatus; 

        if (filter == 'lastmonth') {
                const dayIndex = start.date() - 1; // Get day index (0-based)
    
                if (status == 0) {
                    formattedTrips.pendingOrders[dayIndex]++;
                } else if (status == 1) {
                    formattedTrips.ongoingOrders[dayIndex]++;
                } else if (status == 2) {
                    formattedTrips.completeOrders[dayIndex]++;
                }
    
                formattedTrips.totalOrders[dayIndex]++;
                start.add(1, 'day'); // Move to the next day
         
             console.log(formattedTrips);
        } else if (filter == 'lastweek') {
            const today = moment();
            startOfWeek = moment(today).subtract(1, 'week').startOf('week').format('YYYY-MM-DD');
            endOfWeek = moment(today).subtract(1, 'week').endOf('week').format('YYYY-MM-DD');

            console.log(startOfWeek);
            console.log(endOfWeek);
            const tripStart = moment(trip.tripstartdate);
            const tripEnd = moment(trip.tripenddate).isAfter(tripStart) ? moment(trip.tripenddate) : tripStart;
            const status = trip.tripstatus; // Assuming 0: Pending, 1: Ongoing, 2: Complete
    
            // Process trips if they fall within the last week range
            if (tripStart.isBetween(startOfWeek, endOfWeek, 'day', '[]') || 
                tripEnd.isBetween(startOfWeek, endOfWeek, 'day', '[]') ||
                (tripStart.isBefore(startOfWeek) && tripEnd.isAfter(endOfWeek))) {
                    if (tripStart.isBetween(startOfWeek, endOfWeek, 'day', '[]')) {
                        const dayIndex = tripStart.day(); // Day of the week (0: Sunday, 1: Monday, ..., 6: Saturday)
    
                        // Increment counts based on status
                        if (status == 0) {
                            formattedTrips.pendingOrders[dayIndex]++;
                        } else if (status == 1) {
                            formattedTrips.ongoingOrders[dayIndex]++;
                        } else if (status == 2) {
                            formattedTrips.completeOrders[dayIndex]++;
                        }
    
                        formattedTrips.totalOrders[dayIndex]++;
                    }
                    tripStart.add(1, 'day'); // Move to the next day
                
            }
     
         console.log(formattedTrips);
        } else {
            // Default or other filters
            const month = start.month(); // Get month index (0-based)
            formattedTrips.totalOrders[month]++;
            if (status == 0) {
                formattedTrips.pendingOrders[month]++;
            } else if (status == 1) {
                formattedTrips.ongoingOrders[month]++;
            } else if (status == 2) {
                formattedTrips.completeOrders[month]++;
            }
        }
        
    });

    return formattedTrips;
     
}
module.exports = {
    tripdata
  };
