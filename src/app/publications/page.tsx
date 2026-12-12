import PublicationsList from '@/components/publications/PublicationsList';
import { publications } from '@/lib/content';
import { en } from '@/lib/i18n/messages';

export const metadata = { title: en.publications.title, description: en.publications.description };

export default function PublicationsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <PublicationsList publications={publications()} />
    </div>
  );
}
