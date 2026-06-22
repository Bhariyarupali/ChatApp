import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeToken } from '../../redux/slices/auth';
import { clearUserDetails } from '../../redux/slices/user';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';
import { LogOut, Search } from 'lucide-react';
const SideBar = ({ setChatUserId, setSelectedUser,
  onlineUsers
}) => {


const { userData } = useSelector((state) => state.user);
 const { token } = useSelector((state) => state.auth);
const finalToken = token || localStorage.getItem("token");
console.log("FINAL TOKEN:", finalToken);
  console.log("userData", userData);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [originalAllUsers, setOriginalAllUsers] = useState([]);
  const [value, setValue] = useState("");
  
  const logoutHandler = () => {
   
    const confirm = window.confirm("Are you sure want to logout ")
    if (!confirm) {
      return;
    }
   dispatch(removeToken());
   toast.success("Logout Successfully");
    navigate("/login");
    dispatch(clearUserDetails());
  }
  

  const getAllUsers = async () => {
  try {
    setLoading(true);

    const response = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/api/v1/getAllUsers`,
      {
        headers: {
          Authorization: `Bearer ${finalToken}`,
        },
      }
    );

    if (!response.data.success) {
      throw new Error("Error occur during fetching all users");
    }

    setAllUsers(response.data.allUsers);
    setOriginalAllUsers(response.data.allUsers)

  } catch (error) {
    toast.error(error?.response?.data?.message || "something went wrong");
  } finally {
    setLoading(false); 
  }
};
  

  useEffect(() => {
    getAllUsers();
  }, [])

  const searchHandler = (e) => {
    const searchValue = e.target.value.toLowerCase().trim();

    setValue(e.target.value);

    const filteredUsers = originalAllUsers.filter((user) =>
      `${user?.firstName} ${user?.lastName}`.toLowerCase().includes(searchValue)

    );

    setAllUsers(filteredUsers);
    

  };
  return (
    <div className='h-full flex flex-col bg-[#111827] text-white  border-r border-slate-700'>
      {/* all users */}
      <div className='overflow-y-auto flex-1 px-3 py-2  shadow-md'>

        <div className="flex items-center justify-between mb-5 ">
          <div>

            <h2 className='font-bold text-xl md:text-3xl '>Chat App</h2>
             
          </div>
        </div>
        {/* searchbar  */}
        <div className='w-full mt-3 flex justify-center items-center'>

          <div className="relative mt-3 w-full">
          <Search className="absolute left-4  top-1/2 -translate-y-1/2 text-gray-400 " size={18}
  />
            <input type="text"
              value={value}
              placeholder=' Search and start a new chat ' onChange={searchHandler}
            className= "outline-none  w-full 
             bg-[#1e293b]
            rounded-2xl py-2
            sm:py-3 text-sm md:text-base  pl-10
            sm:pl-12 pr-3 outline-none

           border
      border-slate-700
      focus:border-blue-500
      transition-all"   />
        </div>
       </div>
        <div>
          

          {
  loading ? (
    <div className="text-center mt-20">Loading...</div>
  ) : allUsers.length < 1 ? (
    <div className='text-center mt-20 font-semibold'>
      Users not found
    </div>
  ) : (
    <div className='mt-4 '>
                    {allUsers.map((user, index) => {

                    //online
                      const isOnline = onlineUsers.includes(user._id);
                      
                      return (
                        
                        <div key={user._id}
                          onClick={() => {
                            setChatUserId(user?._id);
                            setSelectedUser(user);
                          }
                          }
                          className="
    flex
    items-center
    gap-2 px-2 py-1
    sm:gap-3 sm:px-3 sm:py-2
   md:px-4
    mb-2
    rounded-2xl
    cursor-pointer
    bg-[#172033]
    
   
    hover:border-blue-500
   md:hover:scale-[1.02]
    transition-all
    duration-300
    overflow-hidden
  "
                        >
                          <div className='relative'>

                            <img src={user?.profilePicture} alt={`${user?.firstName}Image`} className='h-10 w-10  md:h-12 md:w-12 rounded-full object-cover border-2
    border-slate-600' />
                            <div className={`h-3 w-3 rounded-full absolute bottom-0 right-0 ${isOnline ? "bg-green-400" : "bg-gray-500"
                              }`}>
                            </div>
          


                          </div>
        
                          <div className="flex-1 min-w-0 overflow-hidden">
           
                            <h4 className="font-semibold text-white text-xs  sm:text-sm md:text-base truncate">
                              {user.firstName} {user.lastName}
                            </h4>
            
                            <p className={`text-xs sm:text-sm truncate ${isOnline ? "text-green-400" : "text-gray-400"}`}>
                              {isOnline ? "Online" : "Offline"}
                            </p>
                          </div>
                        </div>
                      );
       
}
        
      
        
      )}
    </div>
  )
}
 
        
</div>
      </div>

      {/* profile picture and logout button */}
      <div className='px-3 py-2 border-t border-slate-700 flex items-center justify-between bg-[#0f172a]'>
        {/* userprofile picture */}
        <div className="flex items-center gap-3">
          <img src={userData?.profilePicture} alt="profile" className='h-10 w-10 
        sm:h-12 sm:w-12 md:h-14 md:w-14 rounded-full object-cover border-2 border-slate-600
    flex-shrink-0' />
         <div className='leading-tight min-w-0'>
    <h4 className="font-medium text-sm md:text-base truncate">
      {userData?.firstName}
            </h4>
            <p className="text-green-400 text-xs">
      Online
            </p>
             </div>
</div>
        {/* logout button  */}
        <button className='flex items-center 
        justify-center 
        w-10 h-10   px-3 py-2
        md:w-auto md:h-auto
         md:px-4 md:py-2
    rounded-lg
    cursor-pointer 
    bg-gradient-to-r
    from-violet-600
    to-indigo-600
    hover:scale-105
    transition-all
    duration-300' onClick={logoutHandler}>
          <LogOut size={18} />
           <span className='hidden md:block'>
    Logout
  </span>
        </button>
      </div>
    </div>
  );
}

export default SideBar;
