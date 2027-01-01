import { describe, expect, it } from 'vitest';
import { parseVideoUrl, playerUrl } from '@/domain/video';

describe('video links', () => {
  it('reads the link shapes people copy', () => {
    const short = { provider: 'youtube', id: 'vG0nd3044pc', url: 'https://www.youtube.com/shorts/vG0nd3044pc', vertical: true };
    expect(parseVideoUrl('https://www.youtube.com/shorts/vG0nd3044pc')).toEqual(short);
    expect(parseVideoUrl(' https://youtube.com/shorts/vG0nd3044pc?si=tracking ')).toEqual(short);
    for (const link of ['https://youtu.be/vG0nd3044pc?t=5', 'https://m.youtube.com/watch?v=vG0nd3044pc&list=x']) {
      expect(parseVideoUrl(link)).toMatchObject({ id: 'vG0nd3044pc', vertical: false });
    }
    expect(parseVideoUrl('https://www.facebook.com/reel/438730665360072?mibextid=x')).toEqual({
      provider: 'facebook', url: 'https://www.facebook.com/reel/438730665360072', vertical: true,
    });
    expect(parseVideoUrl('https://www.facebook.com/asafr.fyn/videos/123/')).toMatchObject({ vertical: false });
  });

  it.each([
    'not a link',
    'javascript:alert(1)',
    'http://www.youtube.com/watch?v=vG0nd3044pc',
    'https://www.youtube.com/@asafer_fen',
    'https://www.youtube.com/watch?v=bad',
    'https://youtube.com.evil.example/shorts/vG0nd3044pc',
    'https://www.facebook.com/asafr.fyn',
    'https://vimeo.com/123',
  ])('refuses %s', (link) => expect(parseVideoUrl(link)).toBeUndefined());

  it('sizes the Facebook player to the space available', () => {
    const video = parseVideoUrl('https://www.facebook.com/reel/438730665360072');
    const query = new URL(playerUrl(video!, 328)).searchParams;
    expect([query.get('href'), query.get('width'), query.get('height')]).toEqual([
      'https://www.facebook.com/reel/438730665360072', '328', '583',
    ]);
  });
});
