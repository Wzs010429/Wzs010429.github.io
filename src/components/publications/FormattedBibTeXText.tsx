import type { BibTeXInlineNode } from '@/types/publication';

interface FormattedBibTeXTextProps {
  nodes?: BibTeXInlineNode[];
  fallback: string;
}

function renderNodes(nodes: BibTeXInlineNode[]): React.ReactNode {
  return nodes.map((node, index) => {
    if (node.type === 'text') return node.text;
    const children = renderNodes(node.children);
    if (node.type === 'smallCaps') {
      return <span key={index} className="font-semibold uppercase tracking-[0.08em] text-[0.88em]">{children}</span>;
    }
    const Tag = node.type;
    return <Tag key={index}>{children}</Tag>;
  });
}

export default function FormattedBibTeXText({ nodes, fallback }: FormattedBibTeXTextProps) {
  return nodes?.length ? renderNodes(nodes) : fallback;
}
