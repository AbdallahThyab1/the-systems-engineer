/** Local, dependency-free remark plugin for English/Arabic documentation. */
type Node = {
  type: string;
  value?: string;
  children?: Node[];
  data?: {hProperties?: Record<string, unknown>; [key: string]: unknown};
  attributes?: {name?: string; value?: unknown}[] | Record<string, unknown> | null;
};
const blocks = new Set(['paragraph', 'heading', 'listItem', 'list', 'tableCell', 'blockquote']);
const ignored = new Set(['code', 'inlineCode', 'html', 'mdxFlowExpression', 'mdxTextExpression', 'mdxjsEsm', 'image']);
const arabic = /\p{Script=Arabic}/u;
const letter = /\p{Letter}/u;
function plain(node: Node): string {
  if (ignored.has(node.type)) return '';
  return node.type === 'text' ? node.value ?? '' : (node.children ?? []).map(plain).join(' ');
}
export function direction(text: string): 'rtl' | 'ltr' | undefined {
  const letters = [...text].filter(c => letter.test(c));
  if (!letters.length) return undefined;
  const count = letters.filter(c => arabic.test(c)).length;
  // Arabic-first prose and English-first Arabic sentences both work.
  // A short Arabic phrase in an otherwise English paragraph stays LTR.
  return arabic.test(letters[0]) || (count >= 3 && count / letters.length >= 0.25) ? 'rtl' : 'ltr';
}
function hasDirectionAttribute(attributes: Node['attributes']): boolean {
  // MDX JSX elements use an array; Markdown directives use an object.
  if (Array.isArray(attributes)) {
    return attributes.some(attribute => attribute?.name === 'dir');
  }
  return attributes !== null && typeof attributes === 'object' &&
    Object.prototype.hasOwnProperty.call(attributes, 'dir');
}
export default function remarkBilingual() {
  return (tree: Node) => {
    function visit(node: Node, explicit = false) {
      if (ignored.has(node.type)) return;
      const props = node.data?.hProperties;
      const hasExplicit = explicit || Boolean(props?.dir) || hasDirectionAttribute(node.attributes);
      if (!hasExplicit && blocks.has(node.type)) {
        const dir = direction(plain(node));
        if (dir) {
          node.data ??= {};
          node.data.hProperties = {...props, dir, lang: props?.lang ?? (dir === 'rtl' ? 'ar' : 'en')};
        }
      }
      node.children?.forEach(child => visit(child, hasExplicit));
    }
    visit(tree);
  };
}
