const mongoose = require('mongoose');
const Schema = mongoose.Schema;



const driverleaveSchema = new mongoose.Schema({
    driverid: { type: String, required: true },
    startdate: { type: String, required: false },
    enddate : { type: String, required: false },

});

const driverleave = mongoose.model('driverleave', driverleaveSchema);
module.exports = driverleave;
