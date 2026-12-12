export interface Author {
  name: string;
  isHighlighted: boolean;
  isCorresponding: boolean;
  isCoAuthor: boolean;
}

export type BibTeXInlineNode =
  | { type: 'text'; text: string }
  | { type: 'em' | 'strong' | 'smallCaps' | 'sup' | 'sub'; children: BibTeXInlineNode[] };

export interface Publication {
  id: string;
  title: string;
  titleNodes: BibTeXInlineNode[];
  authors: Author[];
  type: string;
  year: number;
  month: number;
  journal: string;
  conference: string;
  venue?: string;
  abstract: string;
  description: string;
  selected: boolean;
  preview?: string;
  doi?: string;
  url?: string;
  pdfUrl?: string;
  code?: string;
  bibtex: string;
}
