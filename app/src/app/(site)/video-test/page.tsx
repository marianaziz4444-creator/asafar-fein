import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { VideoPlayer } from '@/components/VideoPlayer';
import { parseVideoUrl } from '@/domain/video';

// Temporary page for the M1 phone test. Remove it when the video library arrives in M5.
export const metadata: Metadata = { title: 'تجربة الفيديو' };

const VIDEOS = [
  { title: 'فيديو من يوتيوب', link: 'https://www.youtube.com/shorts/vG0nd3044pc' },
  { title: 'فيديو من فيسبوك', link: 'https://www.facebook.com/reel/438730665360072' },
];

export default function VideoTestPage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">تجربة الفيديو</h1>
        <p className="mt-2">دوسوا على كل فيديو وشوفوا بيشتغل ولا لأ، بالصورة والصوت.</p>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {VIDEOS.map(({ title, link }) => {
            const video = parseVideoUrl(link);
            return video && <VideoPlayer key={link} video={video} title={title} />;
          })}
        </div>
      </main>
    </>
  );
}
