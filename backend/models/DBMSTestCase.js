const mongoose = require("mongoose");
const { Schema } = mongoose;

const testCaseSchema = new Schema({
  questionId: {
    type: Schema.Types.ObjectId,
    ref: "DBMSQuestion",
    required: true,
  },

  input: {
    tables: {
      type: [
        {
          tableName: { type: String, required: true },
          rows: { type: Array, default: [] },
          _id: false
        }
      ],
      required: true
    },

    variables: {
      type: [
        {
          dir: { type: String, enum: ["IN", "OUT"], required: true },
          type: { type: String, required: true },
          name: { type: String, required: true },
          value: { type: Schema.Types.Mixed },
          _id: false
        }
      ],
      required: true
    },
    returnValue: {
      type: { type: String },
      _id: false
    },
  },

  output: {
    tables: {
      type: [
        {
          tableName: { type: String, required: true },
          rows: { type: Array, default: [] },
          _id: false
        }
      ],
      required: true
    },

    variables: {
      type: [
        {
          dir: { type: String, enum: ["IN", "OUT"], required: true },
          type: { type: String, required: true },
          name: { type: String, required: true },
          value: { type: Schema.Types.Mixed },
          _id: false
        }
      ],
      required: true
    },

    dbms_output: {
      type: [String],
      required: true,
      default: []
    },

    returnValue: {
      type: { type: String },
      value: { type: Schema.Types.Mixed },
      _id: false
    },
  },

  hidden: { type: Boolean, default: false }
},
  {
    timestamps: true
  }
);

module.exports = mongoose.model("DBMSTestCase", testCaseSchema);
