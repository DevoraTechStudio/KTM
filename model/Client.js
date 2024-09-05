const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
    clientname: { type: String, required: true },
    clienttype: { type: String, required: true },
    invoicetemplates: { type: String, required: false },
    profile: { type: String, required: false },
    color: { type: String, required: false },
});

const Client = mongoose.model('Client', ClientSchema); 

module.exports = Client;
