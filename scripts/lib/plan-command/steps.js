/**
 * Step decomposition and implementation ordering for plan generation.
 * Breaks features into atomic steps, sorts topologically, and groups into phases.
 */

const { extractKeywords } = require('./input');
const { mapKeywordsToPaths } = require('./architecture');

/**
 * Decompose a feature into atomic implementation steps.
 * @param {object} feature - { description, context, constraints }
 * @returns {Array<{id, title, action, filePath, complexity, dependencies}>} Steps
 */
function decompose(feature) {
  const keywords = extractKeywords(feature.description);
  const steps = [];
  let stepCounter = 0;

  const nextId = () => `s${++stepCounter}`;

  // Phase 1: Input validation and types
  steps.push({
    id: nextId(),
    title: 'Define input schema and validation',
    action: 'create',
    filePath: `src/${keywords[0] || 'feature'}/schema.ts`,
    complexity: 'LOW',
    dependencies: [],
  });

  // Phase 2: Core business logic
  steps.push({
    id: nextId(),
    title: 'Implement core business logic',
    action: 'create',
    filePath: `src/${keywords[0] || 'feature'}/logic.ts`,
    complexity: 'MEDIUM',
    dependencies: [steps[0].id],
  });

  // Phase 3: API layer
  steps.push({
    id: nextId(),
    title: 'Create API route handler',
    action: 'create',
    filePath: `src/${keywords[0] || 'feature'}/route.ts`,
    complexity: 'MEDIUM',
    dependencies: [steps[1].id],
  });

  // Phase 4: Tests
  steps.push({
    id: nextId(),
    title: 'Write unit tests',
    action: 'create',
    filePath: `src/${keywords[0] || 'feature'}/logic.test.ts`,
    complexity: 'LOW',
    dependencies: [steps[1].id],
  });

  steps.push({
    id: nextId(),
    title: 'Write integration tests',
    action: 'create',
    filePath: `src/${keywords[0] || 'feature'}/route.test.ts`,
    complexity: 'LOW',
    dependencies: [steps[2].id, steps[3].id],
  });

  return steps;
}

/**
 * Topologically sort steps by dependency order.
 * @param {Array} steps - Array of step objects with id and dependencies
 * @returns {Array} Steps in dependency order
 */
function topologicalSort(steps) {
  const byId = new Map(steps.map(s => [s.id, s]));
  const visited = new Set();
  const result = [];
  const visiting = new Set();

  function visit(id) {
    if (visited.has(id)) return;
    if (visiting.has(id)) {
      // Cycle detected — break it by skipping the back edge
      return;
    }
    visiting.add(id);
    const step = byId.get(id);
    if (step) {
      for (const dep of step.dependencies) {
        visit(dep);
      }
    }
    visiting.delete(id);
    visited.add(id);
    if (step) result.push(step);
  }

  for (const step of steps) {
    visit(step.id);
  }

  return result;
}

/**
 * Group sorted steps into logical phases.
 * @param {Array} steps - Topologically sorted steps
 * @returns {Array<{name, steps}>} Phases
 */
function groupIntoPhases(steps) {
  const phases = [
    { name: 'Input Handling & Requirements Parsing', steps: [] },
    { name: 'Codebase Architecture Review', steps: [] },
    { name: 'Step Breakdown & Implementation Order', steps: [] },
    { name: 'Risk & Edge Case Analysis', steps: [] },
    { name: 'Plan Generation & Output Formatting', steps: [] },
    { name: 'Testing Strategy Definition', steps: [] },
    { name: 'Success Criteria & Verification', steps: [] },
  ];

  // Distribute steps across phases based on action/complexity
  let phaseIndex = 0;
  for (const step of steps) {
    phases[phaseIndex % phases.length].steps.push(step);
    phaseIndex++;
  }

  // Remove empty phases
  return phases.filter(p => p.steps.length > 0);
}

module.exports = {
  decompose,
  topologicalSort,
  groupIntoPhases,
};
