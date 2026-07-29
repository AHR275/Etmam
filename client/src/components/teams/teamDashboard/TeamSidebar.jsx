// import {
//     useTeam
// } from "../../../contexts/TeamContext";


export default function TeamSidebar(){


    const {
        team
    } = useTeam();



    return (

        <>

            
                {team}
            


        </>

    );

}