const { getQuestionById } = require('../services/mongodb/questionService');
const { getTestCasesByQuestion, getPublicTestCasesByQuestion} = require('../services/mongodb/testCaseService');
const { createSubmission } = require('../services/mongodb/submissionService');
const { evaluateCode } = require('../services/evaluation/evaluationService');

async function runCodeController(req, res) {
  try {
    if (!req.body || !req.body.questionId) {
      return res.status(400).json({ error: "questionId is required" });
    }
    const question = await getQuestionById(req.body.questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    console.log(req.body);
    const testCases = await getPublicTestCasesByQuestion(req.body.questionId);
    const result = await evaluateCode(req.body, question, testCases);
    console.dir(testCases, { depth : null });
    return res.status(200).json(result);
  } catch (err) {
    console.error('Error running code:', err);
    return res.status(500).json({ error: 'Failed to run code', details: err.message });
  }
}

async function submissionController() {
    try {
    const question = await getQuestionById(req.body.questionId);
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    const testCases = await getTestCasesByQuestion(req.body.questionId);
    const result = await evaluateCode(req.body, question, testCases);
    createSubmission(result);
    return res.status(200).json(result);
  } catch (err) {
    console.error('Error running code:', err);
    return res.status(500).json({ error: 'Failed to run code', details: err.message });
  }
}

module.exports = {
    runCodeController,
    submissionController
}