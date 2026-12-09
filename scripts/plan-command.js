#!/usr/bin/env node
'use strict';

/**
 * Plan Command — accepts a feature request and produces a detailed,
 * actionable implementation plan. Waits for explicit user confirmation
 * before any code is written.
 *
 * Usage:
 *   node scripts/plan-command.js <feature description>
 *   node scripts/plan-command.js --help
 */

const path = require('path');

const { parseFeatureRequest, extractKeywords } = require('./lib/plan-command/input');
const {
  detectProjectType,
  mapKeywordsToPaths,
  findSimilarImplementations,
} = require('./lib/plan-command/architecture');
const { decompose, topologicalSort, groupIntoPhases } = require('./lib/plan-command/steps');
const { analyzeRisks, identifyDependencies, estimateComplexity } = require('./lib/plan-command/risk');
const { generatePlan } = require('./lib/plan-command/output');

const VERSION = require('../package.json').version;

function usage() {
  return [
    'Plan Command - generate implementation plans from feature requests',
    '',
    'Usage:',
    '  node scripts/plan-command.js <feature description>',
    '  node scripts/plan-command.js --help',
    '',
    'Arguments:',
    '  <feature description>  Natural language description of the feature to plan',
    '',
    'Options:',
    '  --help, -h             Show this help text',
    '',
    'Workflow:',
    '  1. Run the command with a feature description',
    '  2. Review the generated plan (requirements, phases, risks, dependencies)',
    '  3. Respond with "yes"/"proceed" to approve, or "modify" to request changes',
    '  4. No code is written until explicit confirmation is received',
    '',
    'Example:',
    '  node scripts/plan-command.js "Add user authentication with JWT"',
    '',
  ].join('\n');
}

function buildPlan(description) {
  // Step 1: Parse and validate input
  const feature = parseFeatureRequest({ description });

  // Step 2: Extract keywords
  const keywords = extractKeywords(feature.description);

  // Step 3: Detect project architecture
  const projectDir = process.cwd();
  const architecture = detectProjectType(projectDir);
  const pathMappings = mapKeywordsToPaths(keywords, projectDir);
  const similar = findSimilarImplementations(keywords[0] || 'feature', projectDir);

  // Step 4: Decompose into steps
  const rawSteps = decompose(feature);
  const sortedSteps = topologicalSort(rawSteps);
  const phases = groupIntoPhases(sortedSteps);

  // Step 5: Analyze risks and dependencies
  const riskAnalysis = analyzeRisks(feature);
  const dependencies = identifyDependencies(feature);
  const complexity = estimateComplexity(feature);

  // Step 6: Assemble plan data
  const planData = {
    feature,
    phases,
    dependencies,
    risks: riskAnalysis.risks,
    complexity,
  };

  return generatePlan(planData);
}

function main(argv = process.argv.slice(2)) {
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write(`${usage()}\n`);
    return 0;
  }

  const description = argv.join(' ').trim();

  if (!description) {
    process.stderr.write('Error: Feature description is required.\n\n');
    process.stderr.write(`${usage()}\n`);
    return 1;
  }

  try {
    const plan = buildPlan(description);
    process.stdout.write(`${plan}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    return 1;
  }
}

if (require.main === module) {
  const code = main();
  process.exitCode = code;
}

module.exports = { main, buildPlan, usage };
