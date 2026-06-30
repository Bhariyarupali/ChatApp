import React, { useState } from 'react';
import SideBar from '../components/Home/SideBar';
import { socket } from "../socket";
import MessageContainer from '../components/Home/MessageContainer';
import { useEffect } from 'react';

const Home = () => {
  

  const [chatUserId, setChatUserId] = useState(null);  
  const [selectedUser, setSelectedUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
  socket.on("onlineUsers", (users) => {
    setOnlineUsers(users);
  });

  return () => socket.off("onlineUsers");
  }, []);
  
  return (
    <div className='h-screen w-full flex  overflow-hidden bg-[#0f172a]'>
      {/* sidebar */}
          <div className={`
          ${selectedUser ? "hidden" : "block"}
          md:block
        
             md:w-[320px]
              lg:w-[360px]
         h-full
         w-full
         flex-shrink-0
        `}>
              
        <SideBar setChatUserId={setChatUserId}
          setSelectedUser={setSelectedUser}
           onlineUsers={onlineUsers}
        />
              
      </div>
      {/* chat */}
      <div className={`
          ${selectedUser ? "block w-full" : "hidden"}
          md:flex
          flex-1
          h-full
          min-w-0
        `}><MessageContainer chatUserId={chatUserId}
        selectedUser={selectedUser}
          onlineUsers={onlineUsers}
          setSelectedUser={setSelectedUser}
      /></div>
    </div>
  );
}

export default Home;
