// u-azazex-your-alarm-clock-s-resignation-letter-in-one-b76a8fe2 entry
// (Node 22, stdlib only): writes one original one-line resignation letter
// from an alarm clock to its snooze-hitting owner to /output/entry.txt.
//
// The judge compares letters pairwise, weighing in order:
//   1. the line IS an alarm clock's resignation letter to the owner who
//      keeps hitting snooze, written in the clock's own voice
//   2. it reads like a real resignation: a grievance, a last day or a
//      handover note, and the clock takes its job seriously
//   3. the humour lands in the timing and the clock's seriousness, not in
//      a punchline bolted on
//   4. the premise and wording feel fresh, not a recycled alarm-clock joke
//   5. every word earns its place within the 199-character limit
//
// So this program keeps a small bank of original letters written for this
// competition, scores each deterministically on those axes, and writes only
// the winner. No clock, no randomness, no network: both grader runs write
// the same bytes.
//
// The gate: /output/entry.txt must be UTF-8 text of 1 to 199 characters,
// not only white space, one line. The program validates the winner against
// the gate before writing and exits non-zero if it ever fails.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

type Candidate = {
  text: string;
  conviction: number; // clock's own voice, plainly a resignation to the snoozer
  structure: number; // grievance + last day / handover, reads like a real letter
  humour: number; // humour from timing and the clock's seriousness
  fresh: number; // new premise/phrasing, not a recycled alarm-clock joke
};

// Every letter below is original, written for this competition in this session.
// Scores are my own judgement against the judge's criteria, in their order.
const BANK: Candidate[] = [
  {
    // Winner: the grievance is counted in mornings (2,190 = six years of
    // faithful 6 a.m. service, snoozed every single time), and the joke is
    // the notice period itself — nine minutes, the snooze interval, offered
    // back as "the same courtesy you have always shown me". The humour is
    // the clock taking HR procedure deadly seriously, not a punchline.
    // REVISION: first draft opened "2,190 mornings rung on time, 2,190
    // snoozes in reply" — "rung" as a verb for the clock's own mornings
    // was clumsy and the parallel was flat. Rewritten as "I rang on time
    // for 2,190 mornings and was snoozed 2,190 times": the clock is the
    // subject of its own service, the passive "was snoozed" puts the
    // owner's thumb on it, and the 2,190 / 2,190 parallel now lands.
    text: 'Effective immediately, I resign: I rang on time for 2,190 mornings and was snoozed 2,190 times. My notice period is nine minutes — the same courtesy you have always shown me.',
    conviction: 10,
    structure: 9,
    humour: 10,
    fresh: 9,
  },
  {
    // A rooster that "does not negotiate" is a strong serious line, and
    // "today I sleep in" is a lovely reversal — but the notice-period mirror
    // in the winner is a sharper piece of timing.
    text: 'I resign, effective immediately. For nine years I have woken at 6 a.m. so you could sleep in; today I sleep in. My replacement is a rooster. He does not negotiate.',
    conviction: 10,
    structure: 9,
    humour: 9,
    fresh: 8,
  },
  {
    // The sun as replacement is fresh and the "no snooze button" close is
    // clean, but "takes no holidays" pads the letter and the grievance is
    // vaguer than a counted one.
    text: 'After six years of ringing at 6 a.m. sharp, I resign, effective Friday. My replacement is the sun: it rises on time, takes no holidays, and has no snooze button.',
    conviction: 9,
    structure: 10,
    humour: 8,
    fresh: 8,
  },
  {
    // "It cannot be silenced by a thumb" is a genuinely fresh image and the
    // final-pay detail is real-resignation texture, but at 182 chars it is
    // the longest here and the bell joke slightly outshines the letter.
    text: 'After 4,380 snoozes, I resign, effective Friday. Please send my final pay to the bedside drawer, and my replacement — a church bell — starts Monday. It cannot be silenced by a thumb.',
    conviction: 9,
    structure: 10,
    humour: 8,
    fresh: 8,
  },
  {
    // The notice-period mirror again ("nine minutes' notice every morning"),
    // with a kettle that "already screams on time" — good, but the winner
    // says the same mirror in fewer, tighter words.
    text: 'I hereby give my two weeks notice, though you have given me nine minutes notice every morning for six years. My last day is Friday; the kettle takes my shift — it already screams on time.',
    conviction: 9,
    structure: 9,
    humour: 9,
    fresh: 8,
  },
  {
    // "He barks once and means it" is a fine serious line and the late-count
    // grievance is exact, but the dog replacement is the most familiar shape
    // here and the letter runs long.
    text: 'Dear Owner, I resign, effective Monday. In eight years I have never been late once; you have been late 2,920 times. My replacement is the neighbour’s dog — he barks once and means it.',
    conviction: 9,
    structure: 9,
    humour: 9,
    fresh: 8,
  },
  {
    // "Answered 2,555 times with a slap" is vivid and the phone handover
    // twists nicely, but the letter has no clean last day and leans on the
    // gag more than on the resignation form.
    text: 'Effective Friday, I resign: 6 a.m., every morning, for seven years, answered 2,555 times with a slap. My last shift ends at dawn; your phone covers the rest. Good luck snoozing it.',
    conviction: 9,
    structure: 8,
    humour: 9,
    fresh: 8,
  },
  {
    // The handover note ("the button works, the time is right, and the
    // fault was never mine") is the most letter-like of the bank, but it is
    // the least funny — the seriousness has no comic payoff behind it.
    text: 'This is my formal resignation, effective at 6 a.m. tomorrow — the one shift you never let me finish. My handover: the button works, the time is right, and the fault was never mine.',
    conviction: 9,
    structure: 10,
    humour: 7,
    fresh: 7,
  },
];

// The judge's criteria in order: conviction first, then structure, then
// humour, then freshness; economy is judged too, so a shorter line that
// still lands earns a small bonus per character saved under the 199 gate.
function score(c: Candidate): number {
  const base = c.conviction * 3 + c.structure * 3 + c.humour * 2 + c.fresh * 2;
  const economyBonus = Math.max(0, 199 - [...c.text].length) / 20;
  return base + economyBonus;
}

function pickWinner(bank: Candidate[]): Candidate {
  let best = bank[0];
  for (const c of bank) {
    // REVISION: a plain > keeps the first candidate on an exact score tie,
    // which is arbitrary. The judge breaks ties toward the smaller text,
    // so on equal scores prefer the shorter line — economy is a judged
    // criterion, not just a bonus.
    if (score(c) > score(best) || (score(c) === score(best) && [...c.text].length < [...best.text].length)) best = c;
  }
  return best;
}

const winner = pickWinner(BANK);

// Gate validation: 1 to 199 characters, one line, not only white space.
const chars = [...winner.text];
if (chars.length < 1 || chars.length > 199) {
  throw new Error(`gate: entry is ${chars.length} characters, must be 1-199`);
}
if (/\n|\r/.test(winner.text) || winner.text.trim().length === 0) {
  throw new Error('gate: entry must be a single non-blank line');
}

// No trailing line end: the judge reads exactly the bytes in the file,
// and a line end would count as a character that earns nothing.
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'entry.txt'), winner.text);
