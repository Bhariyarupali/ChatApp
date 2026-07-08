
import React, { useRef, useState, useEffect } from 'react';
import { Loader, MessageCircleMore, Send, Check, CheckCheck, ArrowLeft } from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from "axios";
import { toast } from "react-hot-toast";
import { socket } from "../../socket";

const MessageContainer = ({ chatUserId, selectedUser, onlineUsers, setSelectedUser }) => {
  const { token } = useSelector((state) => state.auth);
  const { userData } = useSelector((state) => state.user);

  const [loading, setLoading] = useState(false);
  const [allMessages, setAllMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const messageRef = useRef();

  // ================= GET MESSAGES =================
  const getAllMessages = async () => {
    try {
      if (!token || !chatUserId) return;
      setLoading(true);

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/v1/get-all-messages/${chatUserId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAllMessages(response?.data?.allMessages || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllMessages();
  }, [chatUserId, token]);

  // ================= SOCKET NEW MESSAGE =================
  useEffect(() => {
    if (!chatUserId) return;

    const handleNewMessage = (newMessage) => {
      const isChatMessage =
        String(newMessage.senderId) === String(chatUserId) ||
        String(newMessage.receiverId) === String(chatUserId);

      if (!isChatMessage) return;

      setAllMessages((prev) => {
        const exists = prev.some((msg) => msg._id === newMessage._id);
        if (exists) return prev;
        return [...prev, newMessage];
      });
    };

    socket.on("newMessage", handleNewMessage);
    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [chatUserId]);

  // ================= SOCKET STATUS UPDATES =================
  useEffect(() => {
    if (!chatUserId) return;

    const handleDelivered = (data) => {
      if (!data) return;
      // Hamare bheje hue message check karne ke liye senderId === userData._id check hoga
      setAllMessages((prev) =>
        prev.map((msg) =>
          msg.senderId === userData?._id && msg.status === "sent"
            ? { ...msg, status: "delivered" }
            : msg
        )
      );
    };

    const handleSeen = (data) => {
      if (!data) return;
      // Saamne wale ne message dekha hai toh hamare bheje hue messaged "seen" honge
      setAllMessages((prev) =>
        prev.map((msg) =>
          msg.senderId === userData?._id && msg.status !== "seen"
            ? { ...msg, status: "seen" }
            : msg
        )
      );
    };

    socket.on("messageDelivered", handleDelivered);
    socket.on("messageSeen", handleSeen);

    return () => {
      socket.off("messageDelivered", handleDelivered);
      socket.off("messageSeen", handleSeen);
    };
  }, [chatUserId, userData?._id]);

  // ================= SEND MESSAGE =================
  const sendMessage = async () => {
    try {
      if (!message.trim()) return;
      setSending(true);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/send-message`,
        { receiverId: chatUserId, message },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAllMessages((prev) => [...prev, response.data.newMessage]);
      setMessage("");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // ================= SCROLL TO BOTTOM =================
  useEffect(() => {
    messageRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages, loading]);

  // ================= SMART MARK AS SEEN =================
  useEffect(() => {
    if (!chatUserId || !token || allMessages.length === 0) return;

    // Sirf tabhi call karein jab list me unread message actual me available ho
    const hasUnread = allMessages.some(
      (msg) => msg.senderId === chatUserId && msg.status !== "seen"
    );

    if (!hasUnread) return;

    const markAsSeen = async () => {
      try {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/api/v1/seen/${chatUserId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (error) {
        console.error("Error marking seen:", error);
      }
    };

    const t = setTimeout(markAsSeen, 400);
    return () => clearTimeout(t);
  }, [chatUserId, token, allMessages]);

  // ================= RENDER LOGIC =================
  if (!token) {
    return (
      <div className='h-full flex items-center justify-center text-gray-400'>
        Please login to see messages
      </div>
    );
  }

  if (!chatUserId) {
    return (
      <div className='h-full w-full flex flex-col items-center justify-center text-gray-400 gap-2'>
        <MessageCircleMore className='w-12 h-12 stroke-[1.5]' />
        <p className="text-sm">Select a user to start chatting...</p>
      </div>
    );
  }

  const isOnline = selectedUser?._id && onlineUsers?.includes(selectedUser._id);

  return (
    <div className='flex flex-col h-full w-full bg-[#0f172a]'>
      {/* Header */}
      <div className="h-16 md:h-20 px-3 md:px-6 border-b border-slate-700/50 bg-slate-900/60 flex items-center justify-between backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => setSelectedUser(null)} className="md:hidden text-white hover:opacity-80 transition-opacity">
            <ArrowLeft size={22} />
          </button>
          <img
            src={selectedUser?.profilePicture}
            alt=""
            className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border border-slate-600"
          />
          <div>
            <h2 className="text-white font-semibold text-sm md:text-lg leading-tight">
              {selectedUser?.firstName} {selectedUser?.lastName}
            </h2>
            <p className={`text-xs md:text-sm mt-0.5 font-medium ${isOnline ? "text-green-400" : "text-gray-400"}`}>
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages Wrapper */}
      <div className='flex-1 overflow-y-auto px-3 py-3 md:px-6 md:py-4 bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.06),_transparent_70%)]'>
        {loading ? (
          <div className='flex items-center justify-center h-full'>
            <Loader className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : allMessages.length < 1 ? (
          <div className='h-full flex items-center justify-center text-gray-400 text-sm'>
            No conversation yet. Say hi!
          </div>
        ) : (
          <div className="flex flex-col">
            {allMessages.map((msg) => {
              const isMe = String(msg.senderId) === String(userData?._id);
              return (
                <div key={msg._id} className={`flex mb-3.5 ${isMe ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`px-3 py-2 rounded-2xl max-w-[75%] md:max-w-md lg:max-w-lg break-words shadow-md backdrop-blur-sm transition-all duration-300 ${
                      isMe
                        ? "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/10 rounded-tr-sm"
                        : "bg-slate-800/90 text-gray-100 border border-slate-700/60 rounded-tl-sm"
                    }`}
                  >
                    <div className='flex flex-col gap-1'>
                      <span className="text-[13px] md:text-sm leading-relaxed">{msg.message}</span>
                      <div className="flex items-center justify-end gap-1 mt-0.5">
                        <span className="text-[10px] opacity-60">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                        {isMe && (
                          <span className="flex items-center">
                            {msg.status === "sent" && <Check size={13} className="opacity-60" />}
                            {msg.status === "delivered" && <CheckCheck size={13} className="opacity-60" />}
                            {msg.status === "seen" && <CheckCheck size={13} className="text-cyan-300" />}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messageRef}></div>
          </div>
        )}
      </div>

      {/* Input panel */}
      <div className="p-2 md:p-4 bg-[#111827] border-t border-slate-800">
        <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700/50 rounded-full px-4 py-2 shadow-inner">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
            placeholder='Type a message...'
            className='flex-1 bg-transparent outline-none text-white text-sm md:text-base placeholder-gray-500'
          />
          <button
            disabled={sending || !message.trim()}
            onClick={sendMessage}
            className="w-9 h-9 md:w-10 md:h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all duration-200"
          >
            {sending ? <Loader className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4 text-white pl-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageContainer;