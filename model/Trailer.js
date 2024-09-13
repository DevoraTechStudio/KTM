const mongoose = require('mongoose');

const TrailerSchema = new mongoose.Schema({
    trailermake: { type: String, required: true },
    trailermodel: { type: String, required: true },
    traileryear: { type: String, required: true },
    trailerplatenumber: { type: String, required: true },
    trailervin: { type: Number, required: true },
    trailerregistration: { type: String, required: true },
    trailerinsurance: { type: String, required: true },
    trailerdotinspection: { type: String, required: true },
    trailerregistrationexpiry: { type: String, required: true },
    trailerinsuranceexpiry: { type: String, required: true },
    trailerdotinspectionexpiry: { type: String, required: true },
    trailertype: { type: String, required: true },
    TrailerId: { type: String,  required: true },
    asign: { type: String,required: false  },
    driverid: { type: String,required: false  },
    existingtrailerinfo: { type: String,required: false  },
    


});

const Trailer = mongoose.model('Trailer', TrailerSchema);

module.exports = Trailer;
