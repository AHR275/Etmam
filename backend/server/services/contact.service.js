import firebase from "../middleware/firebase.js";







export async function updateContact(
    client,
    {
        userId,
        type,
        value,
        enabled
    }
){


    const normalizedValue =
        String(value ?? "")
        .trim()
        .toLowerCase();



    if(!normalizedValue){

        await client.query(
            `
            DELETE FROM contacts
            WHERE user_id=$1
            AND contact_type=$2
            `,
            [
                userId,
                type
            ]
        );


        return;

    }





    const exists =
        await checkContactExists(
            client,
            type,
            normalizedValue,
            userId
        );



    if(exists.rowCount > 0){

        throw new Error(
            `${type} already used`
        );

    }





    const current =
        await getUserContact(
            client,
            userId,
            type
        );



    const changed =
        current.rowCount === 0 ||
        current.rows[0].contact_value !== normalizedValue;





    await client.query(
        `
        INSERT INTO contacts
        (
            user_id,
            contact_type,
            contact_value,
            is_verified,
            is_enabled
        )
        VALUES
        (
            $1,
            $2,
            $3,
            $4,
            COALESCE($5,TRUE)
        )

        ON CONFLICT
        (
            user_id,
            contact_type
        )

        DO UPDATE SET

            contact_value = EXCLUDED.contact_value,

            is_verified =
                CASE
                    WHEN contacts.contact_value 
                    <> EXCLUDED.contact_value
                    THEN FALSE
                    ELSE contacts.is_verified
                END,

            is_enabled =
                COALESCE(
                    EXCLUDED.is_enabled,
                    contacts.is_enabled
                )

        `,
        [
            userId,
            type,
            normalizedValue,
            !changed,
            enabled
        ]
    );




    return {
        changed
    };

}