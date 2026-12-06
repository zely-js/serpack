export default <import('serpack').Options>{
  compilerOptions: {
    sourcemap: true,
    modifier: {
      caller(node) {
        // Wrap `formatGreeting(...)` calls at the original TypeScript AST stage
        if (
          node.callee.type === 'Identifier' &&
          node.callee.name === 'formatGreeting'
        ) {
          return {
            type: 'CallExpression',
            callee: {
              type: 'MemberExpression',
              object: node,
              property: { type: 'Identifier', name: 'toUpperCase' },
              computed: false,
            },
            arguments: [],
          } as unknown as typeof node;
        }
        return node;
      },
    },
    plugins: [
      {
        name: 'ts-ast-inspector',
        onCompile(context) {
          // Verify `onCompile` receives original TypeScript syntax (interfaces & types)
          if (context.source?.includes('interface GreetingOptions')) {
            context.s.prepend('/* verified-original-ts */\n');
          }
        },
      },
    ],
  },
};
