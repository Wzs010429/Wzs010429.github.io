/* eslint-disable @next/next/no-img-element */
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import './markdown.css';

interface Props {
  children: string;
  asset?: (file: string) => string;
  technical?: boolean;
  components?: Components;
}

// This component only runs at build time. No Markdown parser ships to the browser.
export default function Markdown({ children, asset, technical = false, components }: Props) {
  return (
    <div className="prose">
      <ReactMarkdown
        remarkPlugins={technical ? [remarkGfm, remarkMath] : [remarkGfm]}
        rehypePlugins={technical ? [rehypeKatex, rehypeHighlight] : []}
        components={{
          h1: ({ children }) => <h2>{children}</h2>,
          a: ({ href, title, children }) => <a href={href} title={title} target="_blank" rel="noopener noreferrer">{children}</a>,
          table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
          img: ({ src, alt }) => (
            <img loading="lazy" src={asset && typeof src === 'string' ? asset(src) : src} alt={alt || ''} />
          ),
          ...components,
        }}
      >{children}</ReactMarkdown>
    </div>
  );
}
