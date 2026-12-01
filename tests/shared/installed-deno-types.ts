export const DENO_TYPES_REFERENCE = '/// <reference types="deno" />\n';

export const INSTALLED_DENO_TYPE_FILES = {
  "node_modules/@types/deno/package.json":
    '{ "name": "@types/deno", "version": "2.7.0", "types": "index.d.ts" }\n',
  "node_modules/@types/deno/index.d.ts": `declare namespace Deno {
  export interface FileInfo {
    isFile: boolean;
    isDirectory: boolean;
  }
  export interface FsFile {
    readonly readable: ReadableStream<Uint8Array>;
  }
  export interface DirEntry {
    name: string;
  }
  export interface MakeTempOptions {
    dir?: string;
  }
  export interface MkdirOptions {
    recursive?: boolean;
  }
  export interface OpenOptions {
    read?: boolean;
  }
  export interface RemoveOptions {
    recursive?: boolean;
  }
  export interface SymlinkOptions {
    type?: "file" | "dir";
  }
  export interface WriteFileOptions {
    append?: boolean;
  }
  export function chmodSync(path: string | URL, mode: number): void;
  export function chownSync(path: string | URL, uid: number | null, gid: number | null): void;
  export function copyFileSync(fromPath: string | URL, toPath: string | URL): void;
  export function createSync(path: string | URL): FsFile;
  export function linkSync(oldpath: string, newpath: string): void;
  export function lstatSync(path: string | URL): FileInfo;
  export function makeTempDirSync(options?: MakeTempOptions): string;
  export function makeTempFileSync(options?: MakeTempOptions): string;
  export function mkdirSync(path: string | URL, options?: MkdirOptions): void;
  export function openSync(path: string | URL, options?: OpenOptions): FsFile;
  export function readDirSync(path: string | URL): IteratorObject<DirEntry>;
  export function readFileSync(path: string | URL): Uint8Array<ArrayBuffer>;
  export function readLinkSync(path: string | URL): string;
  export function readTextFileSync(path: string | URL): string;
  export function readTextFile(path: string | URL): Promise<string>;
  export function realPathSync(path: string | URL): string;
  export function removeSync(path: string | URL, options?: RemoveOptions): void;
  export function renameSync(oldpath: string | URL, newpath: string | URL): void;
  export function statSync(path: string | URL): FileInfo;
  export function symlinkSync(oldpath: string | URL, newpath: string | URL, options?: SymlinkOptions): void;
  export function truncateSync(name: string, len?: number): void;
  export function utimeSync(path: string | URL, atime: number | Date, mtime: number | Date): void;
  export function writeFileSync(path: string | URL, data: Uint8Array, options?: WriteFileOptions): void;
  export function writeTextFileSync(path: string | URL, data: string, options?: WriteFileOptions): void;
  export function spawnAndWaitSync(command: string | URL): unknown;
  export const stdin: {
    readSync(p: Uint8Array): number | null;
  };
}
`,
} as const;
