
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const Chat = require('../model/Chat')

const chat = async (req, res) => {
    const messageData = req.body;
    try {
    console.log("Saving message:", messageData);
  // Save the message to the database, including the type
        const newChat = new Chat({
            conversationId: `${messageData.senderId}-${messageData.receiverId}-${messageData.tripid}`, // Unique ID for the conversation
            senderId: messageData.senderId,
            receiverId: messageData.receiverId,
            tripid: messageData.tripid,
            message: messageData.message,
            type: messageData.type // Save the type of message
        });
        await newChat.save();
        res.status(200).send('Message saved successfully');
    } catch (error) {
        console.error("Error saving message:", error);
        res.status(500).send('Failed to save message');
    }
}

module.exports = {
    chat
};