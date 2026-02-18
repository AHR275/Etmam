import { useState,useEffect, useRef } from "react";
import { SERVER_URL } from "../app/js/config";
import { useNavigate } from "react-router-dom";




export default function SignIn({setIsLoading,onSubmit,errors}){
    const navigate = useNavigate();

    // if(!isOpen)return null; 
    // const [name,setName]=useState('');
    const [username,setUsername]=useState('');
    // const [email,setEmail]=useState('');
    const [password,setPassword]=useState('');

    

    // const [errors,setErrors]=useState({});










    return(
<>

    
    {/* sign In dialog  */}

        <form className="flex flex-column gap-2 mb-[10px]"
        onSubmit={(e)=>onSubmit(e,username,password)}
         >
            <div className="flex flex-column gap-4">

                <div>
                    <label htmlFor='username'>Username/Email</label>
                    <input required type="username" name="username" placeholder="Enter your username "   
                    value={username} onChange={(e)=>{setUsername(e.currentTarget.value)}}
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {errors.username ? <p style={{ color: "red", fontSize: "12px" }}>{errors.username}</p> : null}
                </div>

  

                <div>
                    <label htmlFor='password'>Password</label>
                    <input required type="password" name="password" placeholder="Enter your password "   
                    value={password} onChange={(e)=>{setPassword(e.currentTarget.value)}}
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {errors.password ? <p style={{ color: "red", fontSize: "12px" }}>{errors.password}</p> : null}
                </div>
            </div>
            <button type="submit" 
            className="flex  items-center align-items justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-2 hover:opacity-90 transition-opacity
            w-fit-content"
            > Sign In </button>

        </form>
   
  </>
    )
}