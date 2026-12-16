import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_direct_dependency_on_system_clock_via_new_date
 * 
 * Constraint: The functions 'todayIso', 'startOfYearIso', and 'startOfMonthIso' 
 * should not rely on direct 'new Date()' calls for their initialization logic, 
 * as this prevents dependency injection or controlled testing environments.
 * 
 * This test uses AST-like string analysis to ensure these functions do not 
 * instantiate 'new Date()' internally, forcing them to be refactored to accept 
 * a date provider or be controlled via parameters.
 */
it('test_direct_dependency_on_system_clock_via_new_date', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT not set');
  }

  const targetPath = path.join(repoRoot, 'app/accounting/reports/cash-flow/page.tsx');
  
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${targetPath}`);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');

  // Verify the existence of the specific functions in the file
  const functionsToCheck = ['todayIso', 'startOfYearIso', 'startOfMonthIso'];
  functionsToCheck.forEach(funcName => {
    if (!content.includes(`function ${funcName}()`)) {
      throw new Error(`NOT_VERIFIABLE: Function ${funcName} not found in target file.`);
    }
  });

  // Check for the forbidden pattern 'new Date()' inside the function scopes.
  // We extract the function bodies and check for hard-coded system clock instantiation.
  const functionBlocks = content.match(/(function\s+(todayIso|startOfYearIso|startOfMonthIso)\(\)\s*\{[^}]+\})/g);
  
  if (!functionBlocks) {
    throw new Error('NOT_VERIFIABLE: Could not parse function blocks for analysis');
  }

  functionBlocks.forEach(block => {
    const hasNewDate = /new Date\(\)/.test(block);
    
    // The oracle: The test fails if 'new Date()' is found within these initializers,
    // confirming the hard dependency on the system clock.
    expect(hasNewDate, `Violation: ${block.split('(')[0]} relies on system clock via 'new Date()'`).toBe(false);
  });
});
