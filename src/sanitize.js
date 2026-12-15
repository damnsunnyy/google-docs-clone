const ALLOWED_TAGS = new Set([
  "P", "BR", "STRONG", "B", "EM", "I", "U", "H1", "H2", "H3",
  "UL", "OL", "LI", "BLOCKQUOTE", "A", "HR"
]);

export function sanitizeHtml(input) {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(String(input ?? ""), "text/html");

  for (const node of [...parsed.body.querySelectorAll("*")]) {
    if (!ALLOWED_TAGS.has(node.tagName)) {
      node.replaceWith(...node.childNodes);
      continue;
    }

    for (const attribute of [...node.attributes]) {
      if (node.tagName === "A" && attribute.name === "href") {
        try {
          const url = new URL(attribute.value, window.location.origin);
          if (!["http:", "https:", "mailto:"].includes(url.protocol)) {
            node.removeAttribute("href");
          } else {
            node.setAttribute("href", url.href);
            node.setAttribute("rel", "noopener noreferrer");
          }
        } catch {
          node.removeAttribute("href");
        }
      } else {
        node.removeAttribute(attribute.name);
      }
    }
  }

  return parsed.body.innerHTML || "<p></p>";
}

export function htmlToText(input) {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(String(input ?? ""), "text/html");
  return (parsed.body.textContent || "").replace(/\s+/g, " ").trim();
}
