const { connectMongoDB } = require('../connectionService');
const { getTestCasesByQuestion, getPublicTestCasesByQuestion } = require('../testCaseService');
let questionId = "6932a6123568599567ae551c";
async function test() {
    connectMongoDB();
    let result = await getTestCasesByQuestion(questionId)
    console.log("all testcases\n\n")
    console.dir(result, { depth: null })
    console.log("public testcases\n\n")
    result = await getPublicTestCasesByQuestion(questionId)
    console.dir(result, { depth: null })
}

test();