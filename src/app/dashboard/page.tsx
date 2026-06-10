'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Camera, Calendar, Image as ImageIcon, Heart, ArrowRight, Trash2, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/shared/Footer';
import { useToast } from '@/components/shared/Toast';

interface Strip {
  id: string;
  imageUrl: string;
  createdAt: string;
  frame: {
    id: string;
    name: string;
    category: string;
  };
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [recentStrips, setRecentStrips] = useState<Strip[]>([]);
  const [stats, setStats] = useState({ total: 0, favoriteFrame: 'Classic Black' });
  const [isLoading, setIsLoading] = useState(true);

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/dashboard');
    }
  }, [status, router]);

  // Fetch recent strips & stats
  useEffect(() => {
    if (status === 'authenticated') {
      const fetchDashboardData = async () => {
        try {
          const res = await fetch('/api/gallery?limit=4');
          if (res.ok) {
            const data = await res.json();
            setRecentStrips(data.photoStrips || []);
            
            // Calculate stats
            const totalCount = data.pagination?.total || 0;
            
            // Find most used frame
            const frameCounts: Record<string, number> = {};
            data.photoStrips.forEach((s: Strip) => {
              const name = s.frame?.name || 'Classic Black';
              frameCounts[name] = (frameCounts[name] || 0) + 1;
            });
            let favorite = 'Classic Black';
            let max = 0;
            Object.entries(frameCounts).forEach(([name, count]) => {
              if (count > max) {
                max = count;
                favorite = name;
              }
            });

            setStats({
              total: totalCount,
              favoriteFrame: favorite
            });
          }
        } catch (err) {
          console.error('Failed to load dashboard data:', err);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchDashboardData();
    }
  }, [status]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this photo strip?')) return;

    try {
      const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setRecentStrips((prev) => prev.filter((strip) => strip.id !== id));
        setStats((prev) => ({ ...prev, total: Math.max(0, prev.total - 1) }));
        showToast('Photo strip deleted successfully!', 'success');
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete photo strip.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('An error occurred while deleting.', 'error');
    }
  };

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-12 bg-slate-50 dark:bg-slate-900/10">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent animate-spin rounded-full"></div>
            <p className="text-slate-500 font-semibold">Loading dashboard...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const joinDate = session?.user ? new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '';

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Welcome Header */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 p-8 rounded-3xl border border-primary/5 dark:border-primary/15">
          <div className="space-y-2">
            <h1 className="text-3xl font-outfit font-extrabold tracking-tight">
              Hello, {session?.user?.name || 'Friend'}!
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Capture new pixels or review your framed memories.
            </p>
          </div>
          <div>
            <Link
              href="/photobooth"
              className="flex items-center gap-2 py-3 px-6 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-md shadow-primary/10 hover:shadow-lg hover:shadow-primary/20 active:scale-98 transition-all cursor-pointer"
            >
              <Camera className="h-5 w-5" />
              Launch Photo Booth
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Stat 1 */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500">
              <ImageIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-black">{isLoading ? '...' : stats.total}</div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Strips Saved</div>
            </div>
          </div>

          {/* Stat 2 */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-xl bg-pink-50 dark:bg-pink-950/40 text-pink-500">
              <Heart className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-black truncate">{isLoading ? '...' : stats.favoriteFrame}</div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Favorite Frame</div>
            </div>
          </div>

          {/* Stat 3 */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex items-center gap-4">
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <div className="text-lg font-black">{joinDate}</div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Member Since</div>
            </div>
          </div>
        </section>

        {/* Recent Photo Strips */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-outfit font-extrabold tracking-tight">Recent Photo Strips</h2>
            {recentStrips.length > 0 && (
              <Link
                href="/gallery"
                className="text-sm font-bold text-primary hover:underline flex items-center gap-1"
              >
                View Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="aspect-[1/2.5] bg-slate-100 dark:bg-slate-900 animate-pulse rounded-2xl"
                ></div>
              ))}
            </div>
          ) : recentStrips.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {recentStrips.map((strip) => (
                <div
                  key={strip.id}
                  className="group relative bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm flex flex-col items-center justify-between hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all"
                >
                  <div className="w-full aspect-[1/2.5] overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800 relative">
                    <img
                      src={strip.imageUrl}
                      alt={`Photo strip ${strip.id}`}
                      className="w-full h-full object-cover transition-transform group-hover:scale-102 duration-300"
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <a
                        href={strip.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-full bg-white text-slate-800 hover:bg-slate-100 shadow-lg cursor-pointer"
                        title="Open Image"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        onClick={() => handleDelete(strip.id)}
                        className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-lg cursor-pointer"
                        title="Delete Strip"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="w-full mt-3 text-center">
                    <p className="text-xs font-bold truncate">{strip.frame?.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(strip.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-900/10 border-2 border-dashed border-slate-200 dark:border-slate-800 p-12 text-center rounded-3xl flex flex-col items-center gap-4">
              <Camera className="h-12 w-12 text-slate-400 animate-pulse" />
              <div>
                <h3 className="text-lg font-bold">No photo strips yet</h3>
                <p className="text-sm text-slate-500 dark:text-slate-450 mt-1">
                  Launch the photo booth and snap some poses!
                </p>
              </div>
              <Link
                href="/photobooth"
                className="py-2.5 px-6 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl text-sm transition-all"
              >
                Snap Your First Photo Strip
              </Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
