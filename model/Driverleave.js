const mongoose = require('mongoose');
const Schema = mongoose.Schema;



const driverleaveSchema = new mongoose.Schema({
    driverid: { type: String, required: true },
    startdate: { type: String, required: true },
    starttime: { type: String, required: false },
    enddate : { type: String, required: true },
    endtime : { type: String, required: false },
    reason : { type: String, required: true },

});

const driverleave = mongoose.model('driverleave', driverleaveSchema);
module.exports = driverleave;
