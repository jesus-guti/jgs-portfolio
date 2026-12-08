/** @type {import("eslint").Rule.RuleModule} */
const noLintSuppressions = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      suppressed:
        "Do not suppress a lint or type error. Use next/image. Pre-sized Rely photos stay in app/components/mocks/rely-v2/camera-photo.tsx, where @next/next/no-img-element is turned off in eslint.config.mjs.",
    },
  },
  create(context) {
    const banned = [
      "eslint-disable",
      "@ts-ignore",
      "@ts-expect-error",
      "@ts-nocheck",
      "biome-ignore",
    ];

    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (banned.some((token) => comment.value.includes(token))) {
            context.report({ loc: comment.loc, messageId: "suppressed" });
          }
        }
      },
    };
  },
};

export default noLintSuppressions;
