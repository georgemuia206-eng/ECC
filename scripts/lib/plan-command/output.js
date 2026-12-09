/**
 * Plan output formatting — generates the markdown plan document.
 */

/**
 * Generate a markdown implementation plan from plan data.
 * @param {object} planData - { feature, phases, dependencies, risks, complexity }
 * @returns {string} Markdown-formatted plan
 */
function generatePlan(planData) {
  const { feature, phases, dependencies, risks, complexity } = planData;

  let md = '';

  // Requirements Restatement
  md += '## Requirements Restatement\n\n';
  md += `Build a plan for: "${feature.description}".\n`;
  if (feature.context) md += `- Context: ${feature.context}\n`;
  if (feature.constraints && feature.constraints.length > 0) {
    md += `- Constraints: ${feature.constraints.join(', ')}\n`;
  }
  md += '\n';

  // Implementation Phases
  md += '## Implementation Phases\n\n';
  let phaseNum = 1;
  for (const phase of phases) {
    md += `### Phase ${phaseNum}: ${phase.name}\n\n`;
    for (const step of phase.steps) {
      md += `- Step ${step.id}: ${step.title}\n`;
      md += `  - Action: ${step.action} \`${step.filePath}\`\n`;
      md += `  - Complexity: ${step.complexity}\n`;
      if (step.dependencies && step.dependencies.length > 0) {
        md += `  - Depends on: ${step.dependencies.join(', ')}\n`;
      }
      md += '\n';
    }
    phaseNum++;
  }

  // Dependencies
  md += '## Dependencies\n\n';
  if (dependencies && dependencies.length > 0) {
    md += '| Dependency | Purpose |\n';
    md += '|------------|---------|\n';
    for (const dep of dependencies) {
      md += `| ${dep.name} | ${dep.purpose} |\n`;
    }
  } else {
    md += 'None identified.\n';
  }
  md += '\n';

  // Risks
  md += '## Risks\n\n';
  if (risks && risks.length > 0) {
    for (const risk of risks) {
      md += `- **${risk.level}**: ${risk.description}\n`;
      md += `  - Mitigation: ${risk.mitigation}\n\n`;
    }
  } else {
    md += 'No significant risks identified.\n';
  }

  // Estimated Complexity
  md += '## Estimated Complexity\n\n';
  md += `**${complexity.level}** — ${complexity.hours}\n\n`;

  // Confirmation
  md += '**WAITING FOR CONFIRMATION**: Proceed with this plan? (yes/no/modify)\n\n';
  md += '---*\n';
  md += '_CRITICAL: Do NOT write any code until the user explicitly confirms with "yes", "proceed", or similar affirmative response._\n';

  return md;
}

module.exports = {
  generatePlan,
};
