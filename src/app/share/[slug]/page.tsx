import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Camera, Download, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/shared/Footer';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ShareSlugPage({ params }: PageProps) {
  const { slug } = await params;

  // Fetch the share link from database
  const shareLink = await prisma.shareLink.findUnique({
    where: { slug },
    include: {
      photoStrip: {
        include: {
          frame: true,
          user: {
            select: {
              name: true
            }
          }
        }
      }
    }
  });

  // Handle 404 if not found or expired
  if (!shareLink) {
    notFound();
  }

  const { photoStrip } = shareLink;
  const ownerName = photoStrip.user?.name || 'Someone';

  return (
    <>
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 dark:bg-slate-900/20">
        <div className="w-full max-w-xl flex flex-col items-center space-y-8 text-center">
          
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-outfit font-extrabold tracking-tight">
              Shared Photo Strip
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Captured by <span className="font-semibold">{ownerName}</span> on Glannard Pixel
            </p>
          </div>

          {/* Photo Strip Card */}
          <div className="max-w-[280px] w-full bg-white dark:bg-slate-950 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 shadow-2xl transition-all duration-300">
            <img
              src={photoStrip.imageUrl}
              alt="Shared Photo Strip from Glannard Pixel"
              className="w-full h-auto rounded-lg"
            />
          </div>

          {/* Actions */}
          <div className="w-full max-w-xs space-y-3">
            <a
              href={photoStrip.imageUrl}
              download={`glannard-pixel-strip-${slug}.png`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-slate-900 hover:bg-slate-850 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold shadow-md hover:shadow-lg transition-all"
            >
              <Download className="h-5 w-5" />
              Download Photo Strip
            </a>
            
            <Link
              href="/photobooth"
              className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20 transition-all"
            >
              <Camera className="h-5 w-5" />
              Create Your Own Strip
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Footer tagline */}
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Glannard Pixel • Snap. Smile. Remember.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
