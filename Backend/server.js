const dotenv = require("dotenv");
dotenv.config();

const http = require("http");
const dbConnect = require("./src/config/dbConnection");
const app = require("./src/app");
const { initSocket } = require("./src/socket/socket");


const PORT = process.env.PORT || 4000;

// create http server
const server = http.createServer(app);

// connect DB
const startServer = async () => {
  try {
    await dbConnect();

    // socket init
    initSocket(server);

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.log("Server startup failed:", error);
  }
};

startServer();