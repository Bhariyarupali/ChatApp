const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const User = require("../models/user.model");
const { getIO, getReceiverSocketId } = require("../socket/socket");

// Create Message
exports.createNewMessage = async (req, res) => {
    try {
        const { receiverId, message } = req.body;
        const senderId = req.user.userId;

        if (!receiverId || !message?.trim() || !senderId) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing."
            });
        }

        let conversation = await Conversation.findOne({
            members: { $all: [senderId, receiverId] }
        });

        if (!conversation) {
            conversation = await Conversation.create({
                members: [senderId, receiverId]
            });
        }

        // Check if receiver is online to set initial status
        const receiverSocketId = getReceiverSocketId(receiverId);
        const initialStatus = receiverSocketId ? "delivered" : "sent";

        const newMessage = new Message({
            senderId,
            receiverId,
            message: message.trim(),
            status: initialStatus
        });

        conversation.messages.push(newMessage._id);
        await Promise.all([conversation.save(), newMessage.save()]);

        if (receiverSocketId) {
            // Send to receiver
            getIO().to(receiverSocketId).emit("newMessage", newMessage);
            
            // Inform sender instantly that it's delivered
            getIO().to(getReceiverSocketId(senderId)).emit("messageDelivered", {
                receiverId: receiverId
            });
        }

        return res.status(200).json({
            success: true,
            message: "Message sent successfully",
            newMessage
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server error"
        });
    }
};

// Get All Messages
exports.getAllMessages = async (req, res) => {
    try {
        const currentUserId = req.user.userId;
        const chatUserId = req.params.chatUserId;

        if (!chatUserId || !currentUserId) {
            return res.status(400).json({
                success: false,
                message: "User context missing."
            });
        }

        // Update unread incoming messages to delivered
        await Message.updateMany(
            { senderId: chatUserId, receiverId: currentUserId, status: "sent" },
            { status: "delivered" }
        );
        
        const senderSocketId = getReceiverSocketId(chatUserId);
        if (senderSocketId) {
            getIO().to(senderSocketId).emit("messageDelivered", {
                receiverId: currentUserId 
            });
        }

        const allMessages = await Conversation.findOne({
            members: { $all: [currentUserId, chatUserId] }
        }).populate("messages").exec();

        return res.status(200).json({
            success: true,
            message: "Successfully fetched all messages",
            allMessages: allMessages ? allMessages.messages : []
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server error",
        });
    }
};

// Mark Messages Seen
exports.markMessagesSeen = async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const chatUserId = req.params.chatUserId;

    await Message.updateMany(
      { senderId: chatUserId, receiverId: currentUserId, status: { $ne: "seen" } },
      { status: "seen" }
    );

    const senderSocketId = getReceiverSocketId(chatUserId);
    if (senderSocketId) {
      getIO().to(senderSocketId).emit("messageSeen", {
        seenBy: currentUserId
      });
    }
    
    return res.status(200).json({
      success: true,
      message: "Messages marked as seen"
    });
  } catch (error) {
    return res.status(500).json({ success: false });
  }
};