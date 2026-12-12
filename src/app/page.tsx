import ReactMarkdown from 'react-markdown';
import Profile from '@/components/home/Profile';
import About from '@/components/home/About';
import News from '@/components/home/News';
import SelectedPublications from '@/components/home/SelectedPublications';
import { getHomeSnapshots } from '@/lib/collections';
import { publications, readBios, readMarkdown } from '@/lib/content';
import { newsItems } from '@/lib/news';
import { Localized } from '@/lib/preferences';
import '@/components/home/home.css';

export default async function Home() {
  const bios = readBios();
  const albums = await getHomeSnapshots();
  const papers = publications(bios);

  function intro(locale: 'en' | 'zh') {
    const { data, content } = bios[locale];
    const otherName = bios[locale === 'en' ? 'zh' : 'en'].data.name;
    const { name, title, institution, avatar, social, research, research_interests, education, hobbies } = data;
    return (
      <>
        <Profile author={{ name, title, institution, avatar }} alternateName={name === otherName ? undefined : otherName}
          roleLines={data.role_lines?.filter(line => line.replaceAll('**', '').trim())} social={social}
          researchInterests={research_interests} research={research} education={education} albums={albums} />
        <About hobbies={hobbies}>
          <ReactMarkdown components={{
            a: ({ href, children }) => (
              <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{children}</a>
            ),
          }}>{content}</ReactMarkdown>
        </About>
      </>
    );
  }

  function terminal(locale: 'en' | 'zh') {
    const { data, content } = readMarkdown<{ heading?: string; rows?: number }>('news.md', locale);
    return <News items={newsItems(content)} title={data.heading} limit={data.rows} />;
  }

  return (
    <div className="homepage" id="home">
      <div className="site-width" id="about">
        <Localized en={intro('en')} zh={intro('zh')} />
        <Localized en={terminal('en')} zh={terminal('zh')} />
        <SelectedPublications publications={papers} limit={bios.en.data.selected_limit ?? 4} />
      </div>
    </div>
  );
}
