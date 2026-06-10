import Link from 'next/link';
import { Camera, Code, Globe, Share2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400 py-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Tagline */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-outfit text-xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
              <div className="p-1 rounded-md bg-primary text-white">
                <Camera className="h-4 w-4" />
              </div>
              <span>Glannard Pixel</span>
            </Link>
            <p className="mt-4 text-sm max-w-xs leading-relaxed">
              Capture Every Pixel of Every Memory. Recreate the nostalgic, fun-filled Korean self-photo booth experience anytime, anywhere.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Features</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/photobooth" className="hover:text-primary transition-colors">
                  Photo Booth Camera
                </Link>
              </li>
              <li>
                <Link href="/photobooth" className="hover:text-primary transition-colors">
                  Frames Selection
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-primary transition-colors">
                  Strips Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Brand Taglines / Socials */}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Connect</h3>
            <div className="mt-4 flex gap-4">
              <a href="#" className="p-2 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-primary transition-all" title="Website">
                <Globe className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-primary transition-all" title="Share">
                <Share2 className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-primary transition-all" title="Developer Code">
                <Code className="h-4 w-4" />
              </a>
            </div>
            <p className="mt-4 text-xs italic">
              "Snap. Smile. Remember."
            </p>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs">
          <p>© {new Date().getFullYear()} Glannard Pixel. All rights reserved.</p>
          <div className="mt-4 sm:mt-0 flex gap-6">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
