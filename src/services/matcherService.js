const Person = require("../models/Person");
const { hammingDistance } = require("./hashService");

/**
 * Find best matching person using image hash
 * @param {string} scanHash - hash of scanned image
 * @param {number} threshold - max allowed hamming distance
 * @returns {Object|null}
 */
const findBestMatch = async (scanHash, threshold = 10) => {
  const persons = await Person.find();

  let bestMatch = null;
  let lowestDistance = Infinity;

  for (const person of persons) {
    const distance = hammingDistance(scanHash, person.imageHash);

    if (distance < lowestDistance) {
      lowestDistance = distance;
      bestMatch = person;
    }
  }

  // No confident match
  if (!bestMatch || lowestDistance > threshold) {
    return null;
  }

  return {
    person: bestMatch,
    distance: lowestDistance,
    confidence: calculateConfidence(lowestDistance, threshold),
  };
};

/**
 * Convert distance to confidence percentage
 * @param {number} distance
 * @param {number} threshold
 * @returns {number}
 */
const calculateConfidence = (distance, threshold) => {
  const confidence = ((threshold - distance) / threshold) * 100;
  return Math.max(0, Math.min(100, Math.round(confidence)));
};

module.exports = {
  findBestMatch,
};
