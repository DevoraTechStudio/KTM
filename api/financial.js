
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const Client = require('../model/Client')
const axios = require('axios');

const financial = async (req, res) => {
    try {
        const { token, driverid, } = req.body;
        // Verify the token
        const driver = await Driver.findOne({ _id: driverid });
        if (!driver) {
            return res.status(200).json({ success: false, message: 'driver not found' });
        }
        if (token !== driver.verifytoken) {
            return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
        }






        const filter = req.body.filter;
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
        }

        // get client income 


        // totle earnings 
        // find driver in rout trip
        let drivertrips;
        if (filter && startDate && endDate) {
            // Fetch trips for the current client where tripstatus is 2 and within the date range
            drivertrips = await trip.find({
                drivername: driverid,
                tripstatus: 2,
                $or: [
                    { tripstartdate: { $gte: startDate, $lte: endDate } },
                    { tripenddate: { $gte: startDate, $lte: endDate } }
                ]
            });
        } else {
            drivertrips = await trip.find({
                drivername: driverid,
                tripstatus: 2
            });
        }

        const ktmtotleincome = drivertrips.reduce((total, trip) => {
            return total + parseFloat(trip.productrate || 0); // Adding productrate, defaulting to 0 if undefined
        }, 0);


        // client income 

        const clients = await Client.find(); // Fetch all clients
        let tripsclient = []; // Initialize an array to store trips across clients

        for (const client of clients) {
            // Fetch trips for the current client where tripstatus is 2
            let clientTrips = [];

            if (filter && startDate && endDate) {
                // Fetch trips for the current client where tripstatus is 2 and within the date range
                clientTrips = await trip.find({
                    clientname: client._id,
                    drivername: driverid,
                    tripstatus: 2,
                    $or: [
                        { tripstartdate: { $gte: startDate, $lte: endDate } },
                        { tripenddate: { $gte: startDate, $lte: endDate } }
                    ]
                });
            } else {
                clientTrips = await trip.find({
                    clientname: client._id,
                    drivername: driverid,
                    tripstatus: 2
                });
            }

            if (clientTrips.length > 0) { // Check if there are trips
                // Calculate the total productRate for the client
                const totalProductRate = clientTrips.reduce((total, trip) => total + parseFloat(trip.productrate || 0), 0);
                const totalincome = totalProductRate * 100 / ktmtotleincome;

                tripsclient.push({
                    clientName: client.clientname,
                    clientcolor: client.color,
                    totalProductRate: totalincome // Add total productRate to the client data
                });


            }


        }




        // find mail 
        // Function to get distance between two locations using Google Distance Matrix API
        async function getDistanceBetweenTwoStops(origin, destination) {
            const apiKey = 'AIzaSyBr-ImSqdhSxrsVBH9RTOdS4q2dZsWg9L8'; // Replace with your Google API Key
            const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${origin.latitude},${origin.longitude}&destinations=${destination.latitude},${destination.longitude}&key=${apiKey}`;

            try {
                const response = await axios.get(url);

                // Ensure the response contains valid data
                if (response.data.rows && response.data.rows[0].elements[0].status === 'OK') {
                    const distance = response.data.rows[0].elements[0].distance.value; // Distance in meters
                    return distance / 1000; // Return distance in kilometers
                } else {
                    console.error('No valid distance data found.');
                    return 0;
                }
            } catch (error) {
                console.error('Error fetching distance from Google:', error);
                throw error;
            }
        }

        // Calculate total distance for all trips in kilometers
        let totalDistanceKm = 0;
        let totalMile = 0;
        
        for (const trip of drivertrips) {
            const stops = trip.stops; // Assuming 'stops' is an array of { latitude, longitude } objects
            if (stops.length < 2) continue; // Need at least 2 stops to calculate distance
        
            // Loop through consecutive stops and calculate distance
            for (let i = 0; i < stops.length - 1; i++) {
                const origin = stops[i];
                const destination = stops[i + 1];
        
                // Get the distance between two consecutive stops
                const distanceKm = await getDistanceBetweenTwoStops(origin, destination);
                totalDistanceKm += distanceKm;
            }
        
        }
        
        // Calculate miles after the loop
        const conversionFactor = 0.621371;
        totalMile = totalDistanceKm * conversionFactor;
        const AverageRate =  ktmtotleincome /  totalMile;
        return res.status(200).json({
            success: true,
            message: 'Successfully found trips',
            tripsclient,
            MilesDriven: totalMile,
            AverageRate: AverageRate
        });


    } catch (updateError) {
        console.error(updateError);
        res.status(500).json({ success: false, message: 'Error updating trip', error: updateError });
    }

}



module.exports = {
    financial,
};
