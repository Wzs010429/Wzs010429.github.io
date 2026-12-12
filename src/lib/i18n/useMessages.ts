'use client';

import { usePreferences } from '../preferences';
import { en, zh } from './messages';

export function useMessages() {
  return usePreferences().locale === 'zh' ? zh : en;
}
