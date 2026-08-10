import TeamSidebar from "./TeamSidebar";
import MembersSidebar from "./teamMemebers/MembersSidebar";
import TaskPanel from "./teamTasks/taskPanel";



export default function TeamLayout(){

    return (

        <div

            className="
                h-screen
                flex
                overflow-hidden
                bg-background
                text-foreground
            "

        >



            {/* Left sidebar */}

            {/* 
                Enable later when TeamSidebar is ready

                <TeamSidebar />
            */}





            {/* Main workspace */}

            <main

                className="
                    flex-1
                    min-w-0
                    flex
                    flex-col
                    p-4
                "

            >


                <div

                    className="
                        flex-1
                        rounded-2xl
                        ring-2
                        ring-gray-700
                        overflow-hidden
                    "

                >

                    <TaskPanel />

                </div>


            </main>





            {/* Right sidebar */}

            <MembersSidebar />


        </div>

    );

}