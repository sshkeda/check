import { Task } from "@sshkeda/task";

import { standaloneRuleOutput } from "../shared/standalone-rule-output.ts";

const REDUNDANT =
  "block declares no let, const, using, class or function, so its braces scope nothing";

export const keepsBlocksThatWouldMakeADirective = Task.make({
  name: "no-lone-blocks leaves a block that starts with a string where a directive can stand, since removing its braces would make the string a directive, and reports the same block anywhere else",
  run: standaloneRuleOutput("no-lone-blocks", [
    {
      code: 'function f() { { "use strict"; } return this; }\nmodule.exports = f;\n',
      filename: "sample.cjs",
    },
    { code: '{ "use strict"; }\nmodule.exports = this;\n', filename: "sample.cjs" },
    {
      code: 'function f() { "use asm"; { "use strict"; compute(); } return this; }\nmodule.exports = f;\n',
      filename: "sample.cjs",
    },
    {
      code: 'module.exports = () => { { "use strict"; } return compute(); };\n',
      filename: "sample.cjs",
    },
    {
      code: 'function f() { compute(); { "use strict"; } return this; }\nmodule.exports = f;\n',
      filename: "sample.cjs",
      errors: [REDUNDANT],
    },
    {
      code: 'function f(flag) { if (flag) { { "use strict"; } } return this; }\nmodule.exports = f;\n',
      filename: "sample.cjs",
      errors: [REDUNDANT],
    },
    {
      code: 'function f() { { ("use strict"); } return this; }\nmodule.exports = f;\n',
      filename: "sample.cjs",
      errors: [REDUNDANT],
    },
    {
      code: 'module.exports = class Holder { static { { "use strict"; } } };\n',
      filename: "sample.cjs",
      errors: [REDUNDANT],
    },
    {
      code: 'function f() { { compute(); "use strict"; } return this; }\nmodule.exports = f;\n',
      filename: "sample.cjs",
      errors: [REDUNDANT],
    },
  ]),
});
