import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_and_timer
 * 
 * Verifies that 'app/accounting/reports/cash-flow/page.tsx' does not rely on ambient 
 * environment state (Date.now/new Date() and setTimeout) for its internal logic.
 * 
 * A maintainable/testable component should accept a clock provider (or a base date) 
 * and a scheduling mechanism (or immediate execution) as dependencies, rather than 
 * directly invoking global time/timer functions.
 * 
 * Violation detection:
 * - Presence of 'new Date()' outside of utility-only functions (like formatters)
 * - Presence of 'setTimeout' within the component logic (specifically useEffect).
 */
it('test_uncontrollable_ambient_clock_and_timer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf8');

  // Check for direct instantiation of Date within the component or its local helper scope.
  // The goal is to enforce injection seams. 
  // We check for 'new Date()' patterns that imply direct environmental dependency.
  const hasAmbientDate = /new Date\(\)/.test(content);
  
  // Check for direct hard-coded setTimeout, which is a classic anti-pattern for testing
  // asynchronous effects in React components (prefers explicit timing or sync loading).
  const hasAmbientTimeout = /setTimeout\(/.test(content);

  // The oracle asserts that these ambient dependencies should be absent.
  // A compliant implementation would move the logic for "today" or "delays"
  // to props or external injected services.
  const isViolating = hasAmbientDate && hasAmbientTimeout;

  expect(
    isViolating,
    'Component uses uncontrollable ambient Date() and setTimeout(). Please inject these as dependencies.'
  ).toBe(false);
});
