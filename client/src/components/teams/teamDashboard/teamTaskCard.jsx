export default function TeamTaskCard({
    task
}) {


    function formatDate(date){

        if(!date) return null;

        return new Date(date)
            .toLocaleDateString();

    }



    return (

        <div

            className="
                bg-bacground
                border border-gray-200
                rounded-2xl
                p-4
                shadow-sm
                hover:shadow-md
                transition
                space-y-3
            "

        >



            {/* Header */}

            <div
                className="
                    flex
                    justify-between
                    gap-3
                    items-start
                "
            >


                <div className="flex-1">


                    <h3
                        className="
                            font-black
                            text-base
                            leading-tight
                        "
                    >

                        {task.title}

                    </h3>


                    {
                        task.description && (

                            <p
                                className="
                                    mt-1
                                    text-sm
                                    text-gray-600
                                    line-clamp-2
                                "
                            >

                                {task.description}

                            </p>

                        )
                    }


                </div>




                {
                    task.status && (

                        <span

                            className="
                                shrink-0
                                text-xs
                                font-bold
                                px-3
                                py-1
                                rounded-full
                                bg-background
                                capitalize
                            "

                        >

                            {task.status}

                        </span>

                    )
                }


            </div>






            {/* Assignee */}

            {
                task.assignee && (

                    <div
                        className="
                            flex
                            items-center
                            gap-2
                            bg-background

                            rounded-xl
                            p-2
                        "
                    >


                        {
                            task.assignee.avatar_url

                            ?

                            <img

                                src={task.assignee.avatar_url}

                                className="
                                    w-8
                                    h-8
                                    rounded-full
                                "

                            />

                            :

                            <div

                                className="
                                    w-8
                                    h-8
                                    rounded-full
                                    bg-background
                                    flex
                                    items-center
                                    justify-center
                                    font-bold
                                    text-sm
                                "

                            >

                                {
                                    task.assignee.name?.[0]
                                }

                            </div>

                        }



                        <div>

                            <p
                                className="
                                    text-xs
                                    text-gray-500
                                "
                            >

                                Assigned to

                            </p>


                            <p
                                className="
                                    font-bold
                                    text-sm
                                "
                            >

                                {task.assignee.name}

                            </p>


                        </div>


                    </div>

                )
            }






            {/* Details */}

            <div

                className="
                    grid
                    grid-cols-2
                    gap-2
                    text-xs
                "

            >



                {
                    task.difficulty && (

                        <Info
                            label="Difficulty"
                            value={task.difficulty}
                        />

                    )
                }



                {
                    task.importance && (

                        <Info
                            label="Importance"
                            value={task.importance}
                        />

                    )
                }



                {
                    task.due_at && (

                        <Info
                            label="Due"
                            value={
                                formatDate(task.due_at)
                            }
                        />

                    )
                }




                {
                    task.time_of_day && (

                        <Info
                            label="Time"
                            value={task.time_of_day}
                        />

                    )
                }



            </div>







            {/* Footer */}

            <div

                className="
                    flex
                    justify-between
                    items-center
                    pt-2
                    border-t
                    text-xs
                    text-gray-500
                "

            >


                <span>

                    {
                        task.type
                    }

                </span>




                {
                    task.created_at && (

                        <span>

                            Created:
                            {" "}
                            {formatDate(task.created_at)}

                        </span>

                    )
                }


            </div>



        </div>

    );

}





function Info({
    label,
    value
}){

    return (

        <div

            className="
                bg-background
                rounded-lg
                px-3
                py-2
            "

        >

            <p
                className="
                    text-gray-500
                "
            >

                {label}

            </p>


            <p
                className="
                    font-bold
                    capitalize
                "
            >

                {value}

            </p>


        </div>

    );

}