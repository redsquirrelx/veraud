import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_usage
 * 
 * This test verifies that the stream generation logic in `app/api/realtime/route.ts` 
 * does not rely exclusively on the global ambient `Date` object without providing 
 * an injection mechanism.
 * 
 * Rationale:
 * A compliant implementation should allow a clock provider (or an explicit timestamp)
 * to be passed into the logic. If the code directly references `new Date()` 
 * inside the ReadableStream's `start` method without a dependency-injected 
 * mechanism, it violates the testability criterion.
 */
it('test_uncontrollable_ambient_clock_usage', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/realtime/route.ts');
  
  // Ensure the file exists
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: File not found at ${targetPath}`);
  }

  const sourceContent = fs.readFileSync(targetPath, 'utf8');

  /**
   * The violation occurs when the code directly instantiates `new Date()`
   * inside the stream context without any pattern to accept a mock clock.
   * 
   * A compliant implementation would typically define a clock provider, e.g., 
   * `const now = clock.now()` or receive it as a dependency. 
   * The presence of `new Date()` suggests a direct coupling to the system clock.
   */
  const hasDirectAmbientDateUsage = /new\s+Date\(\)/.test(sourceContent);
  const hasDependencyInjectionMechanism = /clock|getTime|provider/.test(sourceContent);

  // The assertion: The test PASSES if the code provides a way to inject time 
  // (OR if it doesn't use ambient Date, which is unlikely for this specific finding).
  // The test FAILS if it strictly relies on ambient Date and lacks injection.
  const isCompliant = !hasDirectAmbientDateUsage || hasDependencyInjectionMechanism;

  expect(
    isCompliant,
    `Component app/api/realtime/route.ts uses the global 'new Date()' without a testable clock provider/injection mechanism. Found: ${hasDirectAmbientDateUsage}, Injection Mechanism: ${hasDependencyInjectionMechanism}`
  ).toBe(true);
});
