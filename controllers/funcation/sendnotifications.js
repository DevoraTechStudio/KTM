const admin = require('firebase-admin');
const Driver = require('../../model/Driver');
const path = require('path');

// Load your service account JSON file
const serviceAccount = require(path.join(__dirname, '../../','config', 'serviceAccountKey.json'));
// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const sendNotification = async (userId, message) => {
  try {
    // Fetch the user from the database using userId
    const user = await Driver.findOne({ _id : userId });
    if (!user) {
      throw new Error('User not found');
    }
    console.log('Sending notification to token:', user.fcmtoken);
    
    // Prepare the payload with notification and token
    const payload = {
        token: user.fcmtoken, // The FCM token of the user
      notification: {
        title: message.title, // Title of the notification
        body: message.body,   // Body of the notification
      },

    };
    console.log('Notification payload:', payload);

    // Send the notification using Firebase Admin SDK
    const response = await admin.messaging().send(payload);
    console.log('Successfully sent message:', response);
  } catch (error) {
    console.error('Error sending message:', error);
  }
};

module.exports = sendNotification;