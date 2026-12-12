import PageShell from '@/components/layout/PageShell';
import PublicationsList from '@/components/publications/PublicationsList';
import { publications } from '@/lib/content';
import { en } from '@/lib/i18n/messages';

export const metadata = { title: en.publications.title, description: en.publications.description };

export default function PublicationsPage() {
  const papers = publications();
  return (
    <PageShell path="publications" title={{ en: 'Publications', zh: '研究论文' }}>
      <PublicationsList publications={papers} />
    </PageShell>
  );
}
