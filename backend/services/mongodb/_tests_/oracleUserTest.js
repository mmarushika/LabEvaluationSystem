const { connectMongoDB } = require('../connectionService');
const { getOracleCredentialsByUser } = require('../oracleUserService');
const OracleUser = require('../../../models/OracleUser');

let userId = "68628cd1d16c5e1f19ae9c9c";
let oracleUsername = "c##mm";
let oraclePassword = "mgm2005";

async function test() {
    connectMongoDB();
    await OracleUser.create({
        userId: userId,
        oracleUsername: oracleUsername,
        oraclePassword: oraclePassword,
    })
    let result = await getOracleCredentialsByUser(userId)
    console.log("all testcases\n\n")
    console.dir(result, { depth: null })
}

test();