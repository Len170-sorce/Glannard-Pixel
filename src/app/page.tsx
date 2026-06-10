'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Camera, Sparkles, Share2, Download, CheckCircle, ArrowRight, Smartphone, Monitor } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/shared/Footer';
import { motion } from 'framer-motion';

export default function LandingPage() {
  const { data: session } = useSession();

  // Mock vertical photo strips for illustration
  const mockStrips = [
    {
      frameColor: 'bg-slate-900 text-slate-100',
      tagline: 'Sweet Memories',
      images: [
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80'
      ],
      filter: 'grayscale contrast-110'
    },
    {
      frameColor: 'bg-pink-100 text-pink-700 border border-pink-200',
      tagline: 'Best Friends Forever',
      images: [
        'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80'
      ],
      filter: 'sepia contrast-105'
    }
  ];

  return (
    <>
      <Navbar />
      <div className="flex-1 overflow-hidden">
        {/* Hero Section */}
        <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1 text-center md:text-left space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 dark:bg-primary/20 text-primary text-xs font-bold tracking-wider uppercase"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Korean Self-Photo Booth Experience
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-outfit font-extrabold tracking-tight leading-none"
            >
              Turn Moments Into{' '}
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Timeless Strips
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-slate-600 dark:text-slate-350 max-w-xl mx-auto md:mx-0 leading-relaxed"
            >
              Capture Every Pixel of Every Memory. Access your camera on desktop or mobile, choose stylish frames, snap 4 poses, apply filters, and share with a QR code.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 pt-4"
            >
              <Link
                href="/photobooth"
                className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-8 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all active:scale-98 cursor-pointer"
              >
                <Camera className="h-5 w-5" />
                Launch Photo Booth
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!session && (
                <Link
                  href="/register"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 py-3.5 px-8 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold transition-all active:scale-98"
                >
                  Create Free Account
                </Link>
              )}
            </motion.div>

            {/* Platform Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center md:justify-start gap-6 pt-6 text-slate-400 text-xs font-semibold"
            >
              <span className="flex items-center gap-1.5"><Monitor className="h-4 w-4" /> Desktop Webcams</span>
              <span className="flex items-center gap-1.5"><Smartphone className="h-4 w-4" /> Mobile Front & Rear</span>
            </motion.div>
          </div>

          {/* Floating Photo Strip Display */}
          <div className="flex-1 relative flex justify-center gap-6 sm:gap-8 md:scale-90 lg:scale-100 select-none">
            {mockStrips.map((strip, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 80, rotate: idx === 0 ? -6 : 6 }}
                animate={{ opacity: 1, y: idx === 0 ? 0 : 20, rotate: idx === 0 ? -6 : 6 }}
                transition={{ type: 'spring', stiffness: 50, delay: 0.2 + idx * 0.15 }}
                className={`w-[160px] sm:w-[200px] p-3 rounded-md shadow-2xl flex flex-col gap-2.5 animate-float ${strip.frameColor}`}
                style={{ animationDelay: `${idx * 2}s` }}
              >
                {strip.images.map((img, imgIdx) => (
                  <div key={imgIdx} className="aspect-[3/2] w-full bg-slate-200 dark:bg-slate-800 rounded overflow-hidden">
                    <img
                      src={img}
                      alt={`Pose ${imgIdx + 1}`}
                      className={`w-full h-full object-cover grayscale ${strip.filter}`}
                      loading="lazy"
                    />
                  </div>
                ))}
                <div className="text-center font-outfit py-2 border-t border-slate-500/20 text-xs sm:text-sm font-bold tracking-widest truncate">
                  {strip.tagline}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Feature Steps Section */}
        <section className="bg-slate-50 dark:bg-slate-900/30 py-20 border-y border-slate-100 dark:border-slate-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
            <div className="space-y-4">
              <h2 className="text-3xl sm:text-4xl font-outfit font-extrabold tracking-tight">
                How It Works
              </h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto text-sm sm:text-base">
                Four simple steps to capture, style, and share your best poses.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Step 1 */}
              <div className="bg-white dark:bg-slate-950 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col items-center text-center space-y-4">
                <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 font-bold">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="font-outfit text-xl font-bold">1. Select Frame</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Choose from custom frame designs: Classic Black, Pastel Pink, Graduation Navy, or seasonal layouts.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-white dark:bg-slate-950 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col items-center text-center space-y-4">
                <div className="p-3.5 rounded-2xl bg-pink-50 dark:bg-pink-950/40 text-pink-500 font-bold">
                  <Camera className="h-6 w-6" />
                </div>
                <h3 className="font-outfit text-xl font-bold">2. Pose & Capture</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Start the countdown! Mirror preview gives you the perfect look before it snaps 4 shots sequentially.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-white dark:bg-slate-950 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col items-center text-center space-y-4">
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 font-bold">
                  <Download className="h-6 w-6" />
                </div>
                <h3 className="font-outfit text-xl font-bold">3. Print & Share</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Apply filters, save strips to your gallery, download a high-res PNG, or scan a QR code on your phone.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner Section */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center space-y-8">
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 border border-primary/10 dark:border-primary/20 space-y-6">
            <h2 className="text-3xl md:text-4xl font-outfit font-extrabold tracking-tight">
              Ready to snap your first strip?
            </h2>
            <p className="text-slate-600 dark:text-slate-350 max-w-xl mx-auto text-sm md:text-base">
              Get the photoism booth experience in your browser. Fully optimized for both phone cameras and webcams.
            </p>
            <div className="flex justify-center">
              <Link
                href="/photobooth"
                className="inline-flex items-center gap-2 py-3.5 px-8 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-md shadow-primary/15 transition-all active:scale-98 cursor-pointer"
              >
                <Camera className="h-5 w-5" />
                Open Glannard Pixel Booth
              </Link>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
