import React, { useEffect, useMemo } from 'react';
import SignUp from './pages/SignUp';
import { Toaster } from 'react-hot-toast';
import { createBrowserRouter ,RouterProvider,Navigate} from 'react-router-dom'
import Login from './pages/Login';
import Home from './pages/Home';
import { useSelector } from 'react-redux';
import { socket } from './socket';

const App = () => {
  const { userData } = useSelector((state) => state.user)
  
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {

 console.log("APP EFFECT RUNNING");
  console.log("token =", token);
  console.log("userData =", userData);

  if (token && userData?._id) {
    
console.log("Joining:", userData._id);
      socket.emit("join", userData._id);
      console.log("Socket Joined:", userData._id);
    }

   
}, [token, userData]);
  
  useEffect(() => {
  socket.on("connect", () => {
    console.log("✅ Connected", socket.id);
  });
      socket.onAny((event, ...args) => {
    console.log("EVENT RECEIVED:", event, args);
      });
    
   
  socket.on("disconnect", () => {
    console.log("❌ Disconnected");
  });

  return () => {
    socket.off("connect");
    socket.off("disconnect");
    socket.offAny();

  };
}, []);
  
  const router = useMemo(()=>createBrowserRouter([
    {

      path: "/",
      element:token? <Home/>: <SignUp />
    }, {
      path: "/login", element:
        token?<Home/>:<Login />
    }, {
      path: "/home",
      element: token ? <Home />:<Navigate to={"/login"}/>
    }
  ]
  ) ,[token])
  return (
    <div className='min-h-screen w-screen bg-gray-950 flex items-center justify-center text-white'>
      <RouterProvider router={router}>

      </RouterProvider>
      <Toaster/>
    </div>
  );
}

export default App;
