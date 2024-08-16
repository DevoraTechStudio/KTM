const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const chatSchema = new Schema({
    conversationId: String, // Unique ID for the chat between two users
    senderId: String,       // ID of the user who sent the message
    receiverId: String,     // ID of the user who received the message
    tripid: String,     // ID of the user who received the message
    message: String,        // The message content
    type: String,           // Type of message (e.g., 'commentchat')
    timestamp: { type: Date, default: Date.now } // Timestamp of the message
});

const Chat = mongoose.model('Chat', chatSchema);

module.exports = Chat;
