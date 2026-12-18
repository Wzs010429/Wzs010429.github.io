'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { FastForward, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { usePreferences } from '@/lib/preferences';
import {
  BASELINE_RATE, CONVERGED_MEAN, briefs, initialLogits, softmax, sample, argmax, isEval, grade, reward, update, phrase,
  type Locale, type Logits, type Trajectory,
} from './policy';
import styles from './Rollout.module.css';

const TICK = 45;
/** Ticks a rollout pauses on each slot while the policy "decides". */
const DECIDE = 5;
const NAMES = ['A', 'B', 'C', 'D'];

type Phase = 'sampling' | 'scoring' | 'update' | 'converged' | 'done';

interface Cursor { slot: number; token: number; wait: number }

interface Sim {
  logits: Logits;
  baseline: number[];
  iter: number;
  phase: Phase;
  group: Trajectory[];
  cursors: Cursor[];
  speed: number[];
  rewards: number[];
  adv: number[];
  history: number[];
  timer: number;
  trained: boolean;
}

const text = {
  en: {
    iter: 'iter', pause: 'Pause', play: 'Play', resample: 'Resample', skip: 'Skip', retrain: 'Retrain',
    train: 'Watch it train', policy: 'LLM policy', reward: 'Reward', mean: 'batch mean',
    sampling: 'sampling', scoring: 'scoring', update: 'θ ← θ + α·A·∇log π', converged: 'converged',
    eval: 'greedy decode (eval)', doneTrained: 'π_θ converged', doneSkipped: 'trained policy, greedy decode',
    pending: 'pending',
  },
  zh: {
    iter: '迭代', pause: '暂停', play: '继续', resample: '重新采样', skip: '跳过', retrain: '重新训练',
    train: '看它训练', policy: '语言模型策略', reward: '奖励', mean: '批均值',
    sampling: '采样中', scoring: '打分中', update: 'θ ← θ + α·A·∇log π', converged: '已收敛',
    eval: '贪心解码（评估）', doneTrained: 'π_θ 已收敛', doneSkipped: '训练后策略的贪心解码',
    pending: '待打分',
  },
} satisfies Record<Locale, Record<string, string>>;

function tokens(value: string, locale: Locale): string[] {
  if (locale === 'zh') return value.match(/[\s\S]{1,2}/g) ?? [];
  return value.match(/\s*\S+/g) ?? [];
}

const latin = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const hanzi = '的一是在不了有和人这中大为上个国我以要他时来用们生到作地于出就分对成会可主发年动同工也能下过子说产种面而方后多定行学法所民得经十三之进着等部度家电力里如水化高自二理起小物现实加量都两体制机当使点从业本去把性好应开它合还因由其些然前外天政四日那社义事平形相全表间样与关各重新线内数正心反你明看原又么利比或但质气第向道命此变条只没结解问意建月公无系军很情者最立代想已通并提直题党程展五果料象员革位入常文总次品式活设及管特件长求老头基资边流路级少图山统接知较将组见计别她手角期根论运农指几九区强放决西被干做必战先回则任取据处理';

function noise(value: string, seed: number): string {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    const char = value[i];
    const h = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    if (char === ' ') out += ' ';
    else if (/[　-鿿＀-￯]/.test(char)) out += hanzi[Math.floor(h * hanzi.length)];
    else out += latin[Math.floor(h * latin.length)];
  }
  return out;
}

function fresh(): Sim {
  return {
    logits: initialLogits(), baseline: briefs.map(() => .5), iter: 0, phase: 'done', group: [], cursors: [],
    speed: [], rewards: [], adv: [], history: [], timer: 0, trained: false,
  };
}

function startIteration(sim: Sim) {
  sim.iter += 1;
  sim.phase = 'sampling';
  const greedy = isEval(sim.iter);
  sim.group = sim.logits.map(brief => brief.map(row => (greedy ? argmax(row) : sample(softmax(row)))));
  sim.cursors = sim.group.map((_, k) => ({ slot: 0, token: 0, wait: DECIDE + k * 3 }));
  sim.speed = sim.group.map(() => 1.5 + Math.random() * .6);
  sim.rewards = sim.group.map((trajectory, k) => reward(k, trajectory));
  sim.adv = [];
}

function mean(values: number[]) {
  return values.reduce((a, b) => a + b, 0) / Math.max(1, values.length);
}

function step(sim: Sim, locale: Locale) {
  switch (sim.phase) {
    case 'sampling':
      sim.cursors.forEach((cursor, k) => {
        if (cursor.slot >= briefs[k].slots.length) return;
        if (cursor.wait > 0) { cursor.wait -= 1; return; }
        cursor.token += sim.speed[k];
        if (cursor.token >= tokens(phrase(k, cursor.slot, sim.group[k][cursor.slot], locale), locale).length) {
          cursor.slot += 1;
          cursor.token = 0;
          cursor.wait = cursor.slot < briefs[k].slots.length ? DECIDE : 0;
        }
      });
      if (sim.cursors.every((c, k) => c.slot >= briefs[k].slots.length)) { sim.phase = 'scoring'; sim.timer = 12; }
      break;
    case 'scoring':
      if (--sim.timer > 0) break;
      // An evaluation round only measures the policy; training rounds also take a gradient step.
      if (!isEval(sim.iter)) {
        sim.adv = sim.rewards.map((r, k) => r - sim.baseline[k]);
        sim.logits = sim.logits.map((brief, k) => update(brief, sim.group[k], sim.adv[k]));
        sim.baseline = sim.baseline.map((b, k) => b + BASELINE_RATE * (sim.rewards[k] - b));
      }
      sim.history = [...sim.history, mean(sim.rewards)];
      sim.phase = 'update';
      sim.timer = 12;
      break;
    case 'update':
      if (--sim.timer > 0) break;
      if (isEval(sim.iter) && mean(sim.rewards) >= CONVERGED_MEAN) {
        sim.phase = 'converged';
        sim.timer = 11;
      } else {
        startIteration(sim);
      }
      break;
    case 'converged':
      if (--sim.timer > 0) break;
      sim.phase = 'done';
      sim.trained = true;
      break;
  }
}

function signed(value: number) {
  return (value >= .005 ? '+' : value <= -.005 ? '−' : '') + Math.abs(value).toFixed(2);
}

function Curve({ history }: { history: number[] }) {
  const width = 96, height = 26, span = Math.max(6, history.length);
  const x = (i: number) => 3 + (i / (span - 1)) * (width - 6);
  const y = (v: number) => height - 3 - v * (height - 6);
  return (
    <svg className={styles.curve} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <line x1="0" x2={width} y1={y(CONVERGED_MEAN)} y2={y(CONVERGED_MEAN)} className={styles.threshold} />
      {history.length > 1 && <polyline points={history.map((v, i) => x(i) + ',' + y(v)).join(' ')} />}
      {history.length > 0 && <circle cx={x(history.length - 1)} cy={y(history[history.length - 1])} r="2.4" />}
    </svg>
  );
}

/** Smooth horizontal S-curve between two points. */
function link(x1: number, y1: number, x2: number, y2: number) {
  const mid = (x1 + x2) / 2;
  return `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`;
}

export default function Rollout({ children }: { children: ReactNode }) {
  const { locale } = usePreferences();
  const t = text[locale];
  const sim = useRef<Sim>(fresh());
  const localeRef = useRef(locale);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [, setFrame] = useState(0);
  const [running, setRunning] = useState(true);
  const [visible, setVisible] = useState(false);
  const [booted, setBooted] = useState(false);
  const started = useRef(false);
  localeRef.current = locale;

  const redraw = useCallback(() => setFrame(f => f + 1), []);
  const train = useCallback(() => {
    sim.current = fresh();
    startIteration(sim.current);
    setRunning(true);
    redraw();
  }, [redraw]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // The boot screen covers the page while <html data-boot="run">; wait until it has gone.
  useEffect(() => {
    const html = document.documentElement;
    const check = () => setBooted(html.dataset.boot !== 'run');
    check();
    const observer = new MutationObserver(check);
    observer.observe(html, { attributes: true, attributeFilter: ['data-boot'] });
    return () => observer.disconnect();
  }, []);

  // Start the first time the card is on screen after boot; reduced motion keeps the plain bio.
  useEffect(() => {
    if (!visible || !booted || started.current) return;
    started.current = true;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) train();
  }, [visible, booted, train]);

  const active = sim.current.phase !== 'done';
  useEffect(() => {
    if (!running || !visible || !active) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      step(sim.current, localeRef.current);
      redraw();
    }, TICK);
    return () => window.clearInterval(id);
  }, [running, visible, active, redraw]);

  // Hand-off to the bio: the panel fades out, then the card eases from its old height to the bio's.
  const leaveHeight = useRef(0);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const phase = sim.current.phase;
    if (phase === 'converged') {
      leaveHeight.current = element.offsetHeight;
    } else if (phase === 'done' && leaveHeight.current) {
      const from = leaveHeight.current;
      leaveHeight.current = 0;
      element.animate([{ height: from + 'px' }, { height: element.offsetHeight + 'px' }],
        { duration: 520, easing: 'cubic-bezier(.3, 0, .2, 1)' });
    }
  });

  // Threads: caret → chosen bar → π_θ. Measured after layout and written straight to the paths.
  useLayoutEffect(() => {
    const box = stage.current;
    const svg = box?.querySelector('svg[data-threads]');
    if (!box || !svg) return;
    const origin = box.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
    const node = box.querySelector('[data-policy-node]')?.getBoundingClientRect();
    const visibleRect = (el: Element | null | undefined) => {
      const rect = el?.getBoundingClientRect();
      return rect && rect.width + rect.height > 0 ? rect : undefined;
    };
    briefs.forEach((_, k) => {
      const caret = visibleRect(box.querySelector(`[data-caret="${k}"]`));
      const row = visibleRect(box.querySelector(`[data-row="${k}"] [data-bars]`));
      const target = visibleRect(box.querySelector(`[data-row="${k}"] [data-chosen]`)) ?? row;
      svg.querySelector(`[data-thread="${k}"]`)?.setAttribute('d', caret && target
        ? link(caret.right - origin.left, caret.top + caret.height / 2 - origin.top,
          target.left + target.width / 2 - origin.left, target.bottom - origin.top + 2)
        : '');
      svg.querySelector(`[data-feed="${k}"]`)?.setAttribute('d', row && node
        ? link(row.right - origin.left + 6, row.bottom - 3 - origin.top,
          node.left - origin.left - 4, node.top + node.height / 2 - origin.top)
        : '');
    });
  });

  const s = sim.current;
  const seed = Math.floor(Date.now() / 140);

  if (s.phase === 'done') {
    return (
      <div ref={root} className={styles.root}>
        <div className={styles.final}>{children}</div>
        <div className={styles.status}>
          {s.trained ? (
            <>
              <span className={styles.ok}>✓ {t.doneTrained}</span>
              <span>{t.iter} {s.iter} · {t.mean} r = {mean(s.rewards).toFixed(2)}</span>
              <Curve history={s.history} />
            </>
          ) : <span>{t.doneSkipped}</span>}
          <button type="button" className={styles.button} onClick={train}>
            {s.trained ? <RotateCcw size={13} /> : <Play size={13} />}{s.trained ? t.retrain : t.train}
          </button>
        </div>
      </div>
    );
  }

  const phaseLabel = isEval(s.iter) && s.phase !== 'converged' ? t.eval : s.phase === 'sampling' ? t.sampling : s.phase === 'scoring' ? t.scoring
    : s.phase === 'update' ? t.update : t.converged;
  const scored = s.phase !== 'sampling';

  return (
    <div ref={root} className={styles.root + (s.phase === 'converged' ? ' ' + styles.leaving : '')}>
      <div className={styles.meta}>
        <span>
          <b>π_θ</b> · {t.iter} {String(s.iter).padStart(2, '0')} · <span className={styles.phase}>{phaseLabel}</span>
        </span>
        <span className={styles.controls}>
          <button type="button" className={styles.button} onClick={() => setRunning(!running)}>
            {running ? <Pause size={13} /> : <Play size={13} />}{running ? t.pause : t.play}
          </button>
          <button type="button" className={styles.button} onClick={() => { s.iter -= 1; startIteration(s); redraw(); }}>
            <Shuffle size={13} />{t.resample}
          </button>
          <button type="button" className={styles.button} onClick={() => { s.phase = 'done'; s.trained = false; redraw(); }}>
            <FastForward size={13} />{t.skip}
          </button>
        </span>
      </div>

      <div ref={stage} className={styles.stage}>
        <svg data-threads="" className={styles.threads} aria-hidden="true">
          {briefs.map((_, k) => (
            <g key={k} data-lane={k}>
              <path data-thread={k} className={styles.thread} />
              <path data-feed={k} className={styles.feed} />
            </g>
          ))}
        </svg>

        <div className={styles.lanes}>
          {s.group.map((trajectory, k) => {
            const cursor = s.cursors[k];
            const done = cursor.slot >= briefs[k].slots.length;
            return (
              <article key={k} className={styles.lane} data-lane={k} data-active={!done || undefined}>
                <header>
                  <span className={styles.dot} />rollout {NAMES[k]}
                  <span className={styles.step}>{Math.min(cursor.slot + 1, briefs[k].slots.length)} / {briefs[k].slots.length}</span>
                </header>
                <h4>{briefs[k].title[locale]}</h4>
                <p lang={locale}>
                  {trajectory.map((choice, slot) => {
                    const value = phrase(k, slot, choice, locale);
                    const ok = briefs[k].slots[slot][choice].ok;
                    if (slot < cursor.slot) {
                      return <span key={slot} className={scored ? (ok ? styles.good : styles.bad) : undefined}>{value}</span>;
                    }
                    if (slot > cursor.slot) return <span key={slot} className={styles.noise}>{noise(value, seed + slot * 7 + k * 31)}</span>;
                    const shown = tokens(value, locale).slice(0, Math.floor(cursor.token)).join('');
                    return (
                      <span key={slot}>
                        <span className={styles.live}>{shown}</span>
                        <span className={styles.caret} data-caret={k} />
                        <span className={styles.noise}>{noise(value.slice(shown.length), seed + slot * 7 + k * 31)}</span>
                      </span>
                    );
                  })}
                </p>
              </article>
            );
          })}
        </div>

        <div className={styles.dist}>
          {s.group.map((trajectory, k) => {
            const cursor = s.cursors[k];
            const slot = Math.min(cursor.slot, briefs[k].slots.length - 1);
            const probs = softmax(s.logits[k][slot]);
            const decided = cursor.slot > slot || cursor.wait < DECIDE / 2;
            const choice = trajectory[slot];
            const label = phrase(k, slot, choice, locale).trim();
            return (
              <div key={k} className={styles.row} data-row={k} data-lane={k}>
                <span className={styles.rowName}>{NAMES[k]}</span>
                <span className={styles.bars} data-bars="">
                  {probs.map((p, a) => (
                    <span key={a} className={styles.bar} data-chosen={(decided && a === choice) || undefined}
                      title={`${briefs[k].slots[slot][a][locale].trim()}  p=${p.toFixed(2)}`}>
                      <span style={{ height: Math.max(4, p * 100) + '%' }} />
                    </span>
                  ))}
                </span>
                <span className={styles.token}>
                  {decided ? <>“{label.length > 14 ? label.slice(0, 13) + '…' : label}” <b>p={probs[choice].toFixed(2)}</b></> : '···'}
                </span>
              </div>
            );
          })}
          <div className={styles.policyNode} data-policy-node="">
            <span>π<sub>θ</sub></span>
            <small>{t.policy}</small>
          </div>
        </div>
      </div>

      <div className={styles.rewards}>
        <span className={styles.rewardTitle}>{t.reward}</span>
        {s.group.map((trajectory, k) => {
          const passed = grade(k, trajectory);
          return (
            <span key={k} className={styles.cell} data-lane={k}>
              <i>{NAMES[k]}</i>
              {scored ? (
                <>
                  {briefs[k].checks.map((check, c) => (
                    <span key={c} className={passed[c] ? styles.pass : styles.fail}>{passed[c] ? '✓' : '✗'}{check.label[locale]}</span>
                  ))}
                  <b>r={s.rewards[k].toFixed(1)}</b>
                  {s.adv.length > 0 && <span className={s.adv[k] >= 0 ? styles.pass : styles.fail}>A={signed(s.adv[k])}</span>}
                </>
              ) : <span className={styles.wait}>{t.pending}</span>}
            </span>
          );
        })}
        <span className={styles.mean}>
          {t.mean} <b>{s.history.length ? s.history[s.history.length - 1].toFixed(2) : '—'}</b>
          <Curve history={s.history} />
        </span>
      </div>
    </div>
  );
}
