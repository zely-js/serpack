import { Compiler, CompilerOptions } from './core';

/**
 * Returns all resolved internal dependency file paths for `filename`.
 */
export async function getDependencies(
  filename: string,
  compilerOptions?: CompilerOptions
): Promise<string[]> {
  const compiler = new Compiler(filename, compilerOptions || {});
  await compiler.compile(filename);

  return Array.from(compiler.graph.nodes.keys());
}
