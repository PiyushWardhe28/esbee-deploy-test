const express = require('express');
const router = express.Router();
const remarkController = require('../controllers/remarkController');
const authMiddleware = require('../middleware/auth');
const checkFrozenActivity = require('../middleware/checkFrozenActivity');

router.use(authMiddleware);

// Marketing Input Remarks
router.post('/marketing-input', checkFrozenActivity, remarkController.saveMarketingInputRemark);
router.get('/marketing-input', remarkController.getMarketingInputRemark);
router.get('/marketing-input/all', remarkController.getAllMarketingInputRemarks);
router.delete('/marketing-input/:id', checkFrozenActivity, remarkController.deleteMarketingInputRemark);
router.put('/marketing-input/:id', checkFrozenActivity, remarkController.updateMarketingInputRemark);

// Feasibility Study Remarks
router.post('/feasibility-study', checkFrozenActivity, remarkController.saveFeasibilityStudyRemark);
router.get('/feasibility-study', remarkController.getFeasibilityStudyRemark);
router.get('/feasibility-study/all', remarkController.getAllFeasibilityStudyRemarks);
router.delete('/feasibility-study/:id', checkFrozenActivity, remarkController.deleteFeasibilityStudyRemark);
router.put('/feasibility-study/:id', checkFrozenActivity, remarkController.updateFeasibilityStudyRemark);

// Debug route to check if a remark exists
router.get('/feasibility-study/debug/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const FeasibilityStudyRemark = require('../models/FeasibilityStudyRemark');
        const remark = await FeasibilityStudyRemark.findById(id);
        res.json({ 
            exists: !!remark, 
            remark: remark,
            id: id 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;