const mongoose = require('mongoose');
const { read } = require('pdfkit');
const Schema = mongoose.Schema;

const chatSchema = new Schema({
    conversationId: String, // Unique ID for the chat between two users
    senderId: String,       // ID of the user who sent the message
    sendername: String,       // ID of the user who sent the message
    receivername: String,       // ID of the user who sent the message
    receiverId: String,     // ID of the user who received the message
    senderimg: String,     // ID of the user who received the message
    tripid: String,     // ID of the user who received the message
    message: String,        // The message content
    attachment: String,        // The message content
    type: String,           // Type of message (e.g., 'commentchat')
    timestamp: String,           // Type of message (e.g., 'commentchat')
    read: { type: Boolean, default: false }
});

const Chat = mongoose.model('Chat', chatSchema);

module.exports = Chat;
