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
    //     booked,panding =0 
    // en-route=1
    // belivered=2
    // Cancelled =6
    try {
        const filter = req.query.filter;
        
        let startDate, endDate;
        // Calculate date ranges based on the filter
        const todayDate = new Date();
        if (filter === 'lastweek') {
            
            const startDate = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
            const endDate = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
        //   startDate = new Date(today.setDate(today.getDate() - 7));
        //   endDate = new Date();
        console.log(startDate);

        } else if (filter === 'lastyear') {
            
            const startDate = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
            const endDate = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD')
        } else if (filter === 'lastmonth') {
            
            const startDate = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
            const endDate = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
        
        } else {
          // Default to current year if no valid filter is provided
          startDate = new Date(todayDate.getFullYear(), 0, 1);
          endDate = new Date(todayDate.getFullYear(), 11, 31);
        }
  


        let groupBy;
        if (filter === 'lastweek') {
            groupBy = { $week: "$tripstartdate" }; // Group by week of the year
        } else if (filter === 'lastyear') {
            groupBy = { $month: "$tripstartdate" }; // Group by month of the year
        } else {
            groupBy = { $month: "$tripstartdate" }; // Default to grouping by month
        }
        const trips = await Trip.aggregate([
          {
            $addFields: {
              tripstartdate: {
                $dateFromString: { dateString: "$tripstartdate" }
              }
            }
          },
          {
            $match: {
                tripstartdate: { $gte: startDate , $lte: endDate }
              }
          },
     
          {
            $group: {
                _id: groupBy,
              _id: { $month: "$tripstartdate" },
              ongoing: { $sum: { $cond: [{ $eq: ["$tripstatus", "1"] }, 1, 0] } },
              pending: { $sum: { $cond: [{ $eq: ["$tripstatus", "0"] }, 1, 0] } },
              complete: { $sum: { $cond: [{ $eq: ["$tripstatus", "2"] }, 1, 0] } },
            }
          },
          {
            $sort: { "_id": 1 }
          }
        ]);
    // console.log(trips);
        const formattedTrips = {
          ongoingOrders: new Array(12).fill(0),
          pendingOrders: new Array(12).fill(0),
          completeOrders: new Array(12).fill(0),
          totalOrders: new Array(12).fill(0),
        };
    
        trips.forEach(trip => {
          const monthIndex = trip._id - 1;
          formattedTrips.ongoingOrders[monthIndex] = trip.ongoing;
          formattedTrips.pendingOrders[monthIndex] = trip.pending;
          formattedTrips.completeOrders[monthIndex] = trip.complete;
          formattedTrips.totalOrders[monthIndex] = trip.ongoing + trip.pending + trip.complete;
        });
    
        res.json(formattedTrips);
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal Server Error' });
      }
    };
     

module.exports = {
    tripdata
  };
