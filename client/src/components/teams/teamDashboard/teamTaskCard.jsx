export default function TeamTaskCard({
    task
}) {


    return (

        <div

            className="
                bg-white
                border
                rounded-lg
                p-3
                shadow-sm
            "

        >


            <div
                className="
                    flex
                    justify-between
                    items-start
                "
            >


                <h3
                    className="
                        font-semibold
                    "
                >

                    {task.title}

                </h3>


                {
                    task.status && (

                        <span
                            className="
                                text-xs
                                px-2
                                py-1
                                rounded
                                bg-gray-100
                            "
                        >

                            {task.status}

                        </span>

                    )
                }


            </div>



            {
                task.description && (

                    <p
                        className="
                            text-sm
                            text-gray-600
                            mt-2
                        "
                    >

                        {task.description}

                    </p>

                )
            }




            <div
                className="
                    flex
                    justify-between
                    mt-3
                    text-xs
                    text-gray-500
                "
            >


                {
                    task.assignee && (

                        <span>

                            Assigned to:
                            {" "}
                            {task.assignee.name}

                        </span>

                    )
                }



                {
                    task.priority && (

                        <span>

                            {task.priority}

                        </span>

                    )
                }


            </div>


        </div>

    );

}