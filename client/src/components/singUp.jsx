import { useState,useEffect, useRef } from "react";
// import uploadAvatar from "../js/uploadAvatar";
// import uploadAvatar from "../app/js/uploadAvatar"
import { SERVER_URL } from "../app/js/config";




export default function SignUp({setIsLoading,onSubmit,errors}){

    // if(!isOpen)return null; 
    const [name,setName]=useState('');
    const [username,setUsername]=useState('');
    const [email,setEmail]=useState('');
    const [password,setPassword]=useState('');
    const [repeatePassword,setRepeatePassword]=useState('');

    


    // const [errors,setErrors]=useState({});

    

    





    return(
    <>
    
    {/* sign up dialog  */}


        <form className="flex flex-column gap-2 mb-[10px]" onSubmit={(e)=>onSubmit(e,name,username,email,password)}>
            <div className="flex flex-column gap-4">
                <div>
                    <label htmlFor='name'>Name</label>
                    <input required type="text" name="name" placeholder="Enter your name "   
                    value={name} onChange={(e)=>{setName(e.currentTarget.value)}} 
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    // onInputCapture={isValid}
                    />
                    {errors.name ? <p style={{ color: "red", fontSize: "12px" }}>{errors.name}</p> : null}
                </div>

                <div>
                    <label htmlFor='username'>Username</label>
                    <input required type="username" name="username" placeholder="Enter your username "   
                    value={username} onChange={(e)=>{setUsername(e.currentTarget.value)}}
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {errors.username ? <p style={{ color: "red", fontSize: "12px" }}>{errors.username}</p> : null}
                </div>

                <div>
                    <label htmlFor='email'>Email</label>
                    <input required type="email" name="email" placeholder="Enter your email "   
                    value={email} onChange={(e)=>{setEmail(e.currentTarget.value)}}
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {errors.email ? <p style={{ color: "red", fontSize: "12px" }}>{errors.email}</p> : null}
                </div>

                <div>
                    <label htmlFor='password'>Password</label>
                    <input required type="password" name="password" placeholder="Enter your password "   
                    value={password} onChange={(e)=>{setPassword(e.currentTarget.value)}}
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {errors.password ? <p style={{ color: "red", fontSize: "12px" }}>{errors.password}</p> : null}
                </div>
                <div>
                    <label htmlFor='password'>Repeate Password</label>
                    <input required type="password" name="password" placeholder="Enter your password "   
                    value={repeatePassword} onChange={(e)=>{setRepeatePassword(e.currentTarget.value)}}
                    className="w-full px-4 py-2 bg-input-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {errors.repeatePassword ? <p style={{ color: "red", fontSize: "12px" }}>{errors.password}</p> : null}
                </div>

            </div>
            <button type="submit"
             className="flex  items-center  justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-2 hover:opacity-90 transition-opacity
            "
            >Sign up </button>

        </form>

    </>

    )
}