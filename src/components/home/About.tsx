'use client';

import { useEffect, useState } from 'react';
import { Camera, Gamepad2, Heart, Utensils } from 'lucide-react';
import { useMessages } from '@/lib/i18n/useMessages';
import { usePreferences } from '@/lib/preferences';
import Rollout from './rollout/Rollout';

interface AboutProps {
  children: React.ReactNode;
  hobbies?: string[];
}

const icons = [Camera, Utensils, Gamepad2];
const likeKey = 'jiale-website-user-liked';

function LikeButton() {
  const [liked, setLiked] = useState(false);
  const { profile } = useMessages();
  useEffect(() => {
    try { setLiked(localStorage.getItem(likeKey) === 'true'); } catch { /* Storage is optional. */ }
  }, []);
  return (
    <button type="button" className="like" aria-pressed={liked} aria-label={liked ? profile.liked : profile.like}
      title={liked ? profile.thanks : profile.like}
      onClick={() => {
        setLiked(!liked);
        try {
          if (liked) localStorage.removeItem(likeKey);
          else localStorage.setItem(likeKey, 'true');
        } catch { /* Keep the in-session state. */ }
      }}>
      <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
    </button>
  );
}

export default function About({ children, hobbies }: AboutProps) {
  const zh = usePreferences().locale === 'zh';
  return (
    <section className="bio">
      <div className="bio-top">
        <h2><span aria-hidden="true">&gt; </span>{zh ? '关于' : 'whoami'}</h2>
        {!!hobbies?.length && <div className="interests">
          {hobbies.map((hobby, index) => {
            const Icon = icons[index];
            return <span key={hobby}>{Icon && <Icon size={14} />}{hobby}</span>;
          })}
        </div>}
        <LikeButton />
      </div>
      <Rollout><div className="bio-text">{children}</div></Rollout>
    </section>
  );
}
