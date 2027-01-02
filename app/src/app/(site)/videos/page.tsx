import Image from 'next/image';
import { button } from '@/components/button';
import { Header } from '@/components/Header';
import { VideoLibrary } from '@/features/VideoLibrary';
import { publicVideos } from '@/lib/catalogue';
import { CHANNELS } from '@/lib/channels';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'فيديوهات',
  description: 'فيديوهات من فنادق الغردقة وشرم الشيخ، عشان تشوفوا المكان قبل ما تختاروا.',
  path: '/videos/',
});

export default function VideosPage() {
  const videos = publicVideos();
  return (
    <>
      <Header current="videos" />
      <main id="main" className="wrap">
        <h1 className="mt-4 text-3xl md:text-4xl">شوفوا المكان قبل ما تختاروا</h1>
        {videos.length > 0 ? (
          <VideoLibrary videos={videos} />
        ) : (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-block bg-sky-tint px-6 py-8 text-center">
            <Image src="/images/float.webp" alt="" width={800} height={581} className="h-32 w-auto" />
            <p className="text-lg font-semibold">أول الفيديوهات جاية قريب</p>
            <p>لحد ما تنزل هنا، تابعونا على:</p>
            <div className="flex flex-wrap justify-center gap-3">
              {CHANNELS.map(({ href, label }) => <a key={href} href={href} rel="noopener" className={button.outline}>{label}</a>)}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
