const express = require('express');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// POST /api/calculator/estimate
router.post(
  '/estimate',
  [
    body('acres').isFloat({ gt: 0 }).withMessage('Acres must be greater than 0'),
    body('postBurningCostPerAcre').isFloat({ min: 0 }).withMessage('Post-burning cost must be 0 or more'),
    body('decomposerCostPerAcre').isFloat({ min: 0 }).withMessage('Decomposer cost must be 0 or more')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const acres = Number(req.body.acres);
    const postBurningCostPerAcre = Number(req.body.postBurningCostPerAcre);
    const decomposerCostPerAcre = Number(req.body.decomposerCostPerAcre);

    const totalTreatmentCost = acres * postBurningCostPerAcre;
    const totalDecomposerCost = acres * decomposerCostPerAcre;
    const estimatedSavings = totalTreatmentCost - totalDecomposerCost;
    const savingsPercentage =
      totalTreatmentCost > 0 ? Number(((estimatedSavings / totalTreatmentCost) * 100).toFixed(2)) : 0;

    res.json({
      success: true,
      estimate: {
        acres,
        postBurningCostPerAcre,
        decomposerCostPerAcre,
        totalTreatmentCost,
        totalDecomposerCost,
        estimatedSavings,
        savingsPercentage,
        note: 'Project estimate based on provided parameters, not guaranteed savings.'
      }
    });
  }
);

module.exports = router;
