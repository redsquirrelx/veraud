import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Test: test_uncontrollable_ambient_clock_usage
 * 
 * This test verifies that the `app/api/realtime/route.ts` file exhibits a design flaw where 
 * timestamps are generated using the global `new Date()` constructor directly inside the 
 * `ReadableStream` logic. This prevents time-based test injection.
 * 
 * The oracle expects that if the component is designed correctly, it should accept a clock 
 * provider or an explicit timestamp, whereas the current implementation hard-codes access 
 * to the system clock. We detect the presence of the violating pattern in the source code.
 */
it('test_uncontrollable_ambient_clock_usage', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = path.join(repoRoot, 'app/api/realtime/route.ts');

  // Verify file existence to ensure we are testing the intended component
  if (!fs.existsSync(targetPath)) {
    throw new Error(`NOT_VERIFIABLE: Target file not found at ${targetPath}`);
  }

  const sourceContent = fs.readFileSync(targetPath, 'utf8');

  /**
   * The finding indicates that `new Date()` is used directly, making it impossible
   * to inject a mock. A compliant implementation would ideally abstract the clock.
   * 
   * We assert that `new Date()` exists in the `GET` function scope of the target file.
   * If the code is refactored to use an injectable clock (e.g., a service or dependency),
   * this specific direct usage of the global `Date` constructor within this logic
   * should be removed or encapsulated.
   */
  const usageCount = (sourceContent.match(/new Date\(\)/g) || []).length;

  // The assertion: The test fails if the violating pattern (direct ambient usage) is present.
  // When fixed, the developer would remove this direct usage in favor of an injected provider.
  expect(
    usageCount, 
    'The file app/api/realtime/route.ts must not use global `new Date()` to ensure testability via clock injection.'
  ).toBe(0);
});
