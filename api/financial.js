
const trip = require('../model/Order');
const Driver = require('../model/Driver');
const moment = require('moment');
const Client = require('../model/Client')
const axios = require('axios');
const driverfirstletlong = require('../model/Driverfirstletlong');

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

        const startOfMonth = moment(todayDate).startOf('month').format('YYYY-MM-DD');
        const endOfMonth = moment(todayDate).endOf('month').format('YYYY-MM-DD');

        const startDayOfPrevmonth = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
        const lastDayOfPrevmonth = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')

        if (filter == 'lastweek') {
            startDate = moment(todayDate).subtract(1, 'week').startOf('week').format('YYYY-MM-DD');
            endDate = moment(todayDate).subtract(1, 'week').endOf('week').format('YYYY-MM-DD');


            const prevweekstartday = moment(startDayOfPrevWeek).subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
            const preweekendday = moment(lastDayOfPrevWeek).subtract(1, 'week').endOf('week').format('YYYY-MM-DD')

            ratioprevdata = await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });



        } else if (filter == 'lastmonth') {
            console.log("everver");

            startDate = moment(todayDate).subtract(1, 'month').startOf('month').format('YYYY-MM-DD');
            endDate = moment(todayDate).subtract(1, 'month').endOf('month').format('YYYY-MM-DD');

            const prevweekstartday = moment(startDayOfPrevmonth).subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
            const preweekendday = moment(startDayOfPrevmonth).subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
            ratioprevdata = await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });



        } else if (filter == 'lastyear') {
            startDate = moment(todayDate).subtract(1, 'year').startOf('year').format('YYYY-MM-DD');
            endDate = moment(todayDate).subtract(1, 'year').endOf('year').format('YYYY-MM-DD');


            const prevweekstartday = moment(startDayOfPrevyear).subtract(1, 'year').startOf('year').format('YYYY-MM-DD')
            const preweekendday = moment(startDayOfPrevyear).subtract(1, 'year').endOf('year').format('YYYY-MM-DD')


            ratioprevdata = await trip.find({
                $or: [
                    { tripstartdate: { $gte: prevweekstartday, $lte: preweekendday } },
                    { tripenddate: { $gte: prevweekstartday, $lte: preweekendday } }
                ]
            });




        }

        // get client income 
        let drivertrips;
        let emptydrivertrips;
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


        // Calculate total product rate
        const totalProductRate = drivertrips.reduce((total, trip) => {
            const productRate = parseFloat(trip.productrate) || 0; // Ensure to parse product rates
            const commission = productRate * 0.08; // Calculate 8% commission
            return total + (productRate - commission); // Subtract commission from product rate
        }, 0);


        const totleincome = parseFloat(totalProductRate.toFixed(2));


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


        let totleincomeratio = [];
        if (filter == 'lastweek' || filter == 'lastmonth' || filter == 'lastyear') {
            // Calculate ratios for filtered data
            const filtergetTripRatios = (drivertrips) => {


                const totalincomeratio = drivertrips.reduce((total, trip) => {
                    const productRate = parseFloat(trip.productrate) || 0; // Ensure to parse product rates
                    const commission = productRate * 0.08; // Calculate 8% commission
                    return total + (productRate - commission); // Subtract commission from product rate
                }, 0);

                return { totalincomeratio };
            };

            const filtercalculateRatio = (current, previous) => {
                return previous === 0 ? 0 : (current / previous) * 100;
            };

            const filtercompareRatios = (currentRatios, prevRatios) => {
                const ratios = {};
                const type = 'totalincomeratio';
                ratios[type] = filtercalculateRatio(currentRatios[type], prevRatios[type]);
                return ratios;
            };

            const filtercurrentRatios = filtergetTripRatios(drivertrips);
            const filterprevRatios = filtergetTripRatios(ratioprevdata);

            const filtertripRatios = filtercompareRatios(filtercurrentRatios, filterprevRatios);

            totleincomeratio = Object.keys(filtertripRatios).map(type => {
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
                drivername: driverid,
                tripstatus: 2,
                $or: [
                    { tripstartdate: { $gte: startOfMonth, $lte: endOfMonth } },
                    { tripenddate: { $gte: startOfMonth, $lte: endOfMonth } }
                ]
            });

            const PrevtripmonthCountratio = await trip.find({
                drivername: driverid,
                tripstatus: 2,
                $or: [
                    { tripstartdate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } },
                    { tripenddate: { $gte: startDayOfPrevmonth, $lte: lastDayOfPrevmonth } }
                ]
            });

            const getTripRatios = (drivertrips) => {

                const totalincomeratio = drivertrips.reduce((total, trip) => {
                    const productRate = parseFloat(trip.productrate) || 0; // Ensure to parse product rates
                    const commission = productRate * 0.08; // Calculate 8% commission
                    return total + (productRate - commission); // Subtract commission from product rate
                }, 0);
                return { totalincomeratio };
            };


            const calculateRatio = (current, previous) => {
                return previous === 0 ? 0 : (current / previous) * 100;
            };
            const compareRatios = (currentRatios, prevRatios) => {
                const ratios = {};

                const type = 'totalincomeratio';


                ratios[type] = calculateRatio(currentRatios[type], prevRatios[type]);
                return ratios;
            };

            const currentMonthRatios = getTripRatios(currentMonthtripsratio);
            const prevMonthRatios = getTripRatios(PrevtripmonthCountratio);

            const tripRatios = compareRatios(currentMonthRatios, prevMonthRatios);
            totleincomeratio = Object.keys(tripRatios).map(type => {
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
        // async function getDistanceBetweenTwoStops(origin, destination) {
        //     const google = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBr-ImSqdhSxrsVBH9RTOdS4q2dZsWg9L8&libraries=places`;
        
        //     return new Promise((resolve, reject) => {
        //         const script = document.createElement('script');
        //         script.src = google + '&callback=initialize';
        //         document.head.appendChild(script);
        
        //         script.onload = () => {
        //             const service = new google.maps.DistanceMatrixService();
        
        //             service.getDistanceMatrix({
        //                 origins: [new google.maps.LatLng(origin.latitude, origin.longitude)],
        //                 destinations: [new google.maps.LatLng(destination.latitude, destination.longitude)],
        //                 travelMode: 'DRIVING',
        //                 unitSystem: google.maps.UnitSystem.METRIC,
        //             }, (response, status) => {
        //                 if (status === 'OK') {
        //                     const distance = response.rows[0].elements[0].distance;
        //                     const distanceInKm = distance.value / 1000;
        //                     resolve(distanceInKm);
        //                 } else {
        //                     reject(new Error(`Failed to fetch distance: ${status}`));
        //                 }
        //             });
        //         };
        
        //         script.onerror = () => {
        //             reject(new Error('Failed to load Google Maps API script'));
        //         };
        //     });
        // }

 


        // Calculate total distance for all trips in kilometers
        let totalDistanceKm = 0;
        let fulltotalDistanceKm = 0;
        let emptytotalDistanceKm = 0;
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



    //  full count 

        for (const trip of drivertrips) {
            const stops = trip.stops; // Assuming 'stops' is an array of { latitude, longitude, stoptype } objects
        
            // Initialize arrays for pickup and delivery
            const pickups = [];
            const deliveries = [];
            let firstPickup; // Declare with let so it can be assigned conditionally
            let lastDelivery;
        
            // Loop through the stops and categorize them
            for (let i = 0; i < stops.length; i++) {
                const stop = stops[i];
        
                // Assuming stop.stoptype is defined as 'pickup' or 'delivery'
                if (stop.stoptype === 'pickup') {
                    pickups.push(stop);
                } else if (stop.stoptype === 'delivery') {
                    deliveries.push(stop);
                }
            }
        
            // Get the first pickup and the last delivery after categorizing
            if (pickups.length > 0) {
                firstPickup = pickups[0]; // Assign the first pickup
            }
            if (deliveries.length > 0) {
                lastDelivery = deliveries[deliveries.length - 1]; // Assign the last delivery
            }
        
            // Calculate the distance only if both first pickup and last delivery exist
            if (firstPickup && lastDelivery) {
                const distanceKm = await getDistanceBetweenTwoStops(firstPickup, lastDelivery);
                
                // Log the distance for this trip
                
                // Add this distance to the full total distance
                fulltotalDistanceKm += distanceKm;
            }
        }
        

        // empty count 
      
        for (const trip of drivertrips) {
        
        
            const emptytrip = await driverfirstletlong.find({
                tripid: trip._id, // Use trip._id instead of drivertrips._id
            });
        
            // Check if emptytrip has any results
            if (emptytrip.length > 0) {
                const currentTrip = emptytrip[0]; // Get the first element
        
                const drivercurentletlong = {
                    latitude: currentTrip.driverlatitude, // Ensure you access the properties from currentTrip
                    longitude: currentTrip.driverlongitude
                };
                const friststopletlong = {
                    latitude: currentTrip.firststoplatitude,
                    longitude: currentTrip.firststoplongitude
                };
                const distanceKm = await getDistanceBetweenTwoStops(drivercurentletlong, friststopletlong);
                emptytotalDistanceKm += distanceKm;
            } 
        }


        // Calculate miles after the loop
        const conversionFactor = 0.621371;
        totalMile = totalDistanceKm * conversionFactor;
        totalfullMile = fulltotalDistanceKm * conversionFactor;
        totalemptyMile = emptytotalDistanceKm * conversionFactor;
        const AverageRate = ktmtotleincome / totalMile;


        // full count 


        return res.status(200).json({
            success: true,
            message: 'Successfully found trips',
            tripsclient,
            MilesDriven: totalMile,
            AverageRate: AverageRate,
            totleincome: totleincome,
            totleincomeratio: totleincomeratio,
            totalfullMile: totalfullMile,
            totalemptyMile: totalemptyMile,
        });


    } catch (updateError) {
        console.error(updateError);
        res.status(500).json({ success: false, message: 'Error updating trip', error: updateError });
    }

}



module.exports = {
    financial,
};
