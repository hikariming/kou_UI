/** Text that can be translated inside source code: up to the next quote, tag or brace */
export const CODE_TEXT = /[^"'`<>{}$\n]*[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef][^"'`<>{}$\n]*/g;
export const trimCode = (run: string) => /^(\s*(?:\/\/|\/\*|#|:)?\s*)([\s\S]*?)(\s*(?:\*\/)?\s*)$/.exec(run) ?? ["", "", run, ""];
