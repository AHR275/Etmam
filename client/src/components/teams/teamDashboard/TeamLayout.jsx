
import TeamSidebar from "./TeamSidebar";
import MembersSidebar from "./MembersSidebar";
// import ChatPanel from "./ChatPanel";
import TaskPanel from "./taskPanel";



export default function TeamLayout(){

    return (

        <div
            className="
                h-screen
                flex
                overflow-hidden
                bg-gray-100
            "
        >


            {/* Left sidebar */}

            {/* <TeamSidebar /> */}



            {/* Center */}

            <main
                className="
                    flex-1
                    flex
                    flex-col
                "
            >

                {/* <ChatPanel /> */}

                <TaskPanel />

            </main>



            {/* Right sidebar */}

            <MembersSidebar />


        </div>

    );

}