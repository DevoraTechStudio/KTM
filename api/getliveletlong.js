
const express = require('express');
const driverlocation = require('../model/Driverlocation');
const Driver = require('../model/Driver');
const trip = require('../model/Order');

const getliveletlong = async (req, res) => {

    const { tripid, driverid } = req.query;
console.log(tripid);
console.log(driverid);
    try {
        // Find the trip document using tripId and driverId
        const trip = await driverlocation.find({ tripid: tripid });

        console.log(trip);

        if (!trip) {
            return res.status(404).json({ error: 'Trip not found' });
        }

        // Respond with the latest latitude and longitude
        // res.json({
        //     latitude: trip.latitude,
        //     longitude: trip.longitude,
        // });

                 return res.status(201).json({
                    success: true,
                    message: 'Driver location created successfully',
                    driverLocation: trip
                });
    } catch (error) {
        console.error('Error fetching latest coordinates:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
}
module.exports = {
    getliveletlong
};