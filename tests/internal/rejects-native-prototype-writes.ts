import { Task } from "@sshkeda/task";

import { checkRuleOutput, withExpectedDiagnostics } from "../shared/check-rule-output.ts";

export const nativePrototypesStayAsTheyAre = Task.make({
  name: "no-native-prototype-writes reports a write to a built-in prototype through assignment, delete, update, Object and Reflect calls, constant aliases, destructuring, static keys and global containers",
  run: checkRuleOutput("nativePrototypesStayAsTheyAre", [
    {
      rule: "no-native-prototype-writes",
      valid: [
        "Object.assign({}, source);",
        "Object.assign(user, source);",
        'Object.defineProperty(user, "last", descriptor);',
        'Reflect.defineProperty(target, "last", { value: 1 });',
        "Reflect.set(user, key, value);",
        "class Mine {} Mine.prototype.last = 1;",
        "class Mine {} Object.assign(Mine.prototype, source);",
        "class Mine {} const target = Mine.prototype; target.last = 1;",
        "const target = Array.prototype;",
        "const read = Array.prototype.map;",
        "Object.assign({}, Array.prototype);",
        "Object.setPrototypeOf(user, Array.prototype);",
        "Object.assign(Array.prototype);",
        'Object.defineProperty({ source: Array.prototype }, "last", descriptor);',
        'Object.defineProperty(targetOf(Array.prototype), "last", descriptor);',
        'Reflect.set(Array.prototype, "last", 1, {});',
        'Reflect.set(Array.prototype, "last", ...rest);',
        "class Array {} Array.prototype.last = 1;",
        "const run = (Object) => Object.assign(Array.prototype, source);",
        'const Reflect = { set: () => true }; Reflect.set(Array.prototype, "last", 1);',
        "let target = Array.prototype; target = user; target.last = 1;",
        "const { prototype: target = user } = Array; target.last = 1;",
        "Array[key].last = 1;",
        "Array.prototype.map.tag = 1;",
        "Array.last = 1;",
        'Object.defineProperty(Error, "prepareStackTrace", descriptor);',
        "Array.prototype.push(1);",
        "const first = Array.prototype.at;",
      ],
      invalid: [
        withExpectedDiagnostics("Array.prototype.last = 1;", "the Array prototype is changed"),
        withExpectedDiagnostics(
          'Array["prototype"]["last"] = 1;',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Array.prototype[Symbol.iterator] = replacement;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics("Array.prototype.last += 1;", "the Array prototype is changed"),
        withExpectedDiagnostics("Array.prototype.count++;", "the Array prototype is changed"),
        withExpectedDiagnostics("delete Array.prototype.last;", "the Array prototype is changed"),
        withExpectedDiagnostics(
          "[Array.prototype.last] = source;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics("Array.prototype = value;", "the Array prototype is changed"),
        withExpectedDiagnostics(
          "(Array.prototype as never).last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Object.assign(Array.prototype, { last() {} });",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'Object.defineProperty(Array.prototype, "last", { value: 1 });',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Object.defineProperties(Array.prototype, descriptors);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Object.setPrototypeOf(Array.prototype, other);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'Reflect.defineProperty(Array.prototype, "last", { value: 1 });',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'Reflect.set(Array.prototype, "last", 1);',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'Reflect.set({}, "last", 1, Array.prototype);',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'Reflect.deleteProperty(Array.prototype, "at");',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Reflect.setPrototypeOf(Array.prototype, other);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Object?.assign(Array.prototype, source);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const target = Array.prototype; target.last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const target = Array.prototype; const next = target; next.last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const List = Array; List.prototype.last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const { prototype: target } = Array; target.last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const assign = Object.assign; assign(Array.prototype, source);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const { assign: copy } = Object; copy(Array.prototype, source);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "const { defineProperty: define } = Reflect; define(Array.prototype, key, descriptor);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'const key = "prototype"; Array[key].last = 1;',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "globalThis.Array.prototype.last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "window.Array.prototype.last = 1;",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "globalThis.Object.assign(Array.prototype, source);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          'Object.defineProperty(Array.prototype, "last", ...descriptors);',
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics(
          "Object.assign(Array.prototype, ...sources);",
          "the Array prototype is changed",
        ),
        withExpectedDiagnostics("delete Array.prototype?.last;", "the Array prototype is changed"),
        withExpectedDiagnostics("Object.prototype.last = 1;", "the Object prototype is changed"),
        withExpectedDiagnostics(
          "Array.prototype.__proto__.last = 1;",
          "the Object prototype is changed",
        ),
        withExpectedDiagnostics("Promise.prototype.last = 1;", "the Promise prototype is changed"),
        withExpectedDiagnostics(
          "DisposableStack.prototype.trace = 1;",
          "the DisposableStack prototype is changed",
        ),
        withExpectedDiagnostics(
          "AsyncDisposableStack.prototype.trace = 1;",
          "the AsyncDisposableStack prototype is changed",
        ),
        withExpectedDiagnostics(
          "TypeError.prototype.__proto__.code = 1;",
          "the Error prototype is changed",
        ),
        withExpectedDiagnostics(
          "Object.assign(String.prototype, { shout() {} });",
          "the String prototype is changed",
        ),
        withExpectedDiagnostics(
          "const target = Array.prototype; target.first = 1; target.last = 1;",
          "the Array prototype is changed",
          "the Array prototype is changed",
        ),
      ],
    },
  ]),
});
