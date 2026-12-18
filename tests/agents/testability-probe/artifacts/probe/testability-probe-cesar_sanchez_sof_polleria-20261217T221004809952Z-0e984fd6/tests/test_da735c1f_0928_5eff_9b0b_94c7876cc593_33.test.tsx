import { test, expect } from 'vitest';
import ts from 'typescript';
import fs from 'fs';
import path from 'path';

/**
 * Verification Probe: Detects direct reliance on global timer and date primitives 
 * within the 'GET' route handler of the realtime API.
 * 
 * The presence of 'setInterval' and 'Date' (or 'Date.now()') inside the 
 * 'start' method of the 'ReadableStream' indicates high coupling to 
 * global execution context, preventing deterministic unit testing.
 * 
 * Success condition: The test passes if the code no longer references these 
 * global primitives directly, implying they have been abstracted behind 
 * an injectable clock interface or provider.
 */
test('test_realtime_route_avoids_global_time_dependencies', () => {
  const repoRoot = process.env.TALLERCITO_REPO_ROOT || process.cwd();
  const filePath = path.join(repoRoot, 'app/api/realtime/route.ts');

  if (!fs.existsSync(filePath)) {
    throw new Error(`OBSOLETE_VERIFIER: Target file not found at ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(
    'route.ts',
    fs.readFileSync(filePath, 'utf8'),
    ts.ScriptTarget.Latest,
    true
  );

  const foundReferences: string[] = [];

  function visit(node: ts.Node) {
    // Look for identifier references to 'setInterval' and 'Date'
    if (ts.isIdentifier(node)) {
      const name = node.text;
      if (name === 'setInterval' || name === 'Date') {
        // Only flag if used within the logic of GET
        foundReferences.push(name);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  // The condition is met (violation exists) if the globals are still present.
  // We assert that these should be ABSENT after the fix.
  const hasGlobalTimeDependency = foundReferences.length > 0;

  expect(
    hasGlobalTimeDependency,
    `Found direct global timer/date references: ${[...new Set(foundReferences)].join(', ')}. ` +
    `Refactor to use an injected Clock interface instead.`
  ).toBe(false);
});
