import { Fragment, type CSSProperties, type ElementType } from 'react';

interface Props {
  /** Text to split by word. Wrap words in *asterisks* to accent them in gold. */
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** base delay in ms */
  delay?: number;
  /** per-word stagger in ms */
  stagger?: number;
  accentClass?: string;
}

/**
 * Word-by-word mask reveal. Screen readers get the sentence once (sr-only);
 * the animated words are aria-hidden. Works with prerendered HTML and any wrap.
 */
export function SplitText({ text, as: Tag = 'span', className, id, delay = 0, stagger, accentClass = 't-gold' }: Props) {
  const plain = text.replace(/\*/g, '');
  const tokens = text.split(/\s+/).filter(Boolean);
  let accent = false;
  const style = { '--d': `${delay}ms`, ...(stagger != null ? { '--stagger': `${stagger}ms` } : null) } as CSSProperties;
  return (
    <Tag className={className} id={id} data-split="" style={style}>
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {tokens.map((raw, i) => {
          const opens = raw.startsWith('*');
          const closes = (opens ? raw.slice(1) : raw).includes('*');
          if (opens) accent = true;
          const word = raw.replace(/\*/g, '');
          const isAccent = accent;
          if (closes) accent = false;
          return (
            <Fragment key={i}>
              <span className="split-line">
                <span className={isAccent ? accentClass : undefined} style={{ '--i': i } as CSSProperties}>
                  {word}
                </span>
              </span>
              {i < tokens.length - 1 ? ' ' : null}
            </Fragment>
          );
        })}
      </span>
    </Tag>
  );
}
