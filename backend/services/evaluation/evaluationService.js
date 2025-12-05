const { generateEvaluationReport } = require('./evaluationReportService');
const { evaluateDDL } = require('./evaluateDDL');
const { evaluateDML } = require('./evaluateDML');
const { evaluatePLSQL } = require('./evaluatePLSQL');
const { evaluateConstraint } = require('./evaluateConstraint');

async function evaluateCode(payload, question, testCases) {
    // console.log('question\n');
    // console.dir(question, {depth: null});
    // console.log('testcases\n');
    // console.dir(testCases, {depth: null});
    try {
        let options = {
            userId: payload.userId,
            taskId: payload.taskId,
            questionId: question._id,
            schemas: question.schemas,
            type: question.subType,
            testCases: testCases.map(testCase => ({
                ...testCase,
                outputTypes : question?.outputTypes,
                validationQuery : question?.validationQuery,
                callName : question?.solutionCallName,
            })),
            code: payload.code,
            evaluateFn: null,
            singleQuery: true
        }
        let result;
        const evaluatorMap = {
            DDL: evaluateDDL,
            DML: evaluateDML,
            CONSTRAINT: evaluateConstraint,
            PLSQL: evaluatePLSQL,
        };
        let key = question?.type.toUpperCase();
        options.evaluateFn = evaluatorMap[key];
        if (!options.evaluateFn) {
            throw new Error(`Unsupported question type: ${question.type}`);
        }
        options.singleQuery = (key === 'PLSQL') ? false : true;
        result = await generateEvaluationReport(options);
        return result;
    } catch (err) {
        console.error('Error in evaluateCode:', err);
        throw err;
    }
}

module.exports = {
    evaluateCode
}