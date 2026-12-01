const REFERENCED_PROJECT = {
  extends: "../tsconfig.json",
  compilerOptions: {
    composite: true,
    noEmit: false,
    emitDeclarationOnly: true,
    outDir: "../.referenced-declarations",
  },
  include: ["*.ts"],
} as const;

export const referencedCoverageFiles = {
  "main.ts": 'import { HELPER } from "./outside/helper.ts";\nexport const MAIN = HELPER;\n',
  "outside/helper.ts": "export const HELPER = 1;\n",
  "ignored.ts": 'export const spawned = () => Bun.spawn(["git"]);\n',
  "ignored-globals.d.ts": "declare global {\n  var spawned: number;\n}\nexport {};\n",
  "referenced/tsconfig.json": REFERENCED_PROJECT,
  "referenced/referenced.ts":
    'export const spawned = () => Bun.spawn(["git"]);\nexport const COUNT: number = "one";\n',
  ".gitignore": "node_modules\nignored.ts\nignored-globals.d.ts\n.referenced-declarations\n",
} as const;
