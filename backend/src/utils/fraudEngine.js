/**
 * Calculates return fraud risk indicators based on package weight discrepancies.
 * 
 * Rules:
 * - Difference > 15%      => High Risk (Score: 71 - 100)
 * - Difference 8% to 15%   => Medium Risk (Score: 31 - 70)
 * - Difference < 8%       => Low Risk (Score: 0 - 30)
 * 
 * Formula:
 * weight_difference_percentage = |(original_weight - returned_weight) / original_weight| * 100
 */
const analyzeWeights = (originalWeight, returnedWeight) => {
  const orig = parseFloat(originalWeight);
  const ret = parseFloat(returnedWeight);

  if (isNaN(orig) || isNaN(ret) || orig <= 0) {
    return {
      fraudScore: 0,
      riskLevel: 'Low Risk',
      reason: 'Invalid weight values provided for analysis.'
    };
  }

  // Weight difference percentage
  const diffPercent = Math.abs((orig - ret) / orig) * 100;
  const roundedDiff = Math.round(diffPercent * 100) / 100;

  let riskLevel = 'Low Risk';
  let fraudScore = 0;
  let reason = '';

  if (diffPercent > 15) {
    riskLevel = 'High Risk';
    // Map diff percent (> 15%) to score 71-100
    // A 15% diff starts at 71; a 50%+ diff maxes at 100
    fraudScore = Math.min(100, Math.round(71 + ((diffPercent - 15) / 35) * 29));
    reason = `Critical weight mismatch of ${roundedDiff}% detected. High probability of items missing or substituted.`;
  } else if (diffPercent >= 8) {
    riskLevel = 'Medium Risk';
    // Map diff percent (8%-15%) to score 31-70
    fraudScore = Math.round(31 + ((diffPercent - 8) / (15 - 8)) * 39);
    reason = `Moderate weight mismatch of ${roundedDiff}% detected. Package weight does not align with original shipment weight.`;
  } else {
    riskLevel = 'Low Risk';
    // Map diff percent (0%-8%) to score 0-30
    fraudScore = Math.round((diffPercent / 8) * 30);
    reason = `Normal weight difference of ${roundedDiff}%. Weight is within acceptable tolerance.`;
  }

  // Adjust reason if return weight is heavier vs lighter
  if (diffPercent >= 8) {
    if (ret > orig) {
      reason += ' Returned package is heavier than original shipment.';
    } else {
      reason += ' Returned package is lighter than original shipment.';
    }
  }

  return {
    fraudScore,
    riskLevel,
    reason
  };
};

module.exports = {
  analyzeWeights
};
