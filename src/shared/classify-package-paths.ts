import { Record } from "effect";

export const FILE_KIND_DIRECTORIES = {
  source: "src",
  script: "scripts",
  test: "tests",
} as const;

const kindsByDirectory = new Map<string, keyof typeof FILE_KIND_DIRECTORIES>(
  Record.toEntries(FILE_KIND_DIRECTORIES).map(([kind, directory]) => [directory, kind] as const),
);

export const fileKindOf = (packagePath: string) => {
  const separator = packagePath.indexOf("/");
  const directory = separator === -1 ? packagePath : packagePath.slice(0, separator);
  return kindsByDirectory.get(directory) ?? "other";
};
