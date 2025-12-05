const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  // questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  questions: [
    {
      questionId : {type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
      partialMarksAllowed : { type : Boolean, required : true},
      marks: { type: Number, required: true }
    }  
  ],
  // date: { type: Date, required: true },      // Date of the test
  // time: { type: String, required: true },    // Time of the test (e.g., "10:00 AM - 12:00 PM")
  startTime : { type: Date, required: true },
  endTime : { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  metadata: { type: Object, default: {} },
  envSettings: {
    allowTabSwitch: { type: Boolean, default: false },
    allowExternalCopyPaste: { type: Boolean, default: false },
    allowInternalCopyPaste: { type: Boolean, default: true },
    enforceFullscreen: { type: Boolean, default: false }
  }
},
  {
    timestamps: true
  }
);
module.exports = mongoose.model('Test', moduleSchema);
