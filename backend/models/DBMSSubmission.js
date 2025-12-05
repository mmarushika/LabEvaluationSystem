const mongoose = require("mongoose");
const { Schema } = mongoose;

const dbmsSubmissionSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    moduleId: { type: String },/*{ type: Schema.Types.ObjectId, ref: 'Module' }*/
    questionId: { type: Schema.Types.ObjectId, ref: 'Question' },
    testCases: [
        {
            testCaseId: { type: Schema.Types.ObjectId, ref: 'TestCase' },
            passed: { type: Boolean, required: true },
            errorMsg: { type: String },
            output: {
                tables: [
                    {
                        tableName: { type: String },
                        rows: [{ type: Schema.Types.Mixed }],
                        _id: false,
                    },
                ],
                variables: [
                    {
                        dir: { type: String },
                        type: { type: String },
                        name: { type: String },
                        value: { type: Schema.Types.Mixed },
                        _id: false
                    }
                ],
                dbms_output: [{ type: String }],
                returnValue: {
                    type: { type: String },
                    value: { type: Schema.Types.Mixed },
                    _id: false
                },
                _id: false
            },
            submissionStatus: {
                type: String,
                enum: ['Accepted', 'Wrong Answer', 'Error'],
                required: true
            }
        }
    ],
    code: { type: String, required: true },
    passedCount : { type : Number }
},
{
    timestamps: true
});

dbmsSubmissionSchema.pre('save', function(next) {
    // Count how many test cases passed
    this.passedCount = this.testCases.filter(tc => tc.passed).length;
    next();
});

module.exports = mongoose.model("DBMSSubmission", dbmsSubmissionSchema);
