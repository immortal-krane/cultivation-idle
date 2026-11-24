import { describe, expect, it } from 'vitest';
import { latestChoice, readLatest } from './latestChoice';

// Bringing a save in (SaveTools.tsx, ImportTools): the preview always describes the latest choice.
function deferred() {
  let resolve!: (t: string) => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<string>((res, rej) => ((resolve = res), (reject = rej)));
  return { file: { text: () => promise }, resolve, reject };
}

describe('the save being brought in', () => {
  it('two files read in reverse order: the second one chosen is the one shown', async () => {
    const choice = latestChoice();
    const shown: string[] = [];
    const a = deferred();
    const b = deferred();
    const ra = readLatest(choice, a.file, (t) => shown.push(t), () => shown.push('error'));
    const rb = readLatest(choice, b.file, (t) => shown.push(t), () => shown.push('error'));
    b.resolve('save B');
    await rb;
    a.resolve('save A');
    await ra;
    expect(shown).toEqual(['save B']);
  });

  it('text pasted while a file is still loading is not replaced by the file', async () => {
    const choice = latestChoice();
    const shown: string[] = [];
    const a = deferred();
    const ra = readLatest(choice, a.file, (t) => shown.push(t), () => shown.push('error'));
    choice.take(); // the paste
    shown.push('pasted');
    a.resolve('save A');
    await ra;
    expect(shown).toEqual(['pasted']);
  });

  it('a file that cannot be read says so', async () => {
    const choice = latestChoice();
    const errors: string[] = [];
    const a = deferred();
    const ra = readLatest(choice, a.file, () => {}, (r) => errors.push(r));
    a.reject(new Error('NotReadableError'));
    await ra;
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/could not be read/);
  });

  it('a stale file that fails says nothing over the newer choice', async () => {
    const choice = latestChoice();
    const errors: string[] = [];
    const a = deferred();
    const ra = readLatest(choice, a.file, () => {}, (r) => errors.push(r));
    choice.take();
    a.reject(new Error('NotReadableError'));
    await ra;
    expect(errors).toEqual([]);
  });
});
