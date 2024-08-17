
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const Chat = require('../model/Chat');
const multer = require('multer');
const base64Img = require('base64-img');

const chat = async (req, res) => {
    const messageData = req.body;


    try {
    console.log("Saving message:", messageData);
  // Save the message to the database, including the type
        const newChat = new Chat({
            conversationId: `${messageData.senderId}-${messageData.receiverId}-${messageData.tripid}`, // Unique ID for the conversation
            senderId: messageData.senderId,
            sendername: messageData.sendername,
            receivername: messageData.receivername,
            receiverId: messageData.receiverId,
            tripid: messageData.tripid,
            message: messageData.message,
            type: messageData.type,
            timestamp: new Date()
            
        });
        await newChat.save();
        res.status(200).send('Message saved successfully');
    } catch (error) {
        console.error("Error saving message:", error);
        res.status(500).send('Failed to save message');
    }
}



async function fetchchat(req, res) {
    const { senderId, receiverId, tripid } = req.body;
    try {
        const conversationId1 = `${senderId}-${receiverId}-${tripid}`;
        const conversationId2 = `${receiverId}-${senderId}-${tripid}`;
        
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