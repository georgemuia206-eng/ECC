/**
 * Input parsing and validation for feature requests.
 * Lightweight validation without external dependencies.
 */

/**
 * Schema for a feature request input (documented as a plain object shape).
 * @typedef {object} FeatureRequestInput
 * @property {string} description - Feature description (required, non-empty)
 * @property {string} [context] - Project context (optional, default '')
 * @property {string[]} [constraints] - Constraints (optional, default [])
 */

/**
 * Parse and validate a feature request.
 * @param {object} input - Raw feature request input
 * @returns {object} Parsed and validated feature request
 * @throws {Error} If validation fails
 */
function parseFeatureRequest(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Feature request input must be an object');
  }

  if (!input.description || typeof input.description !== 'string' || input.description.trim().length === 0) {
    throw new Error('Feature description is required and must be a non-empty string');
  }

  return {
    description: input.description.trim(),
    context: typeof input.context === 'string' ? input.context.trim() : '',
    constraints: Array.isArray(input.constraints) ? input.constraints.filter(c => typeof c === 'string') : [],
  };
}

/**
 * Extract meaningful keywords from a feature description.
 * Splits on non-alphanumeric characters, lowercases, and filters stop words.
 * @param {string} description - Feature description text
 * @returns {string[]} Array of extracted keywords
 */
function extractKeywords(description) {
  if (!description || typeof description !== 'string') return [];

  const stopWords = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when',
    'with', 'for', 'to', 'from', 'in', 'on', 'at', 'by', 'of', 'as',
    'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
    'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
    'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
    'i', 'you', 'we', 'they', 'it', 'he', 'she', 'me', 'him', 'her',
    'us', 'them', 'my', 'your', 'our', 'their', 'its', 'add', 'create',
    'build', 'make', 'implement', 'develop', 'write', 'generate'
  ]);

  const words = description
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .filter(word => !stopWords.has(word) && word.length > 2);

  return [...new Set(words)];
}

module.exports = {
  parseFeatureRequest,
  extractKeywords,
};
