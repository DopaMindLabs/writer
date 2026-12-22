import { authorSurnames, formatInTextCitation } from './inText';

describe('authorSurnames', () => {
  it.each([
    ['Smith, John', ['Smith']],
    ['Zhang, L.', ['Zhang']],
    ['Smith', ['Smith']],
    ['Linda Smith, Esther Thelen', ['Smith', 'Thelen']],
    ['Smith, L. B., & Thelen, E.', ['Smith', 'Thelen']],
    ['Smith, Linda and Thelen, Esther', ['Smith', 'Thelen']],
    ['Smith, J., Lee, B., Doe, A.', ['Smith', 'Lee', 'Doe']],
    ['Smith; Lee; Doe', ['Smith', 'Lee', 'Doe']],
    ['Smith, Jones, Lee', ['Smith', 'Jones', 'Lee']],
    ['', []],
  ])('reads %j', (authors, expected) => {
    expect(authorSurnames(authors)).toEqual(expected);
  });
});

describe('formatInTextCitation', () => {
  it.each([
    ['Smith, John', '(Smith, 2003)'],
    ['Linda Smith, Esther Thelen', '(Smith and Thelen, 2003)'],
    ['Smith; Lee; Doe', '(Smith et al., 2003)'],
    ['(unknown)', '(Dynamic systems, 2003)'],
  ])('formats %j', (authors, expected) => {
    expect(formatInTextCitation({ authors, title: 'Dynamic systems', year: 2003 })).toBe(expected);
  });

  it('marks a missing year as undated', () => {
    expect(formatInTextCitation({ authors: 'Smith', title: 'T', year: 0 })).toBe('(Smith, n.d.)');
  });
});
