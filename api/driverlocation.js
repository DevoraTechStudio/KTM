
const express = require('express');
const driverlocation = require('../model/Driverlocation');
const Driver = require('../model/Driver');
const trips = require('../model/Order');
const driverfirstletlong = require('../model/Driverfirstletlong');


const driverlocations = async (req, res) => {
    try {
    
        const { token, tripid, driverid, latitude, longitude} = req.body;
        if (!tripid || !driverid ) {
            return res.status(200).json({ success: false, message: 'All Filed Are Required' });
        }
        const driver = await Driver.findOne({ _id : driverid });
        // console.log(driver);
        if (!driver) {
            return res.status(200).json({ success: false, message: 'driver not found' });
        }
        if (token !== driver.verifytoken) {
         return  res.status(200).json({success: false , message: 'Unauthorized: Invalid token'});
     }
    
        const trip = await driverlocation.findOne({ tripid : tripid , driverid : driverid});
        if (!trip) {
            // If the trip does not exist, create a new driver location
            const newDriverLocation = new driverlocation({
                tripid,
                driverid,
                latitude,
                longitude,
                updatedAt: new Date()
            });

            // Save the new driver location to the database
            const savedDriverLocation = await newDriverLocation.save();

            const currenttrips = await trips.findOne({
                _id: tripid,
                drivername: driverid
            });

            const stoplatitude = currenttrips.stops[0].latitude;
            const stoplongitude = currenttrips.stops[0].longitude;
            const DriverfirstLocation = new driverfirstletlong({
                tripid,
                driverid,
                driverlatitude :latitude,
                driverlongitude :longitude,
                firststoplatitude :stoplatitude,
                firststoplongitude :stoplongitude,
                updatedAt: new Date()
            });

            // Save the new driver location to the database
            const saveDriverfirstLocation = await DriverfirstLocation.save();





            if (savedDriverLocation) {
                return res.status(201).json({
                    success: true,
                    message: 'Driver location created successfully',
                    driverLocation: savedDriverLocation
                });
            }
        } else {
            // If t
               console.log("hello");


                // Define the update fields
        const updatelatlong = {
            latitude: latitude,
            longitude: longitude
        };
          // Update the driver location based on tripid and driverid
          const updatedDriverLocation = await driverlocation.findOneAndUpdate(
            { tripid, driverid }, // Query object to find the document
            updatelatlong, // Fields to update
            { new: true, runValidators: true } // Option to return the updated document and validate
        );
// console.log(updatedDriverLocation);
        if (!updatedDriverLocation) {
            return res.status(404).json({ success: false, message: 'Driver location not found' });
        }
          
           
        res.status(200).json({
            success: true,
            message: 'Driver location updated successfully',
            // driverLocation: updatedDriverLocation
        });
     
        }

      } catch (error) {
        res.status(400).json({ error });
      }
};


module.exports = {
    driverlocations
  };
  