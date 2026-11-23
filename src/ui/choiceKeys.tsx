// Number keys for choices (the roadmap's stage 52): a window or list of choices marks itself
// `data-choices` and each choice `data-choice={n}`; pressing n picks it. The one to answer is the
// choices in an open window first (the story), else the only list of choices on the page.

/** The small number shown on a choice, so the key is never a secret. */
export function ChoiceKey({ n }: { n: number }) {
  return (
    <span className="choice-key" aria-hidden="true">
      {n}
    </span>
  );
}

