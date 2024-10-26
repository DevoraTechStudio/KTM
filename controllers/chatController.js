
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const Chat = require('../model/Chat');
const multer = require('multer');
const base64Img = require('base64-img');
const Notification = require('../model/Notifications');
const sendNotification = require('./funcation/sendnotifications'); 
function formatDate(dateString) {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month and pad with zero
  const day = String(date.getDate()).padStart(2, '0'); // Get day and pad with zero
  const year = date.getFullYear(); // Get full year
  return `${month}/${day}/${year}`; // Return formatted date
}

const chat = async (req, res) => {
    const messageData = req.body;
    let extractedFilename = null;
    const timestampUTC = new Date().toISOString();
    if (messageData.attachment) {
        // Verify that the attachment is a base64 string
        console.log("djsv");
        const mimeRegex = /^data:(image\/(jpeg|jpg|png));base64,/;
        const matches = messageData.attachment.match(mimeRegex);

        if (!matches) {
            return res.status(400).json({ message: 'Invalid image format. Upload only JPEG, PNG, or JPG images.' });
        }

        const mimeType = matches[1];
        console.log(mimeType);
        const extension = mimeType.split('/')[1]; // Extract extension from MIME type
        const currentDatetime = new Date().toISOString().replace(/[:.]/g, '-'); // Replace colons and dots to make it filesystem-friendly
        const filename = `${messageData.senderId}_${currentDatetime}`; // Filename without extension

        try {
            // Save the image and get the extracted filename
            const filepath = await new Promise((resolve, reject) => {
                base64Img.img(messageData.attachment, 'uploads', filename, (err, filepath) => {
                    if (err) {
                        return reject(err);
                    }
                    resolve(filepath);
                });
            });
            console.log(filepath);

            // Extract the filename from the filepath
            extractedFilename = filepath.split(/[/\\]/).pop();

            console.log(extractedFilename);

        } catch (error) {
            // return res.status(500).json({ success: false, message: 'Error saving image', error });
        }
    }

    try {
        // Save the message to the database, including the type
        const newChat = new Chat({
            conversationId: `${messageData.senderId}-${messageData.receiverId}-${messageData.tripid}`, // Unique ID for the conversation
            senderId: messageData.senderId,
            sendername: messageData.sendername,
            receivername: messageData.receivername,
            receiverId: messageData.receiverId,
            senderimg: messageData.senderimg,
            tripid: messageData.tripid,
            message: messageData.message,
            attachment: extractedFilename, // Use the filename here
            type: messageData.type,
            timestamp: timestampUTC,
            read: false
        });

        await newChat.save();

        if(newChat){
            const notificationMessage = messageData.type === 'comment'
            ? `You have one new comment from ${messageData.sendername}`
            : `You have one new message from ${messageData.sendername}`;

            const Notifications = new Notification({
         fromid : messageData.senderId, 
         fromidname :messageData.sendername, 
         toid :  messageData.receiverId,
         message :notificationMessage,
         type : 'Message',
          fromidimg :messageData.senderimg,
          read: 'false'
            });
            //   await Notifications.save();


              const message = {
                title: 'New Message',
                body: notificationMessage
            };
            await sendNotification(messageData.receiverId, message);

          }



        // Send a response after saving
        // res.status(200).json({ success: true, message: 'Message saved successfully' }); 
    } catch (error) {
        console.error("Error saving message:", error);
        // res.status(500).json({ success: false, message: 'Failed to save message' });
    }
};


async function fetchchat(req, res) {
    const { senderId, receiverId, tripid } = req.body;
    try {
        const conversationId1 = `${senderId}-${receiverId}-${tripid}`;
        const conversationId2 = `${receiverId}-${senderId}-${tripid}`;
        
                // Update read status for messages that were sent to the receiver
        // and have not been read yet
        await Chat.updateMany(
            {
                conversationId: { $in: [conversationId1, conversationId2] },
                receiverId: receiverId,
                readStatus: false // Assuming false means unread
            },
            { $set: { readStatus: true } } // Update to true to mark as read
        );


        
        // Fetch the chat history from the database
        const chatHistory = await Chat.find({
            $or: [
                { conversationId: conversationId1 },
                { conversationId: conversationId2 }
            ]
        }).sort({ timestamp: 1 }); // Sort by timestamp to display messages in order

        // Send the chat history back as a successful response
        res.status(200).send(chatHistory);

    } catch (error) {
        console.error("Error fetching chat history:", error);
        res.status(500).send('Failed to fetch chat history');
    }
}

module.exports = {
    chat,
    fetchchat
};