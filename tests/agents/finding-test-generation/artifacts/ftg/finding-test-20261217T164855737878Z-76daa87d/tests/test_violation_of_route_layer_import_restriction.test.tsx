import { it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * Verification Test: test_violation_of_route_layer_import_restriction
 * 
 * This test enforces the architectural constraint defined in:
 * specs/044-migracion-arquitectura-dominio-andamiaje-convencion/spec.md
 * 
 * Constraint: "The Route layer is prohibited from importing @/lib/prisma or executing queries."
 * 
 * Strategy:
 * 1. Define the scope as 'app/api' (all files under this directory).
 * 2. Scan every file in the scope for the presence of an import statement
 *    pointing to '@/lib/prisma'.
 * 3. The test fails if any file in the Route layer violates this import restriction.
 */

it('test_violation_of_route_layer_import_restriction', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const apiPath = path.join(repoRoot, 'app/api');
  
  // Ensure we are analyzing the correct layer
  expect(fs.existsSync(apiPath), 'API directory must exist').toBe(true);

  const forbiddenImport = '@/lib/prisma';

  function findViolations(dir: string): string[] {
    let violations: string[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        violations = violations.concat(findViolations(fullPath));
      } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        // Simple regex to check for the forbidden import pattern
        // Matches: import ... from "@/lib/prisma" or import { ... } from "@/lib/prisma"
        const regex = /import\s+.*?\s+from\s+['"]@\/lib\/prisma['"]/g;
        if (regex.test(content)) {
          violations.push(fullPath);
        }
      }
    }
    return violations;
  }

  const violatingFiles = findViolations(apiPath);

  // Assertion: The number of violating files must be 0.
  // If this fails, it indicates a violation of the architectural boundary.
  expect(
    violatingFiles, 
    `Found violations of route layer import restriction in: ${violatingFiles.join(', ')}`
  ).toHaveLength(0);
});
