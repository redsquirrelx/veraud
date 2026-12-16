import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for architectural boundary constraint:
 * "The Route layer is prohibited from importing @/lib/prisma or executing queries."
 *
 * This test parses the source code of `app/api/leaves/route.ts` to ensure that 
 * the Prisma client is not imported directly. Direct coupling between API routes
 * and the database layer is a violation of the defined domain-driven architecture.
 */
it('test_route_layer_imports_prohibited_prisma_client', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: process.env.TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/leaves/route.ts');
  
  let content: string;
  try {
    content = await readFile(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  // Regex to detect import of prisma from the prohibited path
  // Matches: import { ... } from "@/lib/prisma"; or import ... from "@/lib/prisma";
  const prismaImportRegex = /from\s+["']@\/lib\/prisma["']/g;
  
  const hasProhibitedImport = prismaImportRegex.test(content);

  // Assertion: The file MUST NOT contain the prohibited import.
  // If the test fails, it means the architecture violation exists.
  expect(
    hasProhibitedImport,
    `Violation: app/api/leaves/route.ts imports @/lib/prisma. 
    Routes must delegate database operations to the service layer.`
  ).toBe(false);
});
