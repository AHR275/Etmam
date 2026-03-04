import { SERVER_URL } from "../app/js/config";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import SignUp from "./singUp";
import SignIn from "./signIn";
import LoadingScreen from "./loadingScreen";
import Alert from "./alert";




export default function Register({isSignin }){
    const navigate = useNavigate()
    // if(!isOpen)return null;
    const [isLoading,setIsLoading]=useState(false)

    // alert
    const [isAlert, setIsAlert] = useState(false);
    const [alertVariant, setAlertVariant] = useState("info");
    const [alertTitle, setAlertTitle] = useState("");
    const [alertDescription, setAlertDescription] = useState("");

    const [errors,setErrors]=useState({});


    const setAlert = (title, description, variant = "info") => {
        setIsAlert(true);
        setAlertTitle(title);
        setAlertDescription(description);
        setAlertVariant(variant);
    };





    const  [isSigninCopy,setIsSigninCopy]= useState(isSignin);

    const handleToggle=()=>{
        
        isSigninCopy?setIsSigninCopy(false):setIsSigninCopy(true);
        
    }



    
    const handleSignin = async (e,username,password) => {
        e.preventDefault();
        setIsLoading(true);
        // await new Promise(r => setTimeout(r, 800));
        try{

                console.log("server Url : ", SERVER_URL)
    
                const res = await fetch(`${SERVER_URL}/users/signin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username, password }),
            });
    
            const data = await res.json().catch(() => ({}));
            setErrors(data.errors);
            
            if (!res.ok) {
                setIsLoading(false);
    
                console.log("Login failed:", data);
                setAlert("Failed to sign in ","Please check the data you inserted ","error")

                return;
            }
            
            console.log("Login success:", data);
            // setIsLoading(false);

            setAlert("Sign in successfully","You have been signed in successfully","success")
    
            // onClose();
            // window.location.reload(window.location.hostname)
            navigate("/dashboard")
        }catch(err){
            console.error(err.message);
        }finally{
        }
    
    
    };

    const handleSignup = async (e,name,username,email,password,repeatePassword) => {
    
            e.preventDefault();
            setIsLoading(true)
            setErrors({});

            if(password!==repeatePassword){
                console.error("does not match ")
                setErrors((prev) => ({
                ...prev,
                repeatePassword: "Passwords don't match",
                }));
                setAlert("Failed to create an account  ","Password does not match ","error")

                setIsLoading(false);
            
                return ;
            } 
    
            // const Timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            
            // if(!avatar_url) return null ; 
    
    
    
            try {
                const timezone =Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
                const body = { name, username, email, password,timezone };
                console.log("signup payload:", body);
    console.log("POST url:", `${SERVER_URL}/users/signup`);
    
                const res = await fetch(`${SERVER_URL}/users/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                });
    
                const data = await res.json();
    
                if (!res.ok) {
                    setIsLoading(false)

                    setErrors(data.errors || {});
                    setAlert("Failed to create an account  ","Check the information you have inserted ","error")

                return;
                }
    
                    console.log("Success:", data);
                    
                    setAlert("Created an account  successfully","Your account has been created susuccessfully, start you journey","success")
                    setIsLoading(false)

                    // onClose();
                    // window.location.reload();
                    // navigate("/dashboard");
                    setIsSigninCopy(true)

            } 
            catch (err) {
                    console.error("Fetch failed:", err);

            }finally{
            }
            
    
            
        };
    return(<>
   
        {isLoading && <LoadingScreen show={isLoading}></LoadingScreen>}
        <div className="  min-h-screen bg-background text-foreground flex items-center justify-center px-6">
    <Alert
        title={alertTitle}
        description={alertDescription}
        variant={alertVariant}
        onClose={() => setIsAlert(false)}
        isOpen={isAlert}
    />
      {/* Backdrop */}
 
        <div  className="relative bg-card border border-border rounded-lg shadow-lg max-w-[500px] w-full max-h-[90vh] overflow-y-auto p-6 z-1">
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-card pb-2">
                <h2 className="text-xl font-semibold">
                    {isSigninCopy?"Sign In":"Sign Up"}
                    
                    </h2>
                <button className="p-2 hover:bg-secondary rounded-circle transition-colors" aria-label="Close dialog"
                // onClick={onClose}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-x w-5 h-5">
                    <path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
                </button>
            </div>
            {isSigninCopy?  <SignIn setIsLoading={setIsLoading} onSubmit={handleSignin} errors={errors} ></SignIn>:
                            <SignUp setIsLoading={setIsLoading} onSubmit={handleSignup} errors={errors}></SignUp>
            }
            <div className="flex flex-row gap-2  justify-between">
                <p className="text-muted-foreground align-center my-auto">
                    {isSigninCopy?"You don't have an account":"You already have an account"}

                </p>
                <button className="flex flex-auto items-center justify-center gap-2 px-2 py-2 bg-primary text-primary-foreground rounded-2 hover:opacity-90 transition-opacity " aria-label="Toggle Dialoge"
                    onClick={handleToggle}       
                    >
                    {isSigninCopy?"Create a new account":"Sign in to your account"}
                </button>
            </div>
        </div>









      
      
      
    </div>

    </>)
}