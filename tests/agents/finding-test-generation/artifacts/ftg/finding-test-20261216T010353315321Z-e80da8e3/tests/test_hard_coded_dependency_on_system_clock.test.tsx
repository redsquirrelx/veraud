import { it, expect } from 'vitest';
import * as path from 'node:path';
import * as fs from 'node:fs';

/**
 * Test: test_hard_coded_dependency_on_system_clock
 * 
 * Verifies that the 'getPresetRange' function in 'app/accounting/reports/dashboard/components/dashboard-utils.ts'
 * does not rely solely on the ambient system clock by checking for the presence of a configurable 
 * date parameter in its signature.
 * 
 * The violation occurs when 'getPresetRange' uses only the 'preset' argument, as it forces the 
 * function to instantiate 'new Date()' internally.
 * 
 * Compliant implementation: The function must accept an optional date/timestamp parameter 
 * (e.g., `now?: Date`) and use that for its calculations instead of hard-coding 'new Date()'.
 */
it('test_hard_coded_dependency_on_system_clock', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/accounting/reports/dashboard/components/dashboard-utils.ts');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`Target file not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf8');

  // Regex to match the function definition signature.
  // Expecting: export function getPresetRange(preset: ..., now?: Date)
  // This looks for the function definition and confirms it is not just the single 'preset' argument.
  const functionSignatureRegex = /export function getPresetRange\(\s*preset:[^)]+\)/;
  
  // The oracle asserts that the function signature MUST NOT contain only the 'preset' parameter.
  // If it contains only the preset parameter, it's missing the test-controllability injection point.
  const signatureMatch = content.match(functionSignatureRegex);
  
  if (!signatureMatch) {
    throw new Error('Could not parse getPresetRange function signature');
  }

  const signature = signatureMatch[0];
  
  // The check passes if the signature now includes an optional date/clock parameter.
  // We verify that the parameter list is not simply `(preset: ...)`
  const hasDependencyInjection = signature.includes('now:') || signature.includes('date:');

  expect(
    hasDependencyInjection, 
    'getPresetRange must accept an optional date/clock parameter to allow deterministic testing of historical dates.'
  ).toBe(true);
});
