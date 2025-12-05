const { parseInput } = require('../../utils/dbms/parser');
const {
    initEvaluationEnvironment,
    initTestCaseEnvironment,
    clearEvaluationEnvironment,
    clearTestCaseEnvironment
} = require('../oracle/evaluationEnvironmentService');

async function generateEvaluationReport
({
    userId: userId, 
    moduleId: moduleId, 
    questionId: questionId, 
    schemas: schemas, 
    type: type,
    testCases: testCases, 
    code: code,
    evaluateFn : evaluateFn,
    singleQuery : singleQuery
}) {
    let submission = {
        userId: userId,
        moduleId: moduleId,
        questionId: questionId,
        testCases: [],
        code: code,
    }

    if(singleQuery) {
        const parsedCode = parseInput(code);
        // Check if the query has more then one lines
        if(parsedCode.length != 1) {
            submission.testCases = testCases.map(i => ({
                testCaseId : i._id,
                passed : false,
                errorMsg : "Too many queries",
                output : {
                    table : [],
                    variables : [],
                    dbms_output : []
                },
                submissionStatus : "Error"
            }));
            console.log("Error", parsedCode.length, parsedCode);
            return submission;
        } else {
            code = parsedCode[0];
        }
    }
    if(type != 'CREATE') {
        await clearEvaluationEnvironment(userId);
    }
    await initEvaluationEnvironment(userId, type, schemas, code);
    for await (const testCase of testCases) {
        await initTestCaseEnvironment(userId, testCase.input.tables)
        let testCaseResult = await evaluateFn(userId, type, code, testCase);
        submission.testCases.push(testCaseResult)
        await clearTestCaseEnvironment(userId, schemas);
    }
    await clearEvaluationEnvironment(userId);
    return submission;
}

module.exports = { generateEvaluationReport };
