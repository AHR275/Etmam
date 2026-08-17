
export async function getUserContact(
    client,
    userId,
    type
){

    return await client.query(
        `
        SELECT 
            contact_value,
            is_verified,
            is_enabled
        FROM contacts
        WHERE user_id = $1
        AND contact_type = $2
        LIMIT 1
        `,
        [
            userId,
            type
        ]
    );

}





export async function checkContactExists(
    client,
    type,
    value,
    userId
){

    return await client.query(
        `
        SELECT user_id
        FROM contacts
        WHERE contact_type = $1
        AND contact_value = $2
        AND user_id <> $3
        LIMIT 1
        `,
        [
            type,
            value,
            userId
        ]
    );

}

