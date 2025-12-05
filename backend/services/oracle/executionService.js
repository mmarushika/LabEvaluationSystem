const oracledb = require('oracledb');
const { buildPLSQLCall, buildBindVariables } = require('../../utils/dbms/queryBuilder');
const { getUserConnection } = require('../oracle/connectionPoolService');
const { parseResult } = require('../../utils/dbms/parser');

async function executeSQL(userId, sql, binds = {}) {
    let connection;
    try {
        // Get user connection from the pool   
        connection = await getUserConnection(userId);

        let result = await connection.execute(sql, binds, { resultSet: true, autoCommit: true })
        if(result.resultSet) {
            result = await parseResult(result);
        }
        return result;
    } catch (error) {
        console.error(`Error executing SQL : ${error.message}`);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeErr) {
                console.error("Error while closing connection:", closeErr.message);
            }
        }
    }
}
async function executeManySQL(userId, sql, binds = []) {
    let connection;
    try {
        // Get user connection from the pool   
        connection = await getUserConnection(userId);

        let result = await connection.executeMany(sql, binds, { autoCommit: true })
        return result;
    } catch (error) {
        console.error(`Error executing many SQL : ${error.message}`);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeErr) {
                console.error("Error while closing connection:", closeErr.message);
            }
        }
    }
}

async function executePLSQL(userId, plsql, type, options) {
    const { callName, variables, returnValue, query } = options;
    let connection;
    try {
        // Get user connection from the pool  
        connection = await getUserConnection(userId);

        // Set dbms_output 
        await connection.execute(`
            BEGIN
                DBMS_OUTPUT.ENABLE(NULL); -- NULL means unlimited buffer size
             END;
        `);

        let callResult = null;
        // console.log(variables,  buildBindVariables(variables));
        switch (type) {
            case 'PROCEDURE':
                console.log("Executing Procedure");
                // Execute stored procedure
                callResult = await connection.execute(`
                    BEGIN
                        ${buildPLSQLCall(callName, variables)};
                        COMMIT;
                    END;`
                    ,
                    buildBindVariables(variables)
                );
                break;
            case 'FUNCTION':
                // Execute stored function
                callResult = await connection.execute(`
                    BEGIN
                        :returnVal := ${buildPLSQLCall(callName, variables)};
                        COMMIT;
                    END;`
                    ,
                    buildBindVariables(variables, returnValue)
                );
                break;
            case 'BLOCK':
                // Execute anonymous block
                await connection.execute(plsql, [], { autoCommit: true });
                break;
            case 'TRIGGER':
                // Excute triggering query
                await connection.execute(query, [], { autoCommit: true });
        }

        // Retrieve DBMS_OUTPUT
        const dbmsResult = await connection.execute(`
            BEGIN
                DBMS_OUTPUT.GET_LINES(:lines, :numlines);
            END;`,
            {
                lines: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxArraySize: 1000 },
                numlines: { dir: oracledb.BIND_INOUT, type: oracledb.NUMBER, val: 1000 },
            }
        );
        const { returnVal, ...resultVariables } = callResult?.outBinds ?? {};
        let output = {
            variables: resultVariables, // variables object
            dbms_output: dbmsResult.outBinds.lines.filter(line => line !== null),
            returnValue: returnVal
        }
        return output;
    } catch (error) {
        console.error(`Error executing PL/SQL : ${error.message}`);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (closeErr) {
                console.error("Error while closing connection:", closeErr.message);
            }
        }
    }
}

module.exports = {
    executeSQL,
    executeManySQL,
    executePLSQL
}