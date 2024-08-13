const mongoose = require('mongoose');
const Schema = mongoose.Schema;



const driverlocationSchema = new mongoose.Schema({
    tripid: { type: String, required: true },
    driverid: { type: String, required: true },
    latitude: { type: String, required: false },
    longitude : { type: String, required: false },
    updatedAt: { type: Date, default: Date.now },
});

const driverlocation = mongoose.model('driverlocation', driverlocationSchema);
module.exports = driverlocation;
