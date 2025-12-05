const oracledb = require('oracledb');
const appConfig = require('../../config/appConfig.js');
const { getOracleCredentialsByUser } = require('../mongodb/oracleUserService.js');


const userPools = new Map(); // username => { pool, lastUsed }

async function initUserPool(userId) {
  const existing = userPools.get(userId);
  if (existing) {
    existing.lastUsed = Date.now();
    return existing.pool;
  }
  const user = await getOracleCredentialsByUser(userId);
  const pool = await oracledb.createPool({
    user: user.oracleUsername,
    password: user.oraclePassword,
    connectString: appConfig.oracledb.connectString,
    poolMin: 0,
    poolMax: 3,
    poolTimeout: 60,
  });

  userPools.set(userId, { pool, lastUsed: Date.now() });
  console.log(`Created pool for user: ${userId}`);
  return pool;
}

async function getUserConnection(userId) {
  const pool = await initUserPool(userId);
  return await pool.getConnection();
}

async function cleanUpIdlePools(idleTimeoutMs = 10 * 60 * 1000) {
  const now = Date.now();
  for (const [userId, { pool, lastUsed }] of userPools.entries()) {
    if (now - lastUsed > idleTimeoutMs) {
      await pool.close();
      userPools.delete(userId);
      console.log(`Closed idle pool for user: ${userId}`);
    }
  }
}

async function closeAllUserPools() {
  for (const { pool } of userPools.values()) {
    await pool.close(10); // wait 10s for active connections
  }
  userPools.clear();
  console.log('All user pools closed');
}

module.exports = {
  initUserPool,
  getUserConnection,
  cleanUpIdlePools,
  closeAllUserPools
}