import { it, expect } from 'vitest';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Verification test for "Unauthorized import of @/lib/prisma in Route layer".
 * 
 * Constraint: The Route layer is prohibited from importing @/lib/prisma or 
 * executing queries.
 * 
 * This test parses the target source code and checks that it does not import 
 * the forbidden prisma client. A violation occurs if such an import is present, 
 * as the Route layer should delegate database access to a service or repository layer.
 */
it('test_unauthorized_import_of_lib_prisma_in_route_layer', async () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT;
  if (!repoRoot) {
    throw new Error('NOT_VERIFIABLE: TALLERCITO_REPO_ROOT is not set');
  }

  const targetPath = join(repoRoot, 'app/api/daily-book/route.ts');
  
  let content: string;
  try {
    content = await readFile(targetPath, 'utf-8');
  } catch (e) {
    throw new Error(`NOT_VERIFIABLE: Could not read target file at ${targetPath}`);
  }

  // The violation is identified by an explicit import statement of the prisma client
  // as documented in the finding and architectural constraints.
  const forbiddenImport = "import { prisma } from \"@/lib/prisma\";";
  
  // We assert that the file does not contain the forbidden import.
  // A compliant implementation would move the database logic to a service layer
  // and import the service instead of the prisma client directly.
  expect(
    content, 
    'The Route layer must not import @/lib/prisma. Refactor database access to a service layer.'
  ).not.toContain(forbiddenImport);
});
