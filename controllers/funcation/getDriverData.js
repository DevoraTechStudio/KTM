// functions/getDriverData.js
const Driver = require('../../model/Driver');
const Trip = require('../../model/Order');
const DriverLeave = require('../../model/Driverleave');
// const DriverLeave = require('../../model/Driverleave');
const moment = require('moment');
const getDriversTripsAndLeaves = async () => {
    try {
        const drivers = await Driver.find();
        const allTrips = [];
        const allLeaves = [];

        for (const driver of drivers) {
          const startOfWeek = moment().startOf('week').toISOString();
const endOfWeek = moment().endOf('week').toISOString();

const trips = await Trip.find({
  drivername: driver._id,
  tripstatus: { $in: ['0', '1'] },
  createdAt: { $gte: startOfWeek, $lte: endOfWeek }
}).populate('clientname').exec();

            for (const trip of trips) {
                const driverName = `${driver.firstname} ${driver.lastname}`;
                allTrips.push({
                    tripstartdate: trip.tripstartdate,
                    tripenddate: trip.tripenddate,
                    driverid: trip.drivername,
                    drivername: driverName,
                    clientname: trip.clientname.clientname,
                    color: trip.clientname.color,
                    stops: trip.stops
                });
            }

            const leaves = await DriverLeave.find({
                driverid: driver._id
            });

            for (const leave of leaves) {
                const driverName = `${driver.firstname} ${driver.lastname}`;
                allLeaves.push({
                    drivername: driverName,
                    leaveStartDate: leave.startdate,
                    leaveEndDate: leave.enddate,
                    driverid: leave.driverid,
                });
            }
        }

        const { minStartDate, maxEndDate } = calculateMinMaxDates(allTrips, allLeaves);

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

function calculateMinMaxDates(drivertrips, leaves) {
    const allTripStartDates = drivertrips.map(trip => new Date(trip.tripstartdate));
    const allTripEndDates = drivertrips.map(trip => new Date(trip.tripenddate));

    const allLeaveStartDates = leaves.map(leave => new Date(leave.leaveStartDate));
    const allLeaveEndDates = leaves.map(leave => new Date(leave.leaveEndDate));

    const startDates = [...allTripStartDates, ...allLeaveStartDates];
    const endDates = [...allTripEndDates, ...allLeaveEndDates];

    if (startDates.length === 0 || endDates.length === 0) {
        return {
            minStartDate: null,
            maxEndDate: null
        };
    }

    const currentDate = new Date();
    const minStartDate = new Date(currentDate.setDate(currentDate.getDate() - 3));

    const today = new Date();
    const maxEndDate = new Date(today.setDate(today.getDate() + 7));

    return {
        minStartDate: minStartDate.toISOString().split('T')[0],
        maxEndDate: maxEndDate.toISOString().split('T')[0]
    };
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
module.exports = { getDriverTripsAndLeavesByDate };
