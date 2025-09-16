module.exports = function (babel) {
  const { types: t } = babel;
  function addFmpAttribute(jsxElement) {
    const hasAttribute = jsxElement.openingElement.attributes.some(
      (attr) =>
        t.isJSXAttribute(attr) &&
        t.isJSXIdentifier(attr.name) &&
        attr.name.name === "xxx-fmp"
    );

    if (!hasAttribute) {
      jsxElement.openingElement.attributes.push(
        t.jsxAttribute(t.jsxIdentifier("xxx-fmp"), t.stringLiteral("true"))
      );
    }
  }

  return {
    name: "simple-auto-fmp",
    visitor: {
      "FunctionDeclaration|ArrowFunctionExpression"(path) {
        const body = path.get("body");
        if (body.isJSXElement()) {
          addFmpAttribute(body.node);
        } else if (body.isBlockStatement()) {
          body.traverse({
            ReturnStatement(returnPath) {
              if (t.isJSXElement(returnPath.node.argument)) {
                addFmpAttribute(returnPath.node.argument);
              }
            },
          });
        }
      },

      ClassMethod(path) {
        if (path.node.key.name === "render") {
          path.traverse({
            ReturnStatement(returnPath) {
              if (t.isJSXElement(returnPath.node.argument)) {
                addFmpAttribute(returnPath.node.argument);
              }
            },
          });
        }
      },
    },
  };
};
