/** @type {import("eslint").Rule.RuleModule} */
const noCssZoom = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject the CSS zoom property. iOS measures container queries after zoom.",
    },
    schema: [],
    messages: {
      zoom: "CSS zoom makes iOS container queries measure the zoomed box, so a desktop mock falls into its narrow layout. Scale with DesktopScale from app/components/desktop-scale.tsx (desktopMockFit and a transform).",
    },
  },
  create(context) {
    function nameOf(node) {
      if (!node) return null;
      if (node.type === "Identifier") return node.name;
      if (node.type === "Literal" && typeof node.value === "string") return node.value;
      return null;
    }

    function report(node) {
      context.report({ node, messageId: "zoom" });
    }

    return {
      Property(node) {
        if (node.computed) return;
        if (nameOf(node.key) === "zoom") report(node);
      },
      AssignmentExpression(node) {
        const left = node.left;
        if (left.type !== "MemberExpression" || left.computed) return;
        if (nameOf(left.property) !== "zoom") return;
        const object = left.object;
        const writesStyle =
          (object.type === "MemberExpression" && nameOf(object.property) === "style") ||
          (object.type === "Identifier" && object.name === "style");
        if (writesStyle) report(node);
      },
      Literal(node) {
        if (typeof node.value === "string" && node.value.includes(".style.zoom")) {
          report(node);
        }
      },
      TemplateElement(node) {
        if (node.value.raw.includes(".style.zoom")) report(node);
      },
    };
  },
};

export default noCssZoom;
