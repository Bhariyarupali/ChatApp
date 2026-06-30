
import React, { useRef, useState, useEffect } from 'react';
import { Loader, MessageCircleMore, Send, Check, CheckCheck ,ArrowLeft} from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from "axios";
import { toast } from "react-hot-toast";
import { socket } from "../../socket";

const MessageContainer = ({ chatUserId, selectedUser,
  onlineUsers,
  setSelectedUser,
 }) => {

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
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/get-all-messages/${chatUserId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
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

  // ================= SOCKET NEW MESSAGE=================
  useEffect(() => {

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

  // ================= SOCKET STATUS =================
  useEffect(() => {

    const handleDelivered = (data) => {
      if (!data) return;

  const id = data.messageId || data.id || data._id;
  if (!id) return;

      setAllMessages((prev) =>
        prev.map((msg) =>
          msg._id === id
            ? { ...msg, status: "delivered" }
            : msg
        )
      );
    };

    const handleSeen = (data) => {

        if (!data) return;

  const id = data.messageId || data.id || data._id;
  if (!id) return;

      setAllMessages((prev) =>
        prev.map((msg) =>
          msg._id === id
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

  }, []);

  // ================= SEND MESSAGE =================
  const sendMessage = async () => {
    try {
      if (!message.trim()) return;

      setSending(true);

      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/send-message`,
        {
          receiverId: chatUserId,
          message,
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setAllMessages((prev) => [...prev, response.data.newMessage]);
      setMessage("");

    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  // ================= SCROLL =================
  const scrollToBottom = () => {
    messageRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [allMessages]);

  // ================= MARK AS SEEN =================
  const markAsSeen = async () => {
    try {
      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/seen/${chatUserId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
    } catch (error) {
      
    }
  };

  useEffect(() => {
    if (!chatUserId || !token) return;

    const t = setTimeout(() => {
      markAsSeen();
    }, 300);

    return () => clearTimeout(t);

  }, [chatUserId, token]);

  // ================= EMPTY STATES =================
  if (!token) {
    return (
      <div className='h-full  flex items-center justify-center'>
        Please login to see messages
      </div>
    );
  }

  if (!chatUserId) {
    return (
      <div className='h-full w-full flex flex-col items-center  justify-center '>
        <MessageCircleMore className='w-10 h-10' />
        <p>Start chating....</p>
      </div>
    );
  }

  const isOnline =
    selectedUser?._id &&
    onlineUsers?.includes(selectedUser._id);
  return (
    <div className='flex flex-col h-full w-full'>

      {/* chat header*/}
      <div className="h-16
      md:h-20 px-3 md:px-6  border-b border-slate-700/50 bg-slate-900/60  flex items-center justify-between backdrop-blur-md sticky top-0 z-10">

        <div className="flex items-center gap-3">
           <button
  onClick={() => setSelectedUser(null)}
  className="md:hidden text-white"
>
  <ArrowLeft size={22} />
</button>
          <img
            src={selectedUser?.profilePicture}
            alt=""
            className="w-10 h-10 md:w-12 md:h-12

            rounded-full object-cover border border-slate-600"
          />

          <div>
            <h2 className="text-white font-semibold text-sm md:text-lg">
              {selectedUser?.firstName} {selectedUser?.lastName}
            </h2>

           <p className={`text-sm md:text-sm ${isOnline ? "text-green-400" : "text-gray-400"}`}>
  {isOnline ? "Online" : "Offline"}
</p>
          </div>

        </div>

      </div>

      {/* Messages */}
      <div className='flex-1 h-full overflow-y-auto px-3 py-3 md:px-6 md:py-4 bg-[#0f172a] bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.08),_transparent_70%)]'>

        {loading ? (
          <div className='flex items-center justify-center h-full'>
            <Loader />
          </div>
        ) : allMessages.length < 1 ? (
          <div className='h-full flex items-center justify-center'>
            No Conversation
          </div>
        ) : (
          <div>
            {allMessages.map((msg) => {

              const isMe =
                String(msg.senderId) === String(userData?._id);

              return (
                <div
                  key={msg._id}
                  className={`flex mb-3 ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-2.5 py-1.5 
                      sm:px-3 sm:py-2
                      rounded-2xl max-w-[80%] break-words shadow-md
                      sm:max-w-[70%]
                      md:max-w-md
lg:max-w-lg
                       backdrop-blur-sm transition-all duration-300 ${
                      isMe
                        ? "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/20 shadow-lg"
                        : "bg-slate-800/80 text-gray-100 border backdrop-blur-sm border-slate-700 rounded-bl-md"
                    }`}
                  >

                    <div className='flex flex-col gap-1'>

                      <span
                        className="text-[13px] md:text-sm  leading-5">{msg.message}</span>

                      <div className="flex items-center justify-end gap-1 mt-1">

                        <span className="text-[10px] opacity-70">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        {isMe && (
                          <>
                            {msg.status === "sent" && (
                              <Check size={14} className="opacity-70" />
                            )}

                            {msg.status === "delivered" && (
                              <CheckCheck size={14} className="opacity-70" />
                            )}

                            {msg.status === "seen" && (
                              <CheckCheck size={14} className="text-cyan-300" />
                            )}
                          </>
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

      {/* INPUT  */}
      <div className="p-2 md:p-4  bg-[#111827] border-t border-slate-700">
        <div className="flex items-center gap-3 bg-slate-800 rounded-full px-3 py-2">

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder='Type a message...'
            className='flex-1 bg-transparent outline-none text-white text-sm md:text-base'
          />

          <button
            disabled={sending}
            onClick={sendMessage}
            className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center hover:scale-105 transition-all duration-300"
          >
            {sending ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>

        </div>
      </div>

    </div>
  );
};

export default MessageContainer;