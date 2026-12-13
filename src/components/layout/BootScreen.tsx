'use client';

import { useEffect, useState } from 'react';
import styles from './BootScreen.module.css';

// A short terminal boot shown once per browser session. The pre-paint script in layout.tsx marks
// <html data-boot="run"> only when it should play, so returning visitors never see a flash of it.

type Props = { papers: number; albums: number };

const COMMAND = './boot --profile zhongsheng';
const TYPE_MS = 24;
const LINE_MS = 230;
const KEY = 'zw-booted';

export default function BootScreen({ papers, albums }: Props) {
  const [typed, setTyped] = useState(0);
  const [lines, setLines] = useState(0);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'boot' | 'brand' | 'exit' | 'gone'>('boot');
  const [zh, setZh] = useState(false);

  const steps = [
    { tag: 'OK', text: 'mount /home/zhongsheng', value: 'rw' },
    { tag: 'OK', text: 'load policy', value: 'long-horizon-agents.ckpt' },
    { tag: 'OK', text: 'calibrate reward model', value: 'bar' },
    { tag: 'OK', text: 'index publications', value: papers + ' papers' },
    { tag: 'OK', text: 'sync gallery', value: albums + ' albums' },
    { tag: 'OK', text: 'attach', value: 'UoA · School of Computer Science' },
  ];

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.boot !== 'run') { setPhase('gone'); return; }
    setZh(root.lang === 'zh');
    try { sessionStorage.setItem(KEY, '1'); } catch {}

    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    let t = 260;
    for (let i = 1; i <= COMMAND.length; i++) at(t += TYPE_MS, () => setTyped(i));
    t += 180;
    steps.forEach((step, i) => {
      at(t += LINE_MS, () => setLines(i + 1));
      if (step.value === 'bar') for (let p = 1; p <= 10; p++) at(t + p * 45, () => setProgress(p * 10));
      if (step.value === 'bar') t += 450;
    });
    at(t += LINE_MS, () => setLines(steps.length + 1));
    at(t += 380, () => setPhase('brand'));
    at(t += 900, () => setPhase('exit'));
    at(t += 750, () => setPhase('gone'));

    const skip = () => {
      timers.forEach(clearTimeout);
      setPhase('exit');
      timers.push(window.setTimeout(() => setPhase('gone'), 750));
    };
    addEventListener('keydown', skip, { once: true });
    addEventListener('pointerdown', skip, { once: true });
    addEventListener('wheel', skip, { once: true, passive: true });
    return () => {
      timers.forEach(clearTimeout);
      removeEventListener('keydown', skip);
      removeEventListener('pointerdown', skip);
      removeEventListener('wheel', skip);
    };
    // Runs once on load; the step list only depends on build-time counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === 'gone') document.documentElement.dataset.boot = 'done';
  }, [phase]);

  if (phase === 'gone') return null;
  const bar = '█'.repeat(progress / 5).padEnd(20, '░');

  return (
    <div className={styles.boot} data-phase={phase} aria-hidden="true">
      <div className={styles.scan} />
      <div className={styles.panel}>
        <div className={styles.meta}>
          <span>ZW-OS 26.12 · tty1</span>
          <span>Auckland, NZ</span>
        </div>
        <div className={styles.rule} />

        <div className={styles.log}>
          <p>
            <span className={styles.prompt}>zw@auckland</span>
            <span className={styles.dim}>:~$ </span>
            {COMMAND.slice(0, typed)}
            {lines === 0 && <span className={styles.caret}>▍</span>}
          </p>
          {steps.slice(0, lines).map(step => (
            <p key={step.text} className={styles.line}>
              <span className={styles.ok}>[ {step.tag.padEnd(2)} ]</span>
              <span className={styles.text}>{step.text}</span>
              <span className={styles.leader} />
              {step.value === 'bar'
                ? <span className={styles.value}><span className={styles.bar}>{bar}</span> {String(progress).padStart(3)}%</span>
                : <span className={styles.value}>{step.value}</span>}
            </p>
          ))}
          {lines > steps.length && (
            <p className={styles.line + ' ' + styles.ready}>
              <span className={styles.readyTag}>[READY]</span>
              <span className={styles.text}>episode 0 · step 0 · {zh ? '环境已重置，欢迎来访。' : 'environment reset. welcome, visitor.'}</span>
              <span className={styles.caret}>▍</span>
            </p>
          )}
        </div>

        <div className={styles.brand}>
          <span className={styles.mark} data-text="ZW.">ZW.</span>
          <span className={styles.name}>Zhongsheng Wang <span>王钟声</span></span>
        </div>
      </div>
      <p className={styles.hint}>{zh ? '按任意键或点击跳过' : 'press any key or click to skip'}</p>
    </div>
  );
}
