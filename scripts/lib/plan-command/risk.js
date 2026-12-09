/**
 * Risk and edge case analysis for plan generation.
 * Identifies risks, external dependencies, and complexity estimates.
 */

/**
 * Analyze risks for a feature.
 * @param {object} feature - { description, context, constraints }
 * @returns {object} { risks: Array<{level, description, mitigation}> }
 */
function analyzeRisks(feature) {
  const risks = [];
  const desc = (feature.description || '').toLowerCase();

  // Ambiguous requirements risk
  if (!feature.description || feature.description.length < 10) {
    risks.push({
      level: 'HIGH',
      description: 'Feature description is too brief or ambiguous; plan may be incorrect or incomplete.',
      mitigation: 'Validate input completeness and request clarification before proceeding.',
    });
  }

  // Security-related risk
  if (desc.includes('auth') || desc.includes('login') || desc.includes('password') || desc.includes('token')) {
    risks.push({
      level: 'HIGH',
      description: 'Authentication-related feature introduces security risks (credentials, tokens, session management).',
      mitigation: 'Follow security-review skill: no hardcoded secrets, use environment variables, validate all inputs, rate limiting.',
    });
  }

  // API-related risk
  if (desc.includes('api') || desc.includes('endpoint') || desc.includes('route')) {
    risks.push({
      level: 'MEDIUM',
      description: 'New API endpoint requires input validation, error handling, and proper status codes.',
      mitigation: 'Use Zod schemas for validation, return standardized error responses, follow api-design skill conventions.',
    });
  }

  // Database-related risk
  if (desc.includes('database') || desc.includes('db') || desc.includes('sql') || desc.includes('supabase')) {
    risks.push({
      level: 'MEDIUM',
      description: 'Database interactions risk SQL injection and N+1 query problems.',
      mitigation: 'Use parameterized queries, select only needed columns, batch-fetch related data.',
    });
  }

  // Missing codebase context risk (always a potential concern)
  risks.push({
    level: 'MEDIUM',
    description: 'Missing codebase context may cause incorrect file paths or missed existing patterns.',
    mitigation: 'Thoroughly scan project structure; flag uncertainty in the plan output.',
  });

  // Step granularity risk
  risks.push({
    level: 'LOW',
    description: 'Step granularity may be too fine (over-engineered) or too coarse (not actionable).',
    mitigation: 'Target one logical change per step; review with user during confirmation.',
  });

  return { risks };
}

/**
 * Identify external dependencies for a feature.
 * @param {object} feature - { description, context, constraints }
 * @returns {Array<{name, purpose}>} Dependencies
 */
function identifyDependencies(feature) {
  const deps = [];
  const desc = (feature.description || '').toLowerCase();

  if (desc.includes('auth') || desc.includes('jwt') || desc.includes('token')) {
    deps.push({ name: 'jsonwebtoken', purpose: 'JWT token signing and verification' });
    deps.push({ name: 'bcryptjs', purpose: 'Password hashing' });
  }

  if (desc.includes('email') || desc.includes('smtp')) {
    deps.push({ name: 'nodemailer', purpose: 'Sending email notifications' });
  }

  if (desc.includes('payment') || desc.includes('stripe')) {
    deps.push({ name: 'stripe', purpose: 'Payment processing' });
  }

  if (desc.includes('redis') || desc.includes('cache')) {
    deps.push({ name: 'ioredis', purpose: 'Redis caching layer' });
  }

  if (desc.includes('database') || desc.includes('postgres') || desc.includes('supabase')) {
    deps.push({ name: '@supabase/supabase-js', purpose: 'Supabase client for database access' });
  }

  if (desc.includes('zod') || desc.includes('validation')) {
    deps.push({ name: 'zod', purpose: 'Input validation schemas' });
  }

  // Always include the runtime
  deps.push({ name: 'Node.js', purpose: 'JavaScript runtime environment' });

  return deps;
}

/**
 * Estimate complexity for a feature.
 * @param {object} feature - { description, context, constraints }
 * @returns {object} { level: 'LOW'|'MEDIUM'|'HIGH', hours: string }
 */
function estimateComplexity(feature) {
  const desc = (feature.description || '').toLowerCase();
  let score = 0;

  // Length factor
  if (desc.length > 100) score += 1;
  if (desc.length > 200) score += 1;

  // Complexity keywords
  const highComplexityKeywords = ['auth', 'payment', 'real-time', 'websocket', 'streaming', 'ml', 'machine learning', 'ai', 'blockchain'];
  const mediumComplexityKeywords = ['api', 'database', 'cache', 'search', 'file upload', 'email', 'schedule', 'cron'];

  for (const kw of highComplexityKeywords) {
    if (desc.includes(kw)) score += 2;
  }
  for (const kw of mediumComplexityKeywords) {
    if (desc.includes(kw)) score += 1;
  }

  if (score >= 4) {
    return { level: 'HIGH', hours: '8-16' };
  } else if (score >= 2) {
    return { level: 'MEDIUM', hours: '2-4' };
  } else {
    return { level: 'LOW', hours: '0.5-1' };
  }
}

module.exports = {
  analyzeRisks,
  identifyDependencies,
  estimateComplexity,
};
