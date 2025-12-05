const mongoose = require("mongoose");
const { Schema } = mongoose;
const Question = require('./Question');

const typeToSubTypes = {
    DDL: ['CREATE', 'ALTER', 'DROP', 'TRUNCATE', 'RENAME'],
    DML: ['INSERT', 'UPDATE', 'DELETE', 'SELECT'],
    PLSQL: ['PROCEDURE', 'FUNCTION', 'TRIGGER', 'BLOCK'],
    CONSTRAINT: ['NOT_NULL', 'UNIQUE', 'PRIMARY', 'FOREIGN', 'CHECK'],
};

const dbmsQuestionSchema = new Schema({
    type: {
        type: String,
        enum: ['DDL', 'DML', 'PLSQL', 'CONSTRAINT'],
        required: true
    },
    subType: {
        type: String,
        required: true,
        validate: {
            validator: function (value) {
                const allowed = typeToSubTypes[this.type];
                return allowed && allowed.includes(value);
            },
            message: props => `${props.value} is not a valid type for target ${props.instance.type}`
        }
    },
    target: {
        type: String,
        enum: ['TABLE', 'VIEW'],
        // required: function () {
        //     const allowed = ['DDL', 'DML'];
        //     return allowed.includes(this.type);
        // },
        required: false,
        // validate: {
        //     validator: function (value) {
        //         if (value == 'TABLE') {
        //             return true;
        //         } else {
        //             return (viewTargetAllowed.includes(this.type));
        //         }
        //     },
        //     message: props => `${props.value} is not a valid subtype for type ${props.instance.type}`
        // }
    },
    outputTypes: {
        type: [{
            type: String,
            enum: ['dbms_output', 'returnValue', 'tables', 'variables'],
            required: true
        }],
        default: []
    },
    marks: { type: Number, required: true },
    schemas: {
        type: [
            {
                tableName: { type: String, required: true },
                rows: {
                    type: [{
                        columnName: { type: String, required: true },
                        columnType: { type: String, required: true },
                        _id: false
                    }],
                    default: []
                },
                _id: false
            }
        ],
        required: true
    },
    solutionQuery: {
        type: String,
        required: function () {
            return ['TRIGGER', 'CHECK'].includes(this.subType);
        }
    },
    solutionCallName: {
        type: String,
        required: function () {
            return (this.subType == 'FUNCTION' || this.subType == 'PROCEDURE');
        }
    },
    validationQuery: { type: String }
}, {
    timestamps: true
}
);

module.exports = Question.discriminator("DBMS", dbmsQuestionSchema);