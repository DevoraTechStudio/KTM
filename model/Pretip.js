const mongoose = require('mongoose');
const Schema = mongoose.Schema;



const starttripSchema = new mongoose.Schema({



    odometer:{ type: String, required: false },

    tripstarttemperature:{ type: String, required: false },

    type:{ type: String, required: false },

    odometerimg:{ type: String, required: false }


});

const starttrip = mongoose.model('starttrip', starttripSchema);
module.exports = starttrip;
