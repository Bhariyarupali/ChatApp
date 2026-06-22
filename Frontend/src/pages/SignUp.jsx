import React, { useState } from 'react'
import toast from 'react-hot-toast';

import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
const SignUp = () => {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const[loading,setLoading]=useState(false)
    const navigate = useNavigate();
    const onchangeHandler = (e) => {
       
        const name = e.target.name;
        const value = e.target.value;

        setFormData(prev => {
            return {
                ...prev,
                [name]:value
            }
        })
    }

    const submitFormData = async (e) => {
        e.preventDefault();

         if (formData.password.length < 8) {
            toast.error("Password must include 8  characters");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error("Password and confirmPassword not matched");
            return;
        }
       

        const toastId = toast.loading("Creating account..... ")
        try {
            setLoading(true);
            const response = await axios.post( `${import.meta.env.VITE_BACKEND_URL}/api/v1/signup`,
  formData)

            if (!response.data.success) {
                throw new Error('Error occur during signup')
            }
           
           
            navigate("/login")
            toast.success(response.data.message);
            setLoading(false);
        }
        catch (error) {
           
            
            toast.error(
                error.response?.data?.message || "Something went wrong"
            )
        } finally {
            toast.dismiss(toastId);
            setLoading(false);
            
        }
      
    }
    
    return (
        <div className='min-h-screen flex w-full items-center justify-center bg-[#0f172a] bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.12),_transparent_70%)] px-4'>
        <div className=' w-full
  max-w-md
  bg-slate-900/80
  backdrop-blur-lg
  border border-slate-700
  rounded-3xl
  p-5 md:p-6
  shadow-2xl
  shadow-blue-500/10'> 
            <div className='flex  flex-col items-center mb-4'>
                <h2 className='text-3xl md:text-4xl font-bold text-white'>Sign Up</h2>
                <p className='text-gray-400 text-sm md:text-base'>Sign up to continue</p>
            </div>

            {/* {Sign up form} */}
            <form action="" className='flex flex-col gap-3' onSubmit={submitFormData}>
                 
                <label className='flex flex-col w-full gap-1' >
                    <p className='text-sm'> First Name</p>

                        <input type="text" className='w-full bg-[#1e293b] outline-none 
                text-white border border-slate-700 rounded-xl  px-4 py-2.5 focus:border-blue-500
transition-all ' placeholder='Enter your first name' value={formData.firstName} onChange={onchangeHandler} name='firstName' />
                </label>

                <label className='flex flex-col w-full gap-1' >
                    <p className='text-sm'> Last Name</p>

                        <input type="text" className='w-full
                        bg-[#1e293b] 
                        outline-none  
                text-white border border-slate-700 rounded-xl  px-4 py-2.5 focus:border-blue-500
transition-all' placeholder='Enter your Last name' value={formData.lastName} onChange={onchangeHandler} name='lastName' />
                </label>

                <label className='flex flex-col w-full gap-1'>
                    <p className='text-sm'>Email</p>

                <input type="email" className='w-full
                        bg-[#1e293b] 
                        outline-none  
                text-white border border-slate-700 rounded-xl  px-4 py-2.5 focus:border-blue-500
transition-all' placeholder='Enter your Email' value={formData.email} onChange={onchangeHandler} name='email'/>
                </label>

                 <label className='flex flex-col w-full gap-1' >
                    <p className='text-sm'>Password</p>

                <input type="password" className='w-full
                        bg-[#1e293b] 
                        outline-none  
                text-white border border-slate-700 rounded-xl  px-4 py-2.5 focus:border-blue-500
transition-all' placeholder='Enter your Password ' value={formData.password} onChange={onchangeHandler} name='password'/>
                </label>

                 <label className='flex flex-col w-full gap-1' >
                    <p className='text-sm'>Confirm Password</p>

                <input type="password" className='w-full
                        bg-[#1e293b] 
                        outline-none  
                text-white border border-slate-700 rounded-xl  px-4 py-2.5 focus:border-blue-500
transition-all' placeholder=' Confirm  your Password' value={formData.confirmPassword} onChange={onchangeHandler} name='confirmPassword'/>
                    </label>
                    
                    {/* button */}
                    <div className='flex items-centerw-full'>
                         <button disabled={loading} className='w-full
py-2.5
rounded-xl
font-semibold
text-white
bg-gradient-to-r
from-blue-500
to-indigo-600
hover:scale-[1.02]
hover:shadow-lg
hover:shadow-blue-500/30
transition-all
duration-300
disabled:opacity-60' type='submit' >{
                    loading ? (
                        <i className="fa-solid fa-spinner -ml-8 text-black animate-spin text-white text-lg"></i>
                    ) : (
                            "Create Account"
                    )
                }</button>
               </div>
               
            </form>

           
      <div className='mt-4 text-center text-sm text-gray-400'>
                Already have an account?
                <Link to={"/login"}className='underline text-blue-400 hover:text-blue-300 '>Sign in</Link>
            </div>
        </div>
       </div>
    )
}

export default SignUp;