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
          <div className='  w-[100px] sm:w-[280px] md:w-[320px] flex-shrink-0bg-gray-700'>
              {/* sidebar */}
        <SideBar setChatUserId={setChatUserId}
          setSelectedUser={setSelectedUser}
           onlineUsers={onlineUsers}
        />
              
      </div>
      <div className='flex-1 min-w-0'><MessageContainer chatUserId={chatUserId}
        selectedUser={selectedUser}
         onlineUsers={onlineUsers}
      /></div>
    </div>
  );
}

export default Home;
