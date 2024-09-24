const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
    fromid: { type: String, required: false },
    fromidname: { type: String, required: false },
    toid: { type: String, required: false },
    message: { type: String, required: false },
    type: { type: String, required: false },
    fromidimg: { type: String, required: false },
    createdAt: { type: Date, default: Date.now } ,
    read: { type: String, required: false },
});

const Notification = mongoose.model('Notification', NotificationSchema); 

module.exports = Notification;
