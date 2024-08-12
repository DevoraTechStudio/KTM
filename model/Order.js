const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define a sub-schema for stops
const stopSchema = new Schema({
    stoptype: { type: String, required: true },
    stopadress: { type: String, required: true },
    appointmenttime: { type: String, required: true },
    customername: { type: String, required: true },
    notes: { type: String, required: true },
    stopdatetime: { type: String, required: true } 
});

const tenderimgSchema = new Schema({
    tenderimg: { type: String, required: false }
});
const tripSchema = new mongoose.Schema({
    clientname: { type: String, required: true },
    productrate: { type: String, required: true },
    linerate: { type: String, required: false },
    detention: { type: String, required: false },
    fule: { type: String, required: false },
    temperature: { type: String, required: false },
    temptype: { type: String, required: false },
    temperaturetime: { type: String, required: false },
    tenderconfirmation: { type: String, required: true },
    tenderimg: [tenderimgSchema],

    truckinfo: { type: String, required: true,ref: 'Truck' },
    trailerinfo: { type: String, required: true,ref: 'Trailer' },
    drivername: { type: String, required: true, ref: 'Driver' },
    // drivername: { type: Schema.Types.ObjectId, ref: 'Driver' },
    tripenddate: { type: String, required: true },
    tripstartdate: { type: String, required: true },
    stops: [stopSchema],
    uniquetripid: { type: String, unique: true },
    tripstatus:{ type: String, required: false },


    odometer:{ type: String, required: false },

    tripstarttemperature:{ type: String, required: false },
    tripsettime:{ type: String, required: false },

    type:{ type: String, required: false },

    odometerimg:{ type: String, required: false }


});

const Trip = mongoose.model('Trip', tripSchema);
module.exports = Trip;
