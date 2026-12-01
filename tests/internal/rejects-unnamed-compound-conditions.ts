import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const compoundConditionsNeedANamedConst = Task.make({
  name: "no-unnamed-compound-conditions reports an if or ternary condition that joins checks with && or ||, negated, nested or in an else if, and leaves named conditions, single checks, calls, loops and ternary branches alone",
  run: checkRuleOutput("compoundConditionsNeedANamedConst", [
    {
      rule: "no-unnamed-compound-conditions",
      valid: [
        "const hasFullLocation = line !== undefined && column !== undefined; if (hasFullLocation) {}",
        "if (ready) {}",
        "if (!ready) {}",
        "if (line !== undefined) {}",
        "if (isReady(first && second)) {}",
        "if (first ?? second) {}",
        "while (first && second) {}",
        "for (; first || second; ) {}",
        "do {} while (first && second);",
        "const bothReady = first && second; const label = bothReady ? 'both' : 'not both';",
        "const label = ready ? 'ready' : 'waiting';",
        "const label = !ready ? 'waiting' : 'ready';",
        "const label = isReady(first && second) ? 'ready' : 'waiting';",
        "const label = first ?? second ? 'set' : 'unset';",
        "const label = ready ? first && second : first || second;",
        "const both = first && second;",
        "if (ready ? first && second : third) {}",
      ],
      invalid: [
        withExpectedDiagnostics(
          "if (first && second) {}",
          "if condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "if (first || second) {}",
          "if condition joins checks with || without a name",
        ),
        withExpectedDiagnostics(
          "if (first && second && third) {}",
          "if condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "if (first && (second || third)) {}",
          "if condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "if (!(first || second)) {}",
          "if condition joins checks with || without a name",
        ),
        withExpectedDiagnostics(
          "if (!!(first && second)) {}",
          "if condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "if (ready) {} else if (first || second) {}",
          "if condition joins checks with || without a name",
        ),
        withExpectedDiagnostics(
          "if ((first && second) ? third : fourth) {}",
          "ternary condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "const label = first && second ? 'both' : 'not both';",
          "ternary condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "const label = first || second ? 'either' : 'neither';",
          "ternary condition joins checks with || without a name",
        ),
        withExpectedDiagnostics(
          "const label = !(first && second) ? 'not both' : 'both';",
          "ternary condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "const label = ready ? 'ready' : first && second ? 'both' : 'not both';",
          "ternary condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "const label = (first && second ? third : fourth) ? 'yes' : 'no';",
          "ternary condition joins checks with && without a name",
        ),
        withExpectedDiagnostics(
          "const run = () => (first || second ? start() : stop());",
          "ternary condition joins checks with || without a name",
        ),
        withExpectedDiagnostics(
          "if (first && second) { label = third || fourth ? 'yes' : 'no'; }",
          "if condition joins checks with && without a name",
          "ternary condition joins checks with || without a name",
        ),
      ],
    },
  ]),
});
