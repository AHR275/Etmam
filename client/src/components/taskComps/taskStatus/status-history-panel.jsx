import {
    Clock,
    CalendarDays
} from "lucide-react";

import { TaskStatusBadge } from "./task-status-badge";


export function StatusHistoryPanel({
    history = [],
    loading = false
}) {


    if(loading){

        return (
            <div className="
                mb-4
                border-y
                border-border
                py-3
                text-sm
                text-muted-foreground
            ">
                Loading status history...
            </div>
        );

    }



    if(!history.length){

        return (
            <div className="
                mb-4
                border-y
                border-border
                py-3
                text-sm
                text-muted-foreground
                h-[200px]
            ">
                No status history yet.
            </div>
        );

    }



    return (

        <div className="
            mb-4
            border-y
            border-border
            py-3
        ">


            <div className="
                h-[200px]
                overflow-y-auto
            ">


                {
                    history.map((item,index)=>(


                        <div

                            key={`${item.status_date}-${item.status}`}

                            className={`
                                py-2
                                ${
                                    index !== history.length - 1
                                    ?
                                    "border-b border-border"
                                    :
                                    ""
                                }
                            `}

                        >



                            <div className="
                                flex
                                
                                items-center
                                gap-2
                            ">


                                <TaskStatusBadge
                                    status={item.status}
                                />

                                    <div className="
                                mt-2
                                flex
                                items-center
                                gap-1
                                text-xs
                                text-muted-foreground
                            ">


                                <CalendarDays
                                    className="
                                        w-3
                                        h-3
                                    "
                                />


                                <span>
                                    Status date:
                                </span>


                                <span>
                                    {item.status_date}
                                </span>


                            </div>



                                


                            </div>





                        



                        </div>


                    ))
                }


            </div>


        </div>

    );

}