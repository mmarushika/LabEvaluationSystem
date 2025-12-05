const DBMSSubmission = require('../../models/DBMSSubmission');

async function createSubmission(data) {
   try {
      console.log("db", data);
      await DBMSSubmission.insertOne(data);
   } catch(err) {
      throw err;
   }
}

async function getSubmissionById() {
   try {
      let data = await DBMSSubmission.findById(id);
      return data;
   } catch(err) {
      throw err;
   }
}

async function getSubmissions(userId, moduleId, questionId) {
   try {
      let data = await DBMSSubmission.find(
         {
            $and : [
               { userId: userId },
               { moduleId: moduleId },
               { questionId: questionId }
            ]
         }
      )
      return data;
   } catch(err) {
      throw err;
   }
}

module.exports = {
    createSubmission,
    getSubmissionById,
    getSubmissions
}