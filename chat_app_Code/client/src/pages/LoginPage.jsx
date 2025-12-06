import React, { useContext, useState, useEffect } from 'react'
import assets from '../assets/assets'
import { AuthContext } from '../../context/AuthContext'
import { FaEye, FaEyeSlash } from 'react-icons/fa';


const LoginPage = () => {

  const [currState, setCurrState] = useState("Sign up")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false);
  const [bio, setBio] = useState("")
  const [isDataSubmitted, setIsDataSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const storedEmail = localStorage.getItem("savedEmail");
    const storedPassword = localStorage.getItem("savedPassword");

    if (storedEmail && storedPassword) {
      setEmail(storedEmail);
      setPassword(storedPassword);
      setRememberMe(true);
    }
  }, []);


  const {login} = useContext(AuthContext)

  const onSubmitHandler = (event)=>{
    event.preventDefault();

    if(currState === 'Sign up' && !isDataSubmitted){
      setIsDataSubmitted(true)
      return;
    }

    login(currState=== "Sign up" ? 'signup' : 'login', {fullName, email, password, bio});

    // ------ Remember Me Logic -----
    if (currState === "Login") {
          if (rememberMe) {
            localStorage.setItem("savedEmail", email);
            localStorage.setItem("savedPassword", password);
          } else {
            localStorage.removeItem("savedEmail");
            localStorage.removeItem("savedPassword");
          }
        }
  }

  return (
    <div className='min-h-screen bg-cover bg-center flex items-center justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2x1 px-4'>

      {/* -------------------left----------------- */}
      <img src={assets.logo_big} alt="" className='w-[min(30vw, 250px)] hidden md:block' />

      {/* -------------------right------------------- */}
      <form onSubmit={onSubmitHandler} className=' border-2 bg-white/90 backdrop-blur-md text-gray-800 font-medium border-gray-300 p-6 flex flex-col gap-6 rounded-lg shadow-lg w-full max-w-[420px]'>
        <h2 className='font-medium text-2xl flex justify-between items-center'>
          {currState}
          {isDataSubmitted && <img onClick={()=> setIsDataSubmitted(false)} src={assets.arrow_icon} alt='' className='w-5 cursor-pointer' />}
          
        </h2>

        {currState === "Sign up" && !isDataSubmitted && (
          <input onChange={(e)=>setFullName(e.target.value)} value={fullName} type='text' className='p-2 border border-gray-500 rounded-md focus:outline-none' placeholder='Full Name' required/>
        )}

        {!isDataSubmitted && (
          <>
          <input onChange={(e)=>setEmail(e.target.value)} value={email} 
          type="email" placeholder='Email Address' required className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500' />

        <div className="relative">
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            type={showPassword ? "text" : "password"}
            placeholder='Password'
            required
            className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full'
          />

          {/* Eye Icon */}
          <span
            onClick={() => setShowPassword(!showPassword)}
            className='absolute right-3 top-2 cursor-pointer text-gray-400'
          >
            {showPassword ? "👁️" : "🙈"}
          </span>
          </div>

        </>
        )}

        {
          currState === "Sign up" && isDataSubmitted && (
            <textarea onChange={(e)=>setBio(e.target.value)} value={bio} rows={4} className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500' placeholder='provide a short bio...' required></textarea>
          )
        }

        <div className="flex items-center gap-2 text-sm text-gray-800">
          <input 
            type="checkbox" 
            checked={rememberMe} 
            onChange={(e) => setRememberMe(e.target.checked)} 
        />
          <p>Remember me</p>
        </div>

        <button type='submit' className='py-3 bg-gradient-to-r from-purple-600 to-violet-800 text-white font-semibold rounded-md cursor-pointer shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200'>
          {currState === "Sign up" ? "Create Account" : "Login Now"}
        </button>


        <div className='flex flex-col gap-2'>
          {currState === "Sign up" ? (
            <p className='text-sm text-gray-600'>Already have an account? <span onClick={()=>{setCurrState("Login"); setIsDataSubmitted(false)}} className='font-medium text-violet-500 cursor-pointer'>Login here</span></p>
          ) : (
            <p className='text-sm text-gray-600'>Create an account <span onClick={()=>{setCurrState("Sign up")}} className='font-medium text-violet-500 cursor-pointer'>Click here</span></p>
          )}
        </div>


      </form>
    </div>
  )
}

export default LoginPage
