import { parse } from 'postcss';
import { compile } from 'sass';
import { describe, expect, it } from 'vitest';

describe('tour colours', () => {
  const styles = parse(compile('src/app/styles/tour.scss').css);

  it.each(['top', 'bottom', 'left', 'right'])('keeps the %s arrow on the active paper colour', side => {
    const colours: string[] = [];
    styles.walkRules(`.lipsum-tour-popover .driver-popover-arrow-side-${side}`, rule => {
      rule.walkDecls(`border-${side}-color`, declaration => {
        colours.push(declaration.value);
      });
    });
    expect(colours).toEqual(['var(--paper)']);
  });
});
