const mongoose = require('mongoose');
const Schema = mongoose.Schema;



const driverfirstletlongSchema = new mongoose.Schema({
    tripid: { type: String, required: true },
    driverid: { type: String, required: true },
    driverlatitude: { type: String, required: false },
    driverlongitude : { type: String, required: false },
   firststoplatitude: { type: String, required: false },
   firststoplongitude : { type: String, required: false },
    updatedAt: { type: Date, default: Date.now },
});

const driverfirstletlong = mongoose.model('driverfirstletlong', driverfirstletlongSchema);
module.exports = driverfirstletlong;
