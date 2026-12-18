// A tiny, real policy-gradient loop behind the WHOAMI card.
// Four short briefs, each sampled phrase by phrase from its own softmax policy.
// Rewards come from a rubric; REINFORCE with a running baseline moves probability
// toward phrases that pass it.

export type Locale = 'en' | 'zh';

export interface Candidate {
  en: string;
  zh: string;
  /** Whether this phrase satisfies the rubric check that covers its slot (unchecked slots: always true). */
  ok: boolean;
  /** Initial sampling probability; normalized per slot. */
  p0: number;
}

export interface Brief {
  title: Record<Locale, string>;
  slots: Candidate[][];
  /** Each check passes when every listed slot holds an ok phrase. */
  checks: { label: Record<Locale, string>; slots: number[] }[];
}

// Wrong phrases are vague rather than false, so every sample stays truthful.
export const briefs: Brief[] = [
  {
    title: { en: 'Research', zh: '研究' },
    slots: [
      [
        { en: 'I study', zh: '我研究', ok: true, p0: .45 },
        { en: 'My research is on', zh: '我的方向是', ok: true, p0: .35 },
        { en: 'I work on', zh: '我在做', ok: true, p0: .2 },
      ],
      [
        { en: ' reward design for long-horizon agents.', zh: '长程智能体的奖励设计。', ok: true, p0: .5 },
        { en: ' reinforcement learning in general.', zh: '泛泛的强化学习。', ok: false, p0: .3 },
        { en: ' large language models.', zh: '大语言模型。', ok: false, p0: .2 },
      ],
    ],
    checks: [{ label: { en: 'focus', zh: '方向' }, slots: [1] }],
  },
  {
    title: { en: 'Now', zh: '现在' },
    slots: [
      [
        { en: 'PhD candidate at the University of Auckland,', zh: '奥克兰大学在读博士，', ok: true, p0: .6 },
        { en: 'A grad student in New Zealand,', zh: '新西兰的一名研究生，', ok: false, p0: .4 },
      ],
      [
        { en: ' supervised by Prof. Jiamou Liu and Dr. Qian Liu.', zh: '导师是刘佳谋教授和刘茜博士。', ok: true, p0: .58 },
        { en: ' working with my supervisors.', zh: '跟着导师做研究。', ok: false, p0: .42 },
      ],
    ],
    checks: [
      { label: { en: 'school', zh: '学校' }, slots: [0] },
      { label: { en: 'advisors', zh: '导师' }, slots: [1] },
    ],
  },
  {
    title: { en: 'Education', zh: '教育' },
    slots: [
      [
        { en: 'MSc in Data Science, Auckland, 2024;', zh: '2024 年奥克兰大学数据科学硕士，', ok: true, p0: .6 },
        { en: 'A master’s degree;', zh: '有一个硕士学位，', ok: false, p0: .4 },
      ],
      [
        { en: ' BSc in Computer Science, Southwest University, 2023.', zh: '2023 年西南大学计算机本科。', ok: true, p0: .6 },
        { en: ' a CS undergrad before that.', zh: '之前本科学计算机。', ok: false, p0: .4 },
      ],
    ],
    checks: [
      { label: { en: 'MSc', zh: '硕士' }, slots: [0] },
      { label: { en: 'BSc', zh: '本科' }, slots: [1] },
    ],
  },
  {
    title: { en: 'Lately', zh: '近况' },
    slots: [
      [
        { en: 'First-author paper accepted at ICLR 2027.', zh: '一作论文被 ICLR 2027 接收。', ok: true, p0: .4 },
        { en: 'Best-paper nominee at AAMAS 2026.', zh: 'AAMAS 2026 最佳论文提名。', ok: true, p0: .25 },
        { en: 'A few papers under review.', zh: '有几篇论文在投。', ok: false, p0: .35 },
      ],
      [
        { en: ' Say hi by email.', zh: '欢迎发邮件交流。', ok: true, p0: .6 },
        { en: ' Find me somewhere online.', zh: '网上应该能找到我。', ok: false, p0: .4 },
      ],
    ],
    checks: [
      { label: { en: 'news', zh: '新闻' }, slots: [0] },
      { label: { en: 'contact', zh: '联系' }, slots: [1] },
    ],
  },
];

export const LEARNING_RATE = 6;
/** Weight of the newest reward in the running baseline. */
export const BASELINE_RATE = .5;
/** Training stops once the mean reward over the four briefs reaches this. */
export const CONVERGED_MEAN = 1;
/** Rounds before this one sample and train; from it on, every other round is a greedy (argmax) evaluation. */
export const EVAL_AT = 3;

export function isEval(iter: number) {
  return iter >= EVAL_AT && (iter - EVAL_AT) % 2 === 0;
}

export function argmax(row: number[]) {
  return row.indexOf(Math.max(...row));
}

/** logits[brief][slot][candidate] */
export type Logits = number[][][];
/** choice per slot, for one brief */
export type Trajectory = number[];

export function initialLogits(): Logits {
  return briefs.map(brief => brief.slots.map(slot => slot.map(c => Math.log(c.p0))));
}

export function softmax(row: number[]): number[] {
  const max = Math.max(...row);
  const exp = row.map(v => Math.exp(v - max));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map(v => v / sum);
}

export function sample(probs: number[], random = Math.random): number {
  let r = random();
  for (let i = 0; i < probs.length; i++) {
    r -= probs[i];
    if (r <= 0) return i;
  }
  return probs.length - 1;
}

export function grade(brief: number, trajectory: Trajectory): boolean[] {
  return briefs[brief].checks.map(check => check.slots.every(s => briefs[brief].slots[s][trajectory[s]].ok));
}

export function reward(brief: number, trajectory: Trajectory): number {
  const passed = grade(brief, trajectory);
  return passed.filter(Boolean).length / passed.length;
}

/** REINFORCE with baseline on one brief's logits: θ += lr · (r − b) · (onehot(a) − π). */
export function update(logits: number[][], trajectory: Trajectory, advantage: number, lr = LEARNING_RATE): number[][] {
  return logits.map((row, s) => {
    const probs = softmax(row);
    return row.map((v, a) => v + lr * advantage * ((trajectory[s] === a ? 1 : 0) - probs[a]));
  });
}

export function phrase(brief: number, slot: number, choice: number, locale: Locale) {
  return briefs[brief].slots[slot][choice][locale];
}
