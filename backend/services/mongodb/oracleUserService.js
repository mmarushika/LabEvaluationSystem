const mongoose = require('mongoose');
const OracleUser = require('../../models/OracleUser');

async function getOracleCredentialsByUser(userId) {
   let oracleCredentials = await OracleUser.findOne(
      {userId: userId}
   ).lean();
   return oracleCredentials;
}

module.exports = {
    getOracleCredentialsByUser
}