import axios from 'axios';
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { setToken } from '../redux/slices/auth';
import { useDispatch } from 'react-redux';
import { setUserDetails } from '../redux/slices/user';
const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    email: "",
    password:"",
  })

  const[loading,setLoading]=useState(false)

  const onchangeHandler = (e) =>{
    const name = e.target.name;
    const value = e.target.value;
    
    setFormData(prev => {
      return {
        ...prev,
        [name]:value
      }
    })
  }

  

  const submitHandler = async (e) => {
  e.preventDefault();

  const toastId = toast.loading("login...");
console.log("API URL =", import.meta.env.VITE_API_URL);
  try {
    setLoading(true);

    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/v1/login`,
      formData
    );

    

    if (!response?.data?.success) {
      throw new Error("Error occur during login");
    }


    dispatch(setToken(response.data.token));

    localStorage.setItem("token", response.data.token);

    dispatch(setUserDetails(response.data.user));

    navigate("/home");
    toast.success(response.data.message);

  } catch (error) {

     console.log("FULL ERROR:", error);
  console.log("ERROR MESSAGE:", error.message);
  console.log("ERROR RESPONSE:", error.response);
  console.log("ERROR REQUEST:", error.request);
    toast.error(
      error?.response?.data?.message || "Server not reachable"
    );

  } finally {
    setLoading(false);
    toast.dismiss(toastId);
  }
};
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] px-4 w-full">
      <div className=' w-full
  max-w-lg
  bg-slate-900/80
  backdrop-blur-lg
  border border-slate-700
  rounded-3xl
  p-6 md:p-8
  shadow-2xl
  shadow-blue-500/10'>

        <div className='flex gap-1 flex-col items-center mb-6'>
          <h2 className='text-3xl md:text-4xl font-bold text-white'>Welcome Back</h2>
          <p className='text-gray-400 text-sm md:text-base'>
    Login to continue chatting
  </p>
        </div>
       
        {/* login form */}
        <form action="" className='flex flex-col gap-5 ' onSubmit={submitHandler}>
          {/* email */}
          <label >
                    <p className='text-sm text-gray-300'>Email</p>

                <input type="email" className=' w-full
    bg-[#1e293b]
    text-white
    border border-slate-700
    rounded-xl
    px-4 py-3
    outline-none
    focus:border-blue-500
    transition-all' placeholder='Enter your Email' value={formData.email} onChange={onchangeHandler} name='email'/>
                </label>
          {/* password */}
             <label  >
                    <p className='text-sm text-gray-300'>Password</p>

            <input type="password" className='w-full outline-none
            bg-[#1e293b] 
               text-white border border-slate-700 rounded-xl  px-4 py-3 focus:border-blue-500
transition-all ' placeholder='Enter your Password ' value={formData.password} onChange={onchangeHandler} name='password' />
                </label>

          <div className='flex items-center w-full'>
                         <button disabled={loading} className='w-full
py-3
rounded-xl
font-semibold
text-white
bg-gradient-to-r
from-blue-500
to-indigo-600
hover:scale-[1.02]
transition-all
duration-300
disabled:opacity-60'
              type='submit' >{
                    loading ? (
                        <i className="fa-solid fa-spinner -ml-8 text-white animate-spin text-xl"></i>
                    ) : (
                            "Login "
                    )
                }</button>
               </div>
        </form>
       <div className='mt-6 text-center text-sm text-gray-400'>
                 Don't have an account?
        <Link to="/"
          className='underline text-blue-400  hover:text-blue-300'>Sign up</Link>
            </div>
      </div>
    </div>
  );
}

export default Login;



