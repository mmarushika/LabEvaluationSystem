const mongoose = require('mongoose');
const DBMSQuestion = require('../../../models/DBMSQuestion');
const DBMSTestCase = require('../../../models/DBMSTestCase');
const { getDBMSQuestion } = require('../../../services/mongodb/questionService');
require('dotenv').config();
// ----------------------
// 3. Example: Insert a PL/SQL question
// ----------------------
async function insertSampleQuestion() {
    const questionData = {
        course: new mongoose.Types.ObjectId('6862bb7f5342686d9bf6f7ce'),
        createdBy: new mongoose.Types.ObjectId('6862a02dd16c5e1f19ae9cd3'),
        title: "Increase Employee Salary",
        description: "Write a procedure INCREASE_SALARY that updates SALARY.",
        type: "PLSQL",
        subType: "PROCEDURE",
        outputTypes: ["tables"],
        marks: 10,
        schemas: [
            {
                tableName: "EMPLOYEES",
                rows: [
                    { columnName: "NAME", columnType: "VARCHAR2" },
                    { columnName: "SALARY", columnType: "NUMBER" }
                ]
            }
        ],
        solutionQuery: `
            CREATE OR REPLACE PROCEDURE INCREASE_SALARY (
                emp_name IN VARCHAR2,
                inc_amt IN NUMBER
            ) AS
            BEGIN
                UPDATE EMPLOYEES SET SALARY = SALARY + inc_amt WHERE NAME = emp_name;
            END;
        `,
        solutionCallName: "INCREASE_SALARY",
        validationQuery: null
    };

    const inserted = await DBMSQuestion.create(questionData);
    console.log('Inserted question:', inserted);
}

// ----------------------
// 4. Run everything
// ----------------------

async function insertTestCase() {
    const testcase = await DBMSTestCase.create({
    "questionId": "6932a6123568599567ae551a",
    "input": {
      "tables": [
        { "tableName": "EMPLOYEES", "rows": [] },
        { "tableName": "AUDIT_LOG", "rows": [] }
      ],
      "variables": [],
      "dbms_output": [],
      "returnValue": null
    },
    "output": {
      "tables": [
        { "tableName": "EMPLOYEES",
          "rows": [ { NAME: 'Charlie', SALARY: 40000 } ] 
        },
        {
          "tableName": "AUDIT_LOG",
          "rows": [
            { "MESSAGE": "Inserted Charlie" }
          ]
        }
      ],
      "variables": []
    },
    "hidden": false,
    "createdAt": "2025-12-05T00:00:00.000Z",
    "updatedAt": "2025-12-05T00:00:00.000Z"
  });
  console.log(testcase);
}
(async () => {

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');
        const testcase = await insertTestCase();
    } catch (err) {
        console.error('MongoDB connection error:', err);
    }

    // const questionId = await insertSampleQuestion();
    // console.log('\n--- Fetching by ID ---');
    // const questionById = await getDBMSQuestion(questionId);
    // console.log(questionById);

    // console.log('\n--- Fetching all DBMS questions ---');
    // const allQuestions = await getDBMSQuestion();
    // console.log(allQuestions);

    mongoose.disconnect();
})();