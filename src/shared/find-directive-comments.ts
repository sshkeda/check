import { RULE_REGISTRY } from "../lib/rule-registry/index.ts";

const {
  DIRECTIVE,
  LINE_COMMENT,
  TYPESCRIPT_SUPPRESSION_IN_A_LINE_COMMENT,
  TYPESCRIPT_SUPPRESSION_ON_THE_LAST_LINE_OF_A_BLOCK_COMMENT,
  TYPESCRIPT_NO_CHECK_IN_A_LINE_COMMENT,
  SHEBANG,
  ONLY_WHITESPACE,
} = RULE_REGISTRY.comments.directives;

const isTypeScriptSuppression = (comment: { readonly type: string; readonly value: string }) =>
  comment.type === LINE_COMMENT
    ? TYPESCRIPT_SUPPRESSION_IN_A_LINE_COMMENT.test(comment.value)
    : TYPESCRIPT_SUPPRESSION_ON_THE_LAST_LINE_OF_A_BLOCK_COMMENT.test(comment.value);

const isTypeScriptNoCheck = (comment: { readonly type: string; readonly value: string }) =>
  comment.type === LINE_COMMENT && TYPESCRIPT_NO_CHECK_IN_A_LINE_COMMENT.test(comment.value);

const countOfLeadingComments = (
  text: string,
  comments: readonly { readonly start: number; readonly end: number }[],
) => {
  const codeStart = SHEBANG.exec(text)?.[0].length ?? 0;
  const firstAfterCode = comments.findIndex((comment, index) => {
    const gapStart = index === 0 ? codeStart : (comments[index - 1]?.end ?? codeStart);
    return !ONLY_WHITESPACE.test(text.slice(gapStart, comment.start));
  });
  return firstAfterCode === -1 ? comments.length : firstAfterCode;
};

export const directivesAmong = <
  Comment extends {
    readonly type: string;
    readonly value: string;
    readonly start: number;
    readonly end: number;
  },
>(
  text: string,
  allComments: readonly Comment[],
) => {
  const comments = allComments.filter((comment) => comment.type !== "Shebang");
  const leadingComments = countOfLeadingComments(text, comments);
  return comments.filter(
    (comment, index) =>
      DIRECTIVE.test(comment.value) ||
      isTypeScriptSuppression(comment) ||
      (index < leadingComments && isTypeScriptNoCheck(comment)),
  );
};
