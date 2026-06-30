const { Server } = require("socket.io");

let io;
const onlineUsers = new Map();

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      origin:process.env.CLIENT_URL2,
      methods: ["GET", "POST","PUT","DELETE"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    

    socket.on("join", (userId) => {
      

      onlineUsers.set(userId, socket.id);
console.log("ONLINE USERS:", [...onlineUsers.entries()]);
      io.emit(
        "onlineUsers",
        Array.from(onlineUsers.keys())
      );
    });

    socket.on("disconnect", () => {
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          break;
        }
      }

      io.emit(
        "onlineUsers",
        Array.from(onlineUsers.keys())
      );
    });
  });
};

const getIO = () => io;

const getReceiverSocketId = (userId) => {
    
  
  return onlineUsers.get(userId);
};

module.exports = {
  initSocket,
  getIO,
  getReceiverSocketId,
};