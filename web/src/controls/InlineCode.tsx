const CODE = /(`[^`]+`)/;

interface InlineCodeProps {
  readonly text: string;
}

export function InlineCode({ text }: InlineCodeProps) {
  let at = 0;
  return text.split(CODE).map((part) => {
    const key = at;
    at += part.length;
    return CODE.test(part) ? <code key={key}>{part.slice(1, -1)}</code> : part;
  });
}
