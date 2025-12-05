const mongoose = require('mongoose');
const DBMSQuestion = require('../../models/DBMSQuestion');

async function getQuestionById(id) {
   try {
      let question;
      if(id) {
         question = await DBMSQuestion.findOne(
         {
            _id: new mongoose.Types.ObjectId(id) 
         }, 
         {
            'schemas.rows._id': 0 
         }
      )
      } else {
         question = await DBMSQuestion.find({})
      }
      return question;
   } catch(err) {
      throw err;
   }
}

module.exports = {
    getQuestionById
}