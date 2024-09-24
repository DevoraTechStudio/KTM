
const Notification = require('../../model/Notifications');

const getNotificationMessage = async (fromid, toid, message, type, time, fromidimg) => {
    const Notifications = new Notification({
        fromid,
        toid,
        message,
        type,
        time,
        fromidimg,
    });

    // Save the notification record
    await Notifications.save();
};
module.exports = { getNotificationMessage };