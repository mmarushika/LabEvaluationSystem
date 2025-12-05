const { executeSQL, executePLSQL} = require('../oracle/executionService');
const { compareTables } = require('../../utils/dbms/evaluation');
const { 
    buildSelectTableQuery,
    buildSelectAllTableNamesQuery
} = require('../../utils/dbms/queryBuilder');

async function evaluatePLSQL(userId, type, plsql, testCase) {
    // console.log("EVALUATE PLSQL TESTCASE", testCase);
    let testCaseResult = {
        testCaseId: testCase._id
    }
    try {
        let options = {
            callName : testCase.callName,
            variables : testCase.input.variables,
            returnValue : testCase.input.returnValue,
            query: testCase.validationQuery
        }

        // Execute PL/SQL Procedure
        const {variables, dbms_output, returnValue } = await executePLSQL(
            userId, 
            plsql,
            type,
            options
        );

        // Get result tables
        let tableNames = await executeSQL(userId, buildSelectAllTableNamesQuery());
        tableNames = tableNames.map(i => i.TABLE_NAME);
        let resultTables = {};
        for (const tableName of tableNames) {
            resultTables[tableName] = await executeSQL(userId, buildSelectTableQuery(tableName));
        }

        let status = true;
        let results = {
            tables : tableNames.map(name => (
                {
                    tableName: name,
                    rows: resultTables[name]
                }
            )),
            variables: Object.keys(variables).map(key => ({name: key, value: variables[key]})),
            dbms_output: dbms_output
        }

        // For each table compare the result tables after execution to stored output tables
        if(testCase.outputTypes.includes("tables")) {
            for(const table of testCase.output.tables) {
                if(!compareTables(resultTables[table.tableName], table.rows)) {
                    status = false;
                } 
            }
        }

        // Compare each variable 
        if(testCase.outputTypes.includes("variables")) {
            for(const variable of testCase.output.variables) {
                if(variable.value !== variables[variable.name]) {
                    status = false;
                }
            }
        }

        // Compare dbms_output
        if(testCase.outputTypes.includes("dbms_output")) {
            if (testCase.output.dbms_output.length == dbms_output.length) {
                for (let i = 0; i < testCase.output.dbms_output.length; i++) {
                    if (dbms_output[i].trim() !== testCase.output.dbms_output[i].trim()) {
                        status = false;
                        break;
                    }
                }
            } else {
                status = false;
            }
        }

        // Compare return value
        if(testCase.outputTypes.includes("returnValue")) {
            if(returnValue !== testCase.output.returnValue.value) {
                status = false;
            }
        }

        testCaseResult = {
            errorMsg: null,
            passed: status,
            output: results
        }
    } catch (error) {
        console.log(error.stack);
        testCaseResult = {
            errorMsg: error.message,
            passed: false,
            output: {
                tables: [],
                variables: [],
                dbms_output: []
            }
        }
    } finally {
        console.log("testcase result\n");
        console.dir(testCaseResult, { depth : null})
        return testCaseResult;
    }
}

module.exports = {
    evaluatePLSQL
}