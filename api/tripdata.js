const express = require('express');
const router = express.Router();
const moment = require('moment');

const Trip = require('../model/Order'); // Adjust the path according to your project structure
const formatDate = (date) => {
    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(date));
};
// Define the route to get trip data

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
console.log(startDate);
console.log(endDate);
      // Fetch data based on the calculated dates
      const trips = await fetchTrips(startDate, endDate); // Replace with your data fetching logic
console.log(trips);
      // Format data for the chart
      const formattedTrips = formatTrips(trips); // Replace with your formatting logic

      res.json({ formattedTrips, startDate, endDate });
  } 
  const fetchTrips = async (startDate, endDate) => {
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
const formatTrips = (trips) => {
  const formattedTrips = {
      ongoingOrders: new Array(12).fill(0),
      pendingOrders: new Array(12).fill(0),
      completeOrders: new Array(12).fill(0),
      totalOrders: new Array(12).fill(0),
  };

  trips.forEach(trip => {
      const month = moment(trip.tripstartdate).month(); // Get month index (0-based)
      console.log(month);
      const status = trip.tripstatus; // Assuming 0: Pending, 1: Ongoing, 2: Complete

      if (status == 0) {
          formattedTrips.pendingOrders[month]++;
      } else if (status == 1) {
          formattedTrips.ongoingOrders[month]++;
      } else if (status == 2) {
          formattedTrips.completeOrders[month]++;
      }

      formattedTrips.totalOrders[month]++;
  });

  return formattedTrips;
};
     

module.exports = {
    tripdata
  };
