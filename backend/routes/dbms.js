const express = require('express');
const { runCodeController, submissionController } = require('../controllers/dbmsControllers');
const { protect, authorize } = require('../middleware/auth');
const router = express.Router();

router.post('/submissions/run-code', /*protect, authorize('student', 'faculty'),*/ runCodeController);
router.post('/submissions/', /*protect, authorize('student', 'faculty'),*/ submissionController);

module.exports = router;