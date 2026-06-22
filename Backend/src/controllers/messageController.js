const Conversation = require("../models/conversation.model");
const Message = require("../models/message.model");
const User = require("../models/user.model");
const { getIO,getReceiverSocketId } = require("../socket/socket");

//create message
exports.createNewMessage = async (req, res) => {
    try {
        //fetch data
        const { receiverId, message } = req.body;
         const senderId = req.user.userId;

        //validation
        if (!receiverId || !message?.trim() || !senderId) {
            return res.status(400).json({
                success: false,
                message:"Something went wrong during fetching data "
            })
        }

        //find conversation
        let conversation = await Conversation.findOne({
            members: { $all: [senderId, receiverId] }
        });
        if (!conversation) {

            //create conversation
            conversation = await Conversation.create({
                members:[senderId,receiverId]
            })
        }
        const newMessage = new Message({
            senderId: senderId,
            receiverId: receiverId,
            message: message,
            status: "sent"
        });

        if (newMessage) {
            conversation.messages.push(newMessage._id);
        }
      await Promise.all([conversation.save(), newMessage.save()]);
      

        //implement socket io
       const receiverSocketId =
  getReceiverSocketId(receiverId);

if (receiverSocketId) {
  getIO()
    .to(receiverSocketId)
    .emit("newMessage", newMessage);
}
        //return response
        return res.status(200).json({
            success: true,
            message: "Message send successfully",
            newMessage: newMessage,
            
        })
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message:"Internal Server error"
        })
    }
}

//get all messages between both users
exports.getAllMessages = async (req, res) => {
    try {
        //fetch data 
        const currentUserId = req.user.userId;
        const chatUserId = req.params.chatUserId;

        //validation
        if (!chatUserId || !currentUserId) {
            return res.status(400).json({
                success: false,
                message: "Something went wrong during fetching userId's"
            })
        }
        const chatUserDetails = await User.findById(chatUserId);

        if (!chatUserDetails) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

    
    await Message.updateMany(
  {
    senderId: chatUserId,
    receiverId: currentUserId,
    status: "sent"
  },
  {
    status: "delivered"
  }
);
        
const senderSocketId = getReceiverSocketId(chatUserId);

if (senderSocketId) {
  getIO()
    .to(senderSocketId)
    .emit("messageDelivered");
}

        const allMessages = await Conversation.findOne({
            members: { $all: [currentUserId, chatUserId] }
        }).populate("messages").populate("members").exec();
        if (!allMessages) {
  return res.status(200).json({
    success: true,
    message: "No messages found",
    allMessages: []
  });
}

        
          
        //return response
        return res.status(200).json({
            success: true,
            message: "Successfully fetched all messages",
            allMessages: allMessages? allMessages?.messages?.length>0? allMessages.messages :[]:[]
        })
    } catch (error) {
         console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server error",
        });
    }
};

exports.markMessagesSeen = async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const chatUserId = req.params.chatUserId;

    await Message.updateMany(
      {
        senderId: chatUserId,
        receiverId: currentUserId,
        status: "delivered"
      },
      {
        status: "seen"
      }
    );

    const senderSocketId = getReceiverSocketId(chatUserId);

    
    if (senderSocketId) {
  
  getIO()
    .to(senderSocketId)
    .emit("messageSeen");
}
    
    return res.status(200).json({
      success: true,
      message: "Messages marked as seen"
    });
  } catch (error) {
    return res.status(500).json({
      success: false
    });
  }
};

