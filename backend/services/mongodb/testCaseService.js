const mongoose = require('mongoose');
const DBMSTestCase = require('../../models/DBMSTestCase');

async function getTestCasesByQuestion(questionId) {
   console.log(questionId);
   let testCases = await DBMSTestCase.find(
      {questionId: questionId}
   ).lean();
   return testCases;
}

async function getPublicTestCasesByQuestion(questionId) {
   let testCases = await DBMSTestCase.find(
      {
         $and: [
            {
               questionId: mongoose.Types.ObjectId.createFromHexString(questionId)
            }, 
            {
               hidden: {
                  $ne : true
               }
            }
         ]
      }
   ).lean();
   return testCases;
}

module.exports = {
    getTestCasesByQuestion,
    getPublicTestCasesByQuestion
}