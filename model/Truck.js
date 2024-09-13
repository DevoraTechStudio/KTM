const mongoose = require('mongoose');

const TruckSchema = new mongoose.Schema({
    truckmake: { type: String, required: true },
    truckmodel: { type: String, required: true },
    truckyear: { type: String, required: true },
    truckplatenumber: { type: String, required: true },
    truckvin: { type: Number, required: true },
    truckodometer: { type: Number, required: true },
    truckregistration: { type: String, required: true },
    truckinsurance: { type: String, required: true },
    truckdotinspection: { type: String, required: true },
    truckfmsca: { type: String, required: true },
    truckiftalicense: { type: String, required: true },
    truckucrregistration: { type: String, required: true },
    truckkentucky: { type: String, required: true },
    trucknewyorksticker: { type: String, required: true },
    truckconnecticut: { type: String, required: true },
    trucknewmexico: { type: String, required: true },
    truckscac: { type: String, required: true },
    truckboc: { type: String, required: true },
    truckeldmanual: { type: String, required: true },
    truck2290: { type: String, required: true },
    truckmcs: { type: String, required: true },
    truckregistrationexpiry: { type: String, required: true },
    truckinsuranceexpiry: { type: String, required: true },
    truckdotinspectionexpiry: { type: String, required: true },
    truckfmscaexpiry: { type: String, required: true },
    truckiftalicenseexpiry: { type: String, required: true },
    truckucrregistrationexpiry: { type: String, required: true },
    truckkentuckyexpiry: { type: String, required: true },
    trucknewyorkstickerexpiry: { type: String, required: true },
    truckconnecticutexpiry: { type: String, required: true },
    trucknewmexicoexpiry: { type: String, required: true },
    truckscacexpiry: { type: String, required: true },
    truckbocexpiry: { type: String, required: true },
    truckeldmanualexpiry: { type: String, required: true },
    truck2290expiry: { type: String, required: true },
    truckmcsexpiry: { type: String, required: true },
    truckId: { type: String, required: true },
    asign: { type: String,required: false  },
    driverid: { type: String,required: false  },
    existingtruckinfo: { type: String,required: false  },

});

const Truck = mongoose.model('Truck', TruckSchema);

module.exports = Truck;
