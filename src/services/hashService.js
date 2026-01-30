const { imageHash } = require("image-hash");

/**
 * Generate perceptual hash (pHash) for an image
 * @param {string} imagePath
 * @returns {Promise<string>}
 */
const generateImageHash = (imagePath) => {
  return new Promise((resolve, reject) => {
    imageHash(imagePath, 16, true, (error, data) => {
      if (error) {
        reject(error);
      } else {
        resolve(data); // hex string
      }
    });
  });
};

/**
 * Calculate Hamming Distance between two hashes
 * @param {string} hash1
 * @param {string} hash2
 * @returns {number}
 */
const hammingDistance = (hash1, hash2) => {
  if (!hash1 || !hash2 || hash1.length !== hash2.length) {
    return Infinity;
  }

  let distance = 0;

  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++;
    }
  }

  return distance;
};

module.exports = {
  generateImageHash,
  hammingDistance,
};
