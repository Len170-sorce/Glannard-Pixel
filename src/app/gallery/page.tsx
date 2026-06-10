'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Camera, Search, Filter, SortAsc, Calendar, Trash2, ExternalLink, Share2, X, ChevronLeft, ChevronRight, Copy, Check, Download } from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/shared/Footer';
import { useToast } from '@/components/shared/Toast';
import { motion, AnimatePresence } from 'framer-motion';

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

export default function GalleryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [strips, setStrips] = useState<Strip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal view states
  const [selectedStrip, setSelectedStrip] = useState<Strip | null>(null);
  const [sharingStripId, setSharingStripId] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Redirect if unauthenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/gallery');
    }
  }, [status, router]);

  // Fetch gallery items
  const fetchStrips = async () => {
    if (status !== 'authenticated') return;
    setIsLoading(true);
    try {
      const url = `/api/gallery?page=${page}&limit=12&search=${encodeURIComponent(search)}&category=${category === 'All' ? '' : category}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setStrips(data.photoStrips || []);
        setTotalPages(data.pagination?.totalPages || 1);
      }
    } catch (err) {
      console.error(err);
      showToast('Error loading gallery items.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStrips();
  }, [status, page, category]);

  // Trigger search on submit or debounce (here we fetch on enter or button click)
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchStrips();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this photo strip from your gallery?')) return;

    try {
      const res = await fetch(`/api/gallery/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStrips((prev) => prev.filter((strip) => strip.id !== id));
        showToast('Photo strip deleted successfully!', 'success');
        if (selectedStrip?.id === id) setSelectedStrip(null);
      } else {
        const data = await res.json();
        showToast(data.error || 'Failed to delete photo strip.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('An error occurred during deletion.', 'error');
    }
  };

  const handleShare = async (stripId: string) => {
    setSharingStripId(stripId);
    setShareLink(null);
    setIsCopied(false);

    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoStripId: stripId })
      });

      if (res.ok) {
        const data = await res.json();
        const link = `${window.location.origin}/share/${data.slug}`;
        setShareLink(link);
      } else {
        showToast('Failed to generate sharing link.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error creating share link.', 'error');
    }
  };

  const copyToClipboard = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setIsCopied(true);
    showToast('Link copied to clipboard!', 'success');
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-12 bg-slate-50 dark:bg-slate-900/10">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="h-10 w-10 border-4 border-primary border-t-transparent animate-spin rounded-full"></div>
            <p className="text-slate-500 font-semibold">Loading gallery...</p>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const categories = ['All', 'Classic', 'Minimalist', 'Birthday', 'Graduation', 'Friendship', 'Couple', 'Seasonal'];

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        {/* Page title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-outfit font-extrabold tracking-tight">Your Gallery</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">View, share, and manage your captured photo booth strips.</p>
        </div>

        {/* Filters and Search toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 dark:bg-slate-900/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-850">
          {/* Categories slider */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none max-w-full">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`py-1.5 px-3 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-primary text-white'
                    : 'bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search frames..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
            <button
              type="submit"
              className="py-2 px-4 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-bold transition-all cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {/* Strips Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="aspect-[1/2.5] bg-slate-100 dark:bg-slate-900 animate-pulse rounded-2xl"
              ></div>
            ))}
          </div>
        ) : strips.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {strips.map((strip) => (
              <div
                key={strip.id}
                className="group relative bg-slate-50 dark:bg-slate-900/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80 flex flex-col items-center justify-between hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700 transition-all"
              >
                <div
                  onClick={() => setSelectedStrip(strip)}
                  className="w-full aspect-[1/2.5] overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800 relative cursor-pointer"
                >
                  <img
                    src={strip.imageUrl}
                    alt={`Photo strip ${strip.id}`}
                    className="w-full h-full object-cover transition-transform group-hover:scale-[1.01] duration-300"
                  />
                  {/* Hover Overlay HUD */}
                  <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedStrip(strip);
                      }}
                      className="p-2.5 rounded-full bg-white text-slate-800 hover:bg-slate-100 shadow-lg"
                      title="Enlarge Strip"
                    >
                      <ExternalLink className="h-4.5 w-4.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(strip.id);
                      }}
                      className="p-2.5 rounded-full bg-primary text-white hover:bg-primary-dark shadow-lg"
                      title="Share Strip"
                    >
                      <Share2 className="h-4.5 w-4.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(strip.id);
                      }}
                      className="p-2.5 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-lg"
                      title="Delete Strip"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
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
          <div className="bg-slate-50 dark:bg-slate-900/10 border-2 border-dashed border-slate-200 dark:border-slate-800 p-16 text-center rounded-3xl flex flex-col items-center gap-4">
            <Camera className="h-12 w-12 text-slate-300" />
            <div>
              <h3 className="text-lg font-bold">No photo strips found</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {search || category !== 'All' ? 'Try adjusting your search filters.' : 'Launch the photo booth to snap some poses!'}
              </p>
            </div>
            {(!search && category === 'All') && (
              <button
                onClick={() => router.push('/photobooth')}
                className="py-2.5 px-6 bg-primary hover:bg-primary-dark text-white font-bold rounded-xl text-sm transition-all"
              >
                Launch Photo Booth
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 pt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-slate-500">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 disabled:opacity-50 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* MODAL 1: PREVIEW */}
        <AnimatePresence>
          {selectedStrip && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedStrip(null)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-slate-950 p-6 rounded-3xl max-w-sm w-full border border-slate-200 dark:border-slate-800/80 shadow-2xl relative flex flex-col items-center gap-4"
              >
                <button
                  onClick={() => setSelectedStrip(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="max-w-[220px] w-full mt-2">
                  <img
                    src={selectedStrip.imageUrl}
                    alt="Enlarged photo strip"
                    className="w-full h-auto rounded-lg shadow-md"
                  />
                </div>

                <div className="w-full flex gap-2 pt-2">
                  <a
                    href={selectedStrip.imageUrl}
                    download={`glannard-pixel-strip-${selectedStrip.id}.png`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-850 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    Download PNG
                  </a>
                  <button
                    onClick={() => {
                      handleShare(selectedStrip.id);
                    }}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  <button
                    onClick={() => handleDelete(selectedStrip.id)}
                    className="p-2.5 rounded-xl border border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-900/35 dark:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL 2: SHARING POPUP */}
        <AnimatePresence>
          {sharingStripId && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSharingStripId(null)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white dark:bg-slate-950 p-6 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800/80 shadow-2xl relative space-y-4"
              >
                <button
                  onClick={() => setSharingStripId(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold">Share Photo Strip</h3>
                  <p className="text-xs text-slate-400">Generate a public link so anyone can view and download your strip.</p>
                </div>

                {shareLink ? (
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={shareLink}
                        className="bg-slate-50 dark:bg-slate-900/60 text-xs border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl flex-1 focus:outline-none"
                      />
                      <button
                        onClick={copyToClipboard}
                        className="py-2.5 px-4 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary-dark transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {isCopied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-xl text-center font-semibold">
                      Anyone with this link can view this strip online.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2 py-4">
                    <div className="h-6 w-6 border-2 border-primary border-t-transparent animate-spin rounded-full"></div>
                    <span className="text-xs text-slate-450 font-semibold">Generating link...</span>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </>
  );
}
