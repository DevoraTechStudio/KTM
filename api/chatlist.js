const Driver = require('../model/Driver');
const User = require("../model/User");
const Chat = require("../model/Chat");
const Truck = require('../model/Truck');
const Trailer = require('../model/Trailer');
// Leave function to handle driver leave submission
const chatlist = async (req, res) => {
  try {
    const { token, driverid, filter} = req.body;
console.log(req.body);
    // Verify the driver's existence
    const driver = await Driver.findById(driverid);
    if (!driver) {
      return res.status(200).json({ success: false, message: 'Driver not found' });
    }

    // Verify the token
    if (token !== driver.verifytoken) {
      return res.status(200).json({ success: false, message: 'Unauthorized: Invalid token' });
    }

    if (filter === "manager") {
        chatuser = await User.find({ roll: "manager" });
        
    }else if (filter === "admin") {
        chatuser = await User.find({ roll: "superadmin" });
    } else {
       chatuser = await Driver.find({ _id: { $ne: driverid } })
      .populate('truckinfo')
      .populate('trailerinfo')
      .exec();
    }



   // Create an array to hold last message details for each user
// Create an array to hold last message details for each user
const lastMessages = [];
for (let user of chatuser) {
  const conversationId1 = `${driverid}-${user._id}-123456`;  // Assuming user._id is senderId
  const conversationId2 = `${user._id}-${driverid}-123456`;  // Assuming user._id is receiverId

  // Fetch the chat history from the database
  const messages = await Chat.find({
      $or: [
          { conversationId: conversationId1 },
          { conversationId: conversationId2 }
      ],
      type: "mainchat"
  }).sort({ timestamp: -1 }); // Sort by timestamp descending to get the latest message first

  // Debugging: Log the conversation IDs and messages fetched
  console.log(`Searching for conversation: ${conversationId1} and ${conversationId2}`);
  console.log(`Messages found: `, messages);

  // Get the last message, if available
  const lastMessage = messages.length > 0 ? messages[0] : null;

  // Prepare the message details
  const messageDetails = {
      userId: conversationId1,
      userId2: conversationId2,
      lastMessage: lastMessage ? lastMessage.message : "No messages",  // Last message content
      lastMessageTime: lastMessage ? lastMessage.timestamp : null,     // Last message timestamp
      lastMessageAttachment: lastMessage ? lastMessage.attachment : null, // Last message attachment
      lastMessageread: lastMessage ? lastMessage.read : null // Last message attachment
  };

  // Add the message details to the array
  lastMessages.push(messageDetails);
}
    // Send a success response
    return res.status(200).json({
      success: true,
      message: 'Fetch List successfully',
      data: chatuser,
      lastMessages: lastMessages,
    });

  } catch (error) {
    console.error(error);
    return res.status(200).json({ success: false, message: 'Error submitting form', error });
  }
};

module.exports = {
  chatlist,
};
