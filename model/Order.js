const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Define a sub-schema for stops
const stopSchema = new Schema({
    stoptype: { type: String, required: true },
    stopadress: { type: String, required: false },
    latitude: { type: String, required: false },
    longitude: { type: String, required: false },
    city: { type: String, required: false },
    state: { type: String, required: false },
    appointmenttime: { type: String, required: true },
    customername: { type: String, required: true },
    notes: { type: String, required: false },
    stopdatetime: { type: String, required: false } ,
    contactname: { type: String, required: false },
    conatctphone: { type: String, required: false },
    contactemail: { type: String, required: false },
    chekindate: { type: String, required: false },
    checkintime: { type: String, required: false },
    checkouttime: { type: String, required: false },
    checkoutdate: { type: String, required: false },
    traileropenphoto: { type: [String], required: false }, // Changed to array
    billandingdes: { type: String, required: false },
    billandingphoto: { type: [String], required: false }, // Changed to array
    lumperfeedes: { type: String, required: false },
    lumperfeephoto: { type: [String], required: false }, // Changed to array
    deliveryaddressid: { type: String, required: false },
    status: { type: String, required: false },
    tripstarttemperature:{ type: String, required: false },
    type:{ type: String, required: false },
    cancle:{ type: String, required: false },
    canclereason:{ type: String, required: false },
});

const tenderimgSchema = new Schema({
    tenderimg: { type: String, required: false }
});
const tendersheetSchema = new Schema({
    tendersheet: { type: String, required: false }
});
const deliveryproofSchema = new Schema({
    deliveryproof: { type: String, required: false }
});

const lumperfeeSchema = new Schema({
    lumperfee: { type: String, required: false }
});


const extradocSchema = new Schema({
    extradoc: { type: String, required: false }
});
const tripexpensesSchema = new Schema({
    expensename: { type: String, required: false },
    expenseprice: { type: String, required: false },
    description: { type: String, required: false },
    tripexpenses: { type: String, required: false },
});
const tripSchema = new mongoose.Schema({
    clientname: { type: String, required: false,ref: 'Client'},
    productrate: { type: String, required: true },
    linerate: { type: String, required: false },
    detention: { type: String, required: false },
    fule: { type: String, required: false },
    temperature: { type: String, required: false },
    temptype: { type: String, required: false },
    temperaturetime: { type: String, required: false },
    tenderconfirmation: { type: String, required: true }, 
    tenderimg: [tenderimgSchema],
    tendersheet: [tendersheetSchema],
    deliveryproof: [deliveryproofSchema],
    lumperfee: [lumperfeeSchema],
    extradoc: [extradocSchema],
    tripexpenses: [tripexpensesSchema],

    truckinfo: { type: String, required: false,ref: 'Truck' },
    trailerinfo: { type: String, required: false,ref: 'Trailer' },
    drivername: { type: String, required: false, ref: 'Driver' }, 
    ordernumber: { type: String, required: false }, 
    ponumber: { type: String, required: false }, 
    // drivername: { type: Schema.Types.ObjectId, ref: 'Driver' },
    tripenddate: { type: String, required: true },
    tripstartdate: { type: String, required: true },
    stops: [stopSchema],
    uniquetripid: { type: String, required: true },
    tripstatus:{ type: String, required: false },


    odometer:{ type: String, required: false },

    
    tripsettime:{ type: String, required: false },

 
    manager:{ type: String, required: false ,ref: 'User'},
    odometerimg:{ type: String, required: false },


}, { timestamps: true });

const Trip = mongoose.model('Trip', tripSchema);
module.exports = Trip;
