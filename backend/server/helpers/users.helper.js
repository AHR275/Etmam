

export async function getFirebaseProviderUid(client, userId) {

    const result = await client.query(
        `
        SELECT provider_user_id
        FROM user_auth_providers
        WHERE user_id = $1
        AND provider = 'firebase'
        LIMIT 1
        `,
        [userId]
    );


    return result.rowCount > 0
        ? result.rows[0].provider_user_id
        : null;
}





export async function syncFirebaseProfileIfLinked(
    client,
    userId,
    profile
){

    const firebaseUid =
        await getFirebaseProviderUid(client,userId);



    if(!firebaseUid){
        return;
    }



    const payload = {};



    if(profile.displayName !== undefined){

        payload.displayName =
            profile.displayName || undefined;

    }



    if(profile.photoURL !== undefined){

        payload.photoURL =
            profile.photoURL || undefined;

    }



    if(Object.keys(payload).length === 0){
        return;
    }



    await firebase.auth()
        .updateUser(
            firebaseUid,
            payload
        );

}

export async function syncFirebaseEmail(
    client,
    userId,
    email
){

    const result =
        await client.query(
            `
            SELECT provider_user_id
            FROM user_auth_providers
            WHERE user_id=$1
            AND provider='firebase'
            LIMIT 1
            `,
            [
                userId
            ]
        );



    if(result.rowCount===0){
        return;
    }



    await firebase.auth()
    .updateUser(
        result.rows[0].provider_user_id,
        {
            email,
            emailVerified:false
        }
    );

}