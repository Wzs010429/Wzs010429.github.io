import { GraduationCap } from 'lucide-react';

// Small illustrations for the two research areas and the campus buildings.
export default function ProfileIcon({ icon }: { icon?: string }) {
  let drawing;
  switch (icon) {
    case 'image':
      drawing = <>
        <rect x="3" y="10" width="29" height="24" rx="4" transform="rotate(-10 17 22)" fill="#135469" stroke="#64d7df" />
        <rect x="8" y="8" width="29" height="25" rx="4" fill="#15374e" stroke="#8ce9ef" />
        <circle cx="17" cy="16" r="3.2" fill="#ffcd83" />
        <path d="m10 30 9-9 5 5 5-8 6 8v4z" fill="#61dfd6" />
        <path d="m10 30 9-9 9 9z" fill="#4ba8c2" />
        <path d="m33 0 1.7 5.2L40 7l-5.3 1.7L33 14l-1.8-5.3L26 7l5.2-1.8z" fill="#fce0a4" />
      </>;
      break;
    case 'agents':
      drawing = <>
        <circle cx="20" cy="21" r="14" fill="none" stroke="#c2a6ff" strokeWidth="1.7" strokeDasharray="3 3" />
        <circle cx="7" cy="27" r="3.5" fill="#89e1ef" />
        <circle cx="33" cy="27" r="3.5" fill="#ffca99" />
        <path d="M20 6v8" stroke="#d1b8ff" strokeWidth="2" />
        <circle cx="20" cy="6" r="3.2" fill="#b6a1ff" />
        <rect x="9" y="13" width="22" height="15" rx="6" fill="#44386c" stroke="#d1b8ff" strokeWidth="1.5" />
        <path d="M16 19v3m8-3v3" stroke="#faf2ff" strokeWidth="2.7" strokeLinecap="round" />
      </>;
      break;
    case 'auckland':
      drawing = <>
        <path d="M4 35V21l7-5v20m25-1V21l-7-5v20" fill="#3978af" />
        <path d="M12 35V14l8-10 8 10v21" fill="#215383" stroke="#acd8ff" />
        <path d="M10 16 20 3l10 13M8 35h24" fill="none" stroke="#acd8ff" strokeWidth="2" />
        <circle cx="20" cy="17" r="4.4" fill="#d6efff" />
        <path d="M20 14v3l2 1" fill="none" stroke="#205583" strokeWidth="1.5" />
        <path d="M16 25v8m4-8v8m4-8v8M7 23v8m26-8v8" stroke="#abdcff" strokeWidth="1.7" />
      </>;
      break;
    case 'southwest':
      drawing = <>
        <path d="M4 16q10 2 16-8 6 10 16 8l-3 4H7zM9 11q7 0 11-7 4 7 11 7l-3 3H12z" fill="#f6ba76" />
        <path d="M8 19h24v14H8z" fill="#713f30" />
        <path d="M9 21v11m6-11v11m10-11v11m6-11v11M4 34h32" stroke="#ffcf9b" strokeWidth="2" />
        <path d="M6 24h28" stroke="#ffb765" strokeWidth="1.5" />
      </>;
      break;
    default: return <GraduationCap aria-hidden="true" />;
  }
  return <svg className={'profile-icon ' + icon} viewBox="0 0 40 40" aria-hidden="true">{drawing}</svg>;
}
