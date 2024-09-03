const mongoose = require('mongoose');
const DriverSchema = new mongoose.Schema({
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    countery: { type: String, required: false },
    phonenumber: { type: Number, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    driveraddress: { type: String, required: true },
    driverimg: { type: String, required: true },
    driverbirthdate: { type: String, required: true },
    driverhiredate: { type: String, required: true },
    leaseagreement: { type: String, required: true },
    truckinfo: { type: String, required: false, ref: 'Truck'},
    trailerinfo: { type: String, required: false, ref: 'Trailer' },
    leaseagreementexpiry: { type: String, required: true },
    rulesandregulation: { type: String, required: true },
    rulesandregulationexpiry: { type: String, required: true },
    insurance: { type: String, required: true },
    insuranceexpiry: { type: String, required: true },
    drugtest: { type: String, required: true },
    drugtestexpiry: { type: String, required: true },
    driverfrontside: { type: String, required: true },
    driverfrontsideexpiry: { type: String, required: true },
    driverbackside: { type: String, required: true },
    driverbacksideexpiry: { type: String, required: true },
    dotmedical: { type: String, required: true },
    dotmedicalexpiry: { type: String, required: true },
    substances: { type: String, required: false },
    substancesexpiry: { type: String, required: false },
    driverid: { type: String, unique: true },
    active: { type: Number, required: true },
    leave: { type: Number, required: true },
    verifytoken: { type: String, required: false },
});

const Driver = mongoose.model('Driver', DriverSchema); 

module.exports = Driver;
