import { monumentDisplayUrl } from '@/utils/monumentImageUrl';

describe('monumentDisplayUrl', () => {
  it('builds Special:FilePath URL from commons upload URL', () => {
    const url =
      'https://upload.wikimedia.org/wikipedia/commons/a/a8/Tour_Eiffel_Wikimedia_Commons.jpg';
    expect(monumentDisplayUrl(url)).toBe(
      'https://commons.wikimedia.org/wiki/Special:FilePath/Tour_Eiffel_Wikimedia_Commons.jpg?width=640',
    );
  });

  it('decodes encoded filenames', () => {
    const url =
      'https://upload.wikimedia.org/wikipedia/commons/9/93/Clock_Tower_-_Palace_of_Westminster%2C_London_-_May_2007.jpg';
    expect(monumentDisplayUrl(url)).toContain('Clock_Tower_-_Palace_of_Westminster');
    expect(monumentDisplayUrl(url)).toContain('Special:FilePath');
  });

  it('returns non-wikimedia URLs unchanged', () => {
    const url = 'https://example.com/monument.jpg';
    expect(monumentDisplayUrl(url)).toBe(url);
  });
});
