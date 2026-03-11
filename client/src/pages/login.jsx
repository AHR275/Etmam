import Register from "../components/logins/register";
import { useSearchParams } from "react-router-dom";

export default function Login(){
    const [searchParams] = useSearchParams();
    const isSignin = searchParams.get("isSignin") !== "false";
    return(
        <Register isSignin={isSignin} >

        </Register>
    )
}