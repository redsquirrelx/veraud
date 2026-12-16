import { it, expect } from 'vitest';
import * as path from 'node:path';
import * as fs from 'node:fs';

/**
 * Verification test for: Hard-coded dependency on system clock.
 * 
 * The function `getPresetRange` in `app/accounting/reports/dashboard/components/dashboard-utils.ts`
 * internally instantiates `new Date()`, which creates a hard dependency on the system clock.
 * This violates the test-controllability principle because it prevents deterministic testing
 * with historical or future dates. 
 * 
 * A compliant implementation should accept an optional 'now' parameter (a Date object or timestamp)
 * that defaults to 'new Date()' only when not provided.
 */
it('test_hard_coded_dependency_on_system_clock', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(
    repoRoot,
    'app/accounting/reports/dashboard/components/dashboard-utils.ts'
  );

  // Assert file existence to ensure we are auditing the correct path
  expect(fs.existsSync(targetPath), `File not found at ${targetPath}`).toBe(true);

  const content = fs.readFileSync(targetPath, 'utf-8');

  // We analyze the signature of getPresetRange to ensure it accepts a date parameter
  // Current violating signature: getPresetRange(preset: ...)
  // Compliant signature should look like: getPresetRange(preset: ..., now?: Date)
  
  const functionMatch = content.match(/export function getPresetRange\(([^)]*)\)/);
  
  if (!functionMatch) {
    throw new Error('Could not find getPresetRange function declaration');
  }

  const parameters = functionMatch[1];

  /**
   * Oracle: 
   * The function is considered "Hard-coded" if it does not accept a date parameter 
   * (e.g., 'now?: Date' or 'date?: Date') in its arguments.
   * 
   * A compliant refactor must expose a parameter to allow injection of a specific date.
   */
  const allowsDateInjection = /now\??\s*:\s*(Date|number)/.test(parameters);

  expect(
    allowsDateInjection,
    `Violation: getPresetRange does not accept an optional date/timestamp parameter. 
     Detected signature: getPresetRange(${parameters}). 
     Please refactor to allow date injection for testability.`
  ).toBe(true);
});
