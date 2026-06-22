const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth");
const { createNewMessage,getAllMessages, markMessagesSeen } = require("../controllers/messageController");
const { checkAuth } = require("../middlewares/auth");


router.post("/send-message", checkAuth, createNewMessage);
router.get("/get-all-messages/:chatUserId", checkAuth, getAllMessages);

router.put("/seen/:chatUserId", checkAuth, markMessagesSeen);

module.exports = router;