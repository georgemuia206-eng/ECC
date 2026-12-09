/**
 * Codebase architecture review for plan generation.
 * Detects project type, maps keywords to paths, and finds similar implementations.
 */

const fs = require('fs');
const path = require('path');
const { extractKeywords } = require('./input');

/**
 * Detect project type and frameworks for a directory.
 * @param {string} projectDir - Project root directory
 * @returns {object} { languages, frameworks, primary, projectDir }
 */
function detectProjectType(projectDir) {
  return require('../project-detect').detectProjectType(projectDir);
}

/**
 * Map feature keywords to potentially affected file paths in the project.
 * Scans common source directories for files whose names contain the keyword.
 * @param {string[]} keywords - Feature keywords
 * @param {string} projectDir - Project root directory
 * @returns {Array<{keyword: string, path: string, files: string[]}>} Mappings
 */
function mapKeywordsToPaths(keywords, projectDir) {
  const sourceDirs = ['src', 'lib', 'app', 'components', 'api', 'routes', 'services', 'utils'];
  const mappings = [];

  for (const keyword of keywords) {
    const found = [];
    for (const dir of sourceDirs) {
      const dirPath = path.join(projectDir, dir);
      if (!fs.existsSync(dirPath)) continue;
      scanDirForKeyword(dirPath, keyword, found);
    }
    if (found.length > 0) {
      mappings.push({
        keyword,
        path: found[0].replace(projectDir + path.sep, ''),
        files: found.map(f => f.replace(projectDir + path.sep, '')),
      });
    }
  }

  return mappings;
}

/**
 * Recursively scan a directory for files whose name contains the keyword.
 */
function scanDirForKeyword(dir, keyword, results) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist' && entry.name !== 'build') {
          scanDirForKeyword(fullPath, keyword, results);
        }
      } else if (entry.isFile()) {
        const nameLower = entry.name.toLowerCase();
        if (nameLower.includes(keyword.toLowerCase())) {
          results.push(fullPath);
        }
      }
    }
  } catch {
    // Ignore permission errors
  }
}

/**
 * Find existing implementations similar to a feature keyword.
 * Looks for files in common locations that match the keyword.
 * @param {string} keyword - Feature keyword (e.g., 'authentication', 'search')
 * @param {string} projectDir - Project root directory
 * @returns {Array<{path: string, relevance: string}>} Similar implementations
 */
function findSimilarImplementations(keyword, projectDir) {
  const results = [];
  const keywordLower = keyword.toLowerCase();

  const searchDirs = ['src', 'lib', 'app', 'components', 'api', 'routes', 'services', 'skills', 'agents', 'commands'];
  for (const dir of searchDirs) {
    const dirPath = path.join(projectDir, dir);
    if (!fs.existsSync(dirPath)) continue;
    findSimilarInDir(dirPath, keywordLower, results, projectDir);
  }

  return results.slice(0, 10);
}

/**
 * Recursively find files relevant to a keyword.
 */
function findSimilarInDir(dir, keyword, results, projectDir) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist' && entry.name !== 'build') {
          findSimilarInDir(fullPath, keyword, results, projectDir);
        }
      } else if (entry.isFile()) {
        const nameLower = entry.name.toLowerCase();
        if (nameLower.includes(keyword)) {
          const relPath = fullPath.replace(projectDir + path.sep, '');
          results.push({
            path: relPath,
            relevance: 'keyword match in filename',
          });
        }
      }
    }
  } catch {
    // Ignore permission errors
  }
}

module.exports = {
  detectProjectType,
  mapKeywordsToPaths,
  findSimilarImplementations,
};
