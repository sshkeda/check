import { Layer } from "effect";

import { ModuleResolversLive } from "./create-the-module-resolver.ts";
import { TypeScriptProjectsLive } from "./query-the-typescript-project.ts";
import { ProjectConfigsLive } from "./read-project-configs.ts";
import { ModuleResolutionsLive } from "./resolve-module-requests.ts";

export const ProjectQueryCachesLive = Layer.merge(
  ModuleResolutionsLive,
  TypeScriptProjectsLive,
).pipe(Layer.provideMerge(ProjectConfigsLive.pipe(Layer.provideMerge(ModuleResolversLive))));
