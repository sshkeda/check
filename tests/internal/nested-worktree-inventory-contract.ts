import { expect } from "bun:test";

import { Task } from "@sshkeda/task";
import { Effect, Path } from "effect";

import {
  ProjectModel,
  ProjectModelLive,
} from "../../src/lib/tasks/shared/build-the-project-model.ts";
import { committedWorktreeProject } from "../shared/worktree-project.ts";

export const trackedSymbolicLinksStayListedWhateverTheyPointAt = Task.make({
  name: "the listed files of a package drop a nested git worktree's directory but keep a tracked symbolic link that points at a directory, so a grant on it is accepted, and drop one whose target is gone",
  run: Effect.gen(function* () {
    const { root } = yield* committedWorktreeProject;
    const path = yield* Path.Path;
    const project = yield* ProjectModel;
    const [inventory, other] = yield* Effect.all(
      [project.inventoryIn(root), project.inventoryIn(path.relative(process.cwd(), root))],
      { concurrency: "unbounded" },
    );
    expect(other).toBe(inventory);
    const { packageFiles, nestedPackageDirectories } = inventory;
    expect(packageFiles).toContain("src/images.bin");
    expect(packageFiles).not.toContain("src/dangling.bin");
    expect(packageFiles.some((file) => file.startsWith(".worktrees"))).toBe(false);
    expect(nestedPackageDirectories).toEqual([]);
  }).pipe(Effect.provide(ProjectModelLive), Effect.scoped),
});
