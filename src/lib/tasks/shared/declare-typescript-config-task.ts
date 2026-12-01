import { Task } from "@sshkeda/task";
import { ReportedErrors } from "@sshkeda/task/errors";
import type { PrintableError } from "@sshkeda/task/errors";
import { Array as Arrays, Effect, Path } from "effect";

import { RULE_REGISTRY } from "../../rule-registry/index.ts";
import { ProjectModelForWorker } from "./build-the-project-model.ts";
import { inEachPackage } from "./check-each-nested-package.ts";
import { findTypeScriptConfigViolations } from "./find-unmet-typescript-config-requirements.ts";
import { TYPESCRIPT_PROJECT_FILE } from "./load-typescript-project.ts";
import { quietViolations } from "./print-failures-and-keep-detail-in-the-trace.ts";

const TYPESCRIPT_CONFIG = RULE_REGISTRY.typescriptConfig.check;

const locatedFromThePackage = (
  path: Path.Path,
  packageDirectory: string,
  printable: PrintableError,
): PrintableError => {
  const { location } = printable;
  const isRelativeLocation = location !== undefined && !path.isAbsolute(location);
  if (!isRelativeLocation) {
    return printable;
  }
  const locationFromThePackage = path.relative(packageDirectory, location);
  const isOutsideThePackage = locationFromThePackage.startsWith(`..${path.sep}`);
  return isOutsideThePackage
    ? { tag: printable.tag, location: locationFromThePackage, message: printable.message }
    : printable;
};

export const typeScriptConfig = Task.make({
  name: TYPESCRIPT_CONFIG,
  worker: "parent",
  run: inEachPackage(TYPESCRIPT_CONFIG, (packageDirectory) =>
    Path.Path.use((path) =>
      findTypeScriptConfigViolations(path.join(packageDirectory, TYPESCRIPT_PROJECT_FILE)).pipe(
        quietViolations(TYPESCRIPT_CONFIG),
        Effect.mapError(
          ({ reportedErrors }) =>
            new ReportedErrors({
              reportedErrors: Arrays.map(reportedErrors, (printable) =>
                locatedFromThePackage(path, packageDirectory, printable),
              ),
            }),
        ),
      ),
    ),
  ).pipe(Effect.provide(ProjectModelForWorker)),
});
