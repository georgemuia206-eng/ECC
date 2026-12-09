/**
 * Tests for scripts/lib/plan-command/ — Plan Command implementation planning library.
 */

const assert = require('assert');
const path = require('path');
const fs = require('fs');

// ---- Input module ----

function testInput() {
  const inputModule = require('../../scripts/lib/plan-command/input');

  // Schema validates complete feature requests
  const validRequest = {
    description: 'Add user authentication with JWT',
    context: 'Existing Node.js API',
    constraints: ['Use environment variables for secrets']
  };
  const parsed = inputModule.parseFeatureRequest(validRequest);
  assert.strictEqual(parsed.description, 'Add user authentication with JWT');
  assert.strictEqual(parsed.context, 'Existing Node.js API');
  assert.deepStrictEqual(parsed.constraints, ['Use environment variables for secrets']);

  // Schema rejects missing description
  assert.throws(() => inputModule.parseFeatureRequest({}), /description/);

  // Schema rejects empty description
  assert.throws(() => inputModule.parseFeatureRequest({ description: '' }), /description/);

  // Default values for optional fields
  const minimal = inputModule.parseFeatureRequest({ description: 'Build a login page' });
  assert.deepStrictEqual(minimal.constraints, []);
  assert.strictEqual(minimal.context, '');

  // Extracts requirements keywords
  const keywords = inputModule.extractKeywords('Add a React dashboard with charting');
  assert.ok(keywords.includes('react'));
  assert.ok(keywords.includes('dashboard'));
  assert.ok(keywords.includes('charting'));

  console.log('  ✓ input module');
}

// ---- Architecture module ----

function testArchitecture() {
  const archModule = require('../../scripts/lib/plan-command/architecture');

  // Detects project type from directory
  const repoRoot = path.resolve(__dirname, '..', '..');
  const detected = archModule.detectProjectType(repoRoot);
  assert.ok(Array.isArray(detected.languages));
  assert.ok(Array.isArray(detected.frameworks));
  assert.strictEqual(typeof detected.primary, 'string');

  // Maps feature keywords to affected directories
  const mappings = archModule.mapKeywordsToPaths(['auth', 'api'], repoRoot);
  assert.ok(Array.isArray(mappings));
  mappings.forEach(m => {
    assert.strictEqual(typeof m.keyword, 'string');
    assert.strictEqual(typeof m.path, 'string');
    assert.ok(Array.isArray(m.files));
  });

  // Identifies existing similar implementations
  const similar = archModule.findSimilarImplementations('authentication', repoRoot);
  assert.ok(Array.isArray(similar));
  similar.forEach(item => {
    assert.strictEqual(typeof item.path, 'string');
    assert.strictEqual(typeof item.relevance, 'string');
  });

  console.log('  ✓ architecture module');
}

// ---- Steps module ----

function testSteps() {
  const stepsModule = require('../../scripts/lib/plan-command/steps');

  // Decomposes feature into atomic steps
  const feature = {
    description: 'Add user authentication with JWT',
    context: 'Node.js API',
    constraints: ['Use environment variables']
  };
  const steps = stepsModule.decompose(feature);
  assert.ok(Array.isArray(steps));
  assert.ok(steps.length > 0);

  // Each step has required fields
  steps.forEach(step => {
    assert.strictEqual(typeof step.id, 'string');
    assert.strictEqual(typeof step.title, 'string');
    assert.strictEqual(typeof step.action, 'string');
    assert.strictEqual(typeof step.filePath, 'string');
    assert.ok(['create', 'edit', 'delete'].includes(step.action));
    assert.strictEqual(typeof step.complexity, 'string');
    assert.ok(['LOW', 'MEDIUM', 'HIGH'].includes(step.complexity));
    assert.ok(Array.isArray(step.dependencies));
  });

  // Steps are topologically sortable (no cycles)
  const ordered = stepsModule.topologicalSort(steps);
  assert.ok(Array.isArray(ordered));
  const ids = ordered.map(s => s.id);
  steps.forEach(step => {
    step.dependencies.forEach(depId => {
      const depIdx = ids.indexOf(depId);
      const stepIdx = ids.indexOf(step.id);
      assert.ok(depIdx < stepIdx, `Step ${step.id} depends on ${depId} which should come before it`);
    });
  });

  // Groups steps into phases
  const phases = stepsModule.groupIntoPhases(ordered);
  assert.ok(Array.isArray(phases));
  phases.forEach(phase => {
    assert.strictEqual(typeof phase.name, 'string');
    assert.ok(Array.isArray(phase.steps));
  });

  console.log('  ✓ steps module');
}

// ---- Risk module ----

function testRisk() {
  const riskModule = require('../../scripts/lib/plan-command/risk');

  // Analyzes risks for a feature
  const feature = {
    description: 'Add user authentication with JWT',
    context: 'Node.js API',
    constraints: ['Use environment variables']
  };
  const analysis = riskModule.analyzeRisks(feature);
  assert.ok(Array.isArray(analysis.risks));
  analysis.risks.forEach(risk => {
    assert.strictEqual(typeof risk.level, 'string');
    assert.ok(['LOW', 'MEDIUM', 'HIGH'].includes(risk.level));
    assert.strictEqual(typeof risk.description, 'string');
    assert.strictEqual(typeof risk.mitigation, 'string');
  });

  // Identifies external dependencies
  const deps = riskModule.identifyDependencies(feature);
  assert.ok(Array.isArray(deps));
  deps.forEach(dep => {
    assert.strictEqual(typeof dep.name, 'string');
    assert.strictEqual(typeof dep.purpose, 'string');
  });

  // Complexity estimate
  const estimate = riskModule.estimateComplexity(feature);
  assert.ok(['LOW', 'MEDIUM', 'HIGH'].includes(estimate.level));
  assert.strictEqual(typeof estimate.hours, 'string');

  console.log('  ✓ risk module');
}

// ---- Output module ----

function testOutput() {
  const outputModule = require('../../scripts/lib/plan-command/output');

  const planData = {
    feature: { description: 'Add user authentication with JWT' },
    phases: [
      {
        name: 'Core Logic',
        steps: [
          { id: 's1', title: 'Create auth schema', action: 'create', filePath: 'src/auth/schema.ts', complexity: 'LOW', dependencies: [] }
        ]
      }
    ],
    dependencies: [],
    risks: [],
    complexity: { level: 'MEDIUM', hours: '2-4' }
  };

  const markdown = outputModule.generatePlan(planData);
  assert.strictEqual(typeof markdown, 'string');
  assert.ok(markdown.includes('Requirements Restatement'));
  assert.ok(markdown.includes('Implementation Phases'));
  assert.ok(markdown.includes('Dependencies'));
  assert.ok(markdown.includes('Risks'));
  assert.ok(markdown.includes('Estimated Complexity'));
  assert.ok(markdown.includes('Add user authentication with JWT'));

  console.log('  ✓ output module');
}

// ---- CLI main ----

function testCLI() {
  const { execFileSync } = require('child_process');
  const SCRIPT = path.join(__dirname, '..', '..', 'scripts', 'plan-command.js');

  function run(args = []) {
    try {
      const stdout = execFileSync('node', [SCRIPT, ...args], {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
        timeout: 10000,
      });
      return { code: 0, stdout, stderr: '' };
    } catch (error) {
      return {
        code: error.status || 1,
        stdout: error.stdout || '',
        stderr: error.stderr || '',
      };
    }
  }

  // Shows help with no arguments or --help
  const helpResult = run(['--help']);
  assert.strictEqual(helpResult.code, 0);
  assert.ok(helpResult.stdout.includes('Plan Command'));
  assert.ok(helpResult.stdout.includes('feature description'));

  // Requires a feature description
  const noDescResult = run([]);
  assert.strictEqual(noDescResult.code, 1);

  // Generates a plan for a valid feature request
  const planResult = run(['Add a dark mode toggle to the settings page']);
  assert.strictEqual(planResult.code, 0);
  assert.ok(planResult.stdout.includes('Requirements Restatement'));
  assert.ok(planResult.stdout.includes('WAITING FOR CONFIRMATION'));

  console.log('  ✓ CLI module');
}

function runTests() {
  console.log('\n=== Testing plan-command ===\n');

  let passed = 0;
  let failed = 0;

  const suites = [
    { name: 'input module', fn: testInput },
    { name: 'architecture module', fn: testArchitecture },
    { name: 'steps module', fn: testSteps },
    { name: 'risk module', fn: testRisk },
    { name: 'output module', fn: testOutput },
    { name: 'CLI module', fn: testCLI },
  ];

  for (const suite of suites) {
    try {
      suite.fn();
      console.log(`  ✓ ${suite.name}`);
      passed++;
    } catch (error) {
      console.log(`  ✗ ${suite.name}`);
      console.log(`    Error: ${error.message}`);
      failed++;
    }
  }

  console.log(`\nResults: Passed: ${passed}, Failed: ${failed}`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
