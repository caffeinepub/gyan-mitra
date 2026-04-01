import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  ImageIcon,
  Loader2,
  Menu,
  Newspaper,
  PlayCircle,
  Search,
  Share2,
  Shield,
  Trash2,
  Upload,
  X,
  Youtube,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  useAddSocialLink,
  useCreateAdvertisement,
  useCreateMediaPost,
  useDeleteAdvertisement,
  useGetActiveAdvertisements,
  useGetAdminCredentials,
  useGetAllMediaPosts,
  useGetAllSocialLinks,
  useRemoveSocialLink,
  useUpdateAdminCredentials,
} from "./hooks/useQueries";
import type { Advertisement, MediaPost, SocialLink } from "./hooks/useQueries";

// ─── Types ────────────────────────────────────────────────────────────────────
type Page = "home" | "gallery" | "notes" | "examPapers" | "social" | "admin";
type Category = "gallery" | "notes" | "examPaper";
type PostType = "photo" | "video" | "pdf" | "notes";
type LinkType = "youtube" | "instagram";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function extractYoutubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  return match ? match[1] : null;
}

function useFadeIn() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.classList.add("visible");
        }
      },
      { threshold: 0.08 },
    );
    const items = el.querySelectorAll(".fade-item");
    for (const item of Array.from(items)) observer.observe(item);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({ page, setPage }: { page: Page; setPage: (p: Page) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const navLinks: { label: string; page: Page }[] = [
    { label: "Home", page: "home" },
    { label: "Gallery", page: "gallery" },
    { label: "Notes", page: "notes" },
    { label: "Exam Papers", page: "examPapers" },
    { label: "Social", page: "social" },
    { label: "Admin", page: "admin" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md border-b border-blue-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <button
          type="button"
          onClick={() => setPage("home")}
          data-ocid="nav.home.link"
          className="flex items-center gap-2 font-poppins font-bold text-xl shrink-0"
          style={{ color: "oklch(0.44 0.18 255)" }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={
              {
                background:
                  "linear-gradient(135deg, oklch(0.52 0.20 255), oklch(0.60 0.16 255))",
              } as React.CSSProperties
            }
          >
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="hidden sm:block">Gyan Mitra</span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.page}
              data-ocid={`nav.${link.page}.link`}
              onClick={() => setPage(link.page)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                page === link.page
                  ? "text-white"
                  : "text-foreground hover:text-blue-600 hover:bg-blue-50"
              }`}
              style={
                page === link.page
                  ? ({
                      background:
                        "linear-gradient(135deg, oklch(0.52 0.20 255), oklch(0.60 0.16 255))",
                    } as React.CSSProperties)
                  : {}
              }
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Search */}
        <div className="flex items-center gap-2 ml-auto">
          <div className="hidden md:flex items-center gap-1 border border-blue-200 rounded-full px-3 py-1.5 bg-blue-50">
            <Search className="w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              data-ocid="nav.search.input"
              className="bg-transparent text-sm outline-none w-24 text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="lg:hidden p-2 rounded-lg hover:bg-blue-50 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
          data-ocid="nav.hamburger.toggle"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-border px-4 py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <button
              type="button"
              key={link.page}
              data-ocid={`nav.mobile.${link.page}.link`}
              onClick={() => {
                setPage(link.page);
                setMenuOpen(false);
              }}
              className={`text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                page === link.page
                  ? "text-white"
                  : "text-foreground hover:bg-blue-50"
              }`}
              style={
                page === link.page
                  ? ({
                      background:
                        "linear-gradient(135deg, oklch(0.52 0.20 255), oklch(0.60 0.16 255))",
                    } as React.CSSProperties)
                  : {}
              }
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer({ setPage }: { setPage: (p: Page) => void }) {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined"
      ? encodeURIComponent(window.location.hostname)
      : "";

  return (
    <footer className="bg-navy text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 font-bold text-xl mb-3">
              <GraduationCap className="w-6 h-6 text-blue-400" />
              <span>Gyan Mitra</span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              Your trusted college knowledge partner. Access exam papers, notes,
              and study resources effortlessly.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-blue-400 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {(
                [
                  ["home", "Home"],
                  ["gallery", "Gallery"],
                  ["notes", "Notes"],
                  ["examPapers", "Exam Papers"],
                ] as [Page, string][]
              ).map(([p, label]) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => setPage(p)}
                    data-ocid={`footer.${p}.link`}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-xs uppercase tracking-wider text-blue-400 mb-4">
              Resources
            </h3>
            <ul className="space-y-2">
              {(
                [
                  ["social", "Social Links"],
                  ["admin", "Admin Panel"],
                ] as [Page, string][]
              ).map(([p, label]) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => setPage(p)}
                    data-ocid={`footer.${p}.link`}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-white/40 text-sm">
            © {year} Gyan Mitra. All rights reserved.
          </p>
          <p className="text-white/40 text-xs">
            Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Ad Carousel ──────────────────────────────────────────────────────────────
function AdCarousel() {
  const { data: ads, isLoading } = useGetActiveAdvertisements();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!ads || ads.length <= 1) return;
    const interval = setInterval(() => {
      setCurrent((c) => (c + 1) % ads.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [ads]);

  if (isLoading)
    return (
      <div
        data-ocid="home.ads.loading_state"
        className="w-full h-40 rounded-2xl"
      >
        <Skeleton className="w-full h-40 rounded-2xl" />
      </div>
    );
  if (!ads || ads.length === 0) return null;

  const ad = ads[current];

  return (
    <div className="relative overflow-hidden rounded-2xl shadow-card bg-white border border-blue-200 group">
      <a
        href={ad.linkUrl || "#"}
        target="_blank"
        rel="noopener noreferrer"
        data-ocid="home.ads.card"
        className="block"
      >
        {ad.imageUrl ? (
          <img
            src={ad.imageUrl}
            alt={ad.title}
            className="w-full h-48 md:h-64 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <div
            className="w-full h-48 md:h-64 flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.93 0.04 250), oklch(0.97 0.02 250))",
            }}
          >
            <Newspaper className="w-14 h-14 text-blue-300" />
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
          <p className="text-white font-semibold text-sm">{ad.title}</p>
          <Badge
            className="mt-1 text-xs"
            style={{
              background: "oklch(0.52 0.20 255)",
              color: "white",
              border: "none",
            }}
          >
            Advertisement
          </Badge>
        </div>
      </a>
      {ads.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setCurrent((c) => (c - 1 + ads.length) % ads.length)}
            data-ocid="home.ads.pagination_prev"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCurrent((c) => (c + 1) % ads.length)}
            data-ocid="home.ads.pagination_next"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 hover:bg-white flex items-center justify-center shadow transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 right-3 flex gap-1">
            {ads.map((a, i) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === current ? "bg-white w-4" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Media Card ───────────────────────────────────────────────────────────────
function MediaCard({ post, index }: { post: MediaPost; index: number }) {
  const url = post.fileUrl;
  const isPhoto = post.postType === "photo";
  const isVideo = post.postType === "video";
  const isPdf = post.postType === "pdf" || post.postType === "notes";

  return (
    <div
      data-ocid={`media.item.${index + 1}`}
      className="fade-item bg-white border border-blue-100 rounded-2xl overflow-hidden card-hover shadow-card flex flex-col"
    >
      {/* Thumbnail */}
      <div className="relative">
        {isPhoto && (
          <img
            src={url}
            alt={post.title}
            className="w-full h-44 object-cover"
            onError={(e) => {
              const el = e.target as HTMLImageElement;
              el.style.display = "none";
            }}
          />
        )}
        {isVideo && (
          <div className="relative w-full h-44 bg-black flex items-center justify-center">
            <video
              src={url}
              className="w-full h-full object-cover"
              preload="metadata"
              muted
            >
              <track kind="captions" />
            </video>
            <PlayCircle className="absolute w-12 h-12 text-white drop-shadow-lg" />
          </div>
        )}
        {isPdf && (
          <div
            className="w-full h-44 flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.93 0.04 250), oklch(0.97 0.02 250))",
            }}
          >
            <FileText className="w-12 h-12 text-blue-400" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2">
            {post.title}
          </h3>
          <Badge
            className="text-xs shrink-0 border-0"
            style={{
              background: "oklch(0.93 0.04 250)",
              color: "oklch(0.44 0.18 255)",
            }}
          >
            {post.category}
          </Badge>
        </div>
        {post.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {post.description}
          </p>
        )}
        <p className="text-xs text-muted-foreground mt-1">
          {formatDate(post.createdAt)}
        </p>
        <div className="mt-auto pt-3 flex items-center gap-2">
          {(isPhoto || isVideo) && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              data-ocid={`media.view.${index + 1}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <ExternalLink className="w-3 h-3" /> View
            </a>
          )}
          {isPdf && (
            <a
              href={url}
              download
              data-ocid={`media.download.${index + 1}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <Download className="w-3 h-3" /> Download
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ setPage }: { setPage: (p: Page) => void }) {
  const { data: posts, isLoading: postsLoading } = useGetAllMediaPosts();
  const fadeRef = useFadeIn();

  const recentPosts = posts?.slice(0, 6) ?? [];

  const quickLinks = [
    {
      icon: <ImageIcon className="w-6 h-6" />,
      label: "Gallery",
      desc: "Photos & Videos",
      page: "gallery" as Page,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      label: "Notes",
      desc: "Study material",
      page: "notes" as Page,
      bg: "bg-emerald-50",
      color: "text-emerald-600",
    },
    {
      icon: <FileText className="w-6 h-6" />,
      label: "Exam Papers",
      desc: "Past year papers",
      page: "examPapers" as Page,
      bg: "bg-blue-50",
      color: "text-blue-600",
    },
    {
      icon: <Share2 className="w-6 h-6" />,
      label: "Social",
      desc: "YouTube & Instagram",
      page: "social" as Page,
      bg: "bg-rose-50",
      color: "text-rose-600",
    },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden py-16 md:py-24">
        {["📚", "✏️", "🎓", "⭐", "📝", "🌟", "📖"].map((emoji, i) => (
          <span
            key={emoji}
            className="hero-watermark"
            style={{
              top: `${10 + i * 12}%`,
              left: i % 2 === 0 ? `${3 + i * 2}%` : undefined,
              right: i % 2 !== 0 ? `${3 + i * 2}%` : undefined,
              fontSize: `${3 + (i % 3)}rem`,
            }}
          >
            {emoji}
          </span>
        ))}

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-white">
              <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 mb-5">
                <GraduationCap className="w-4 h-4" />
                <span className="text-sm font-medium">
                  College Knowledge Portal
                </span>
              </div>
              <h1 className="font-poppins font-bold text-4xl md:text-5xl lg:text-6xl leading-tight mb-4">
                Your Gateway to
                <br />
                <span style={{ textShadow: "0 2px 20px rgba(0,0,0,0.2)" }}>
                  Knowledge
                </span>
              </h1>
              <p className="text-white/80 text-lg mb-8 max-w-lg">
                Access exam papers, notes, gallery, and social study resources —
                all in one premium platform.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => setPage("examPapers")}
                  data-ocid="hero.papers.button"
                  className="bg-white text-blue-600 hover:bg-white/90 font-bold px-6 pill-btn shadow-blue"
                >
                  <FileText className="w-4 h-4 mr-2" /> Exam Papers
                </Button>
                <Button
                  onClick={() => setPage("gallery")}
                  data-ocid="hero.gallery.button"
                  variant="outline"
                  className="border-white/50 text-white hover:bg-white/15 px-6 pill-btn"
                >
                  <ImageIcon className="w-4 h-4 mr-2" /> Gallery
                </Button>
              </div>
            </div>

            {/* Right: Ad Carousel */}
            <div>
              <AdCarousel />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section ref={fadeRef} className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {quickLinks.map((ql) => (
            <button
              type="button"
              key={ql.label}
              onClick={() => setPage(ql.page)}
              data-ocid={`home.quicklink.${ql.page}.button`}
              className={`fade-item flex flex-col items-center gap-3 p-5 rounded-2xl ${ql.bg} hover:shadow-md transition-all text-center`}
            >
              <div className={ql.color}>{ql.icon}</div>
              <div>
                <p className={`font-semibold text-sm ${ql.color}`}>
                  {ql.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {ql.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Recent uploads */}
        <div>
          <h2 className="font-poppins font-bold text-2xl text-foreground section-title mb-6 fade-item">
            Recent Uploads
          </h2>
          {postsLoading ? (
            <div
              data-ocid="home.recent.loading_state"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {[0, 1, 2].map((n) => (
                <Skeleton key={n} className="h-64 rounded-2xl" />
              ))}
            </div>
          ) : recentPosts.length === 0 ? (
            <div
              data-ocid="home.recent.empty_state"
              className="fade-item text-center py-16 bg-white border border-blue-100 rounded-2xl"
            >
              <BookOpen className="w-12 h-12 text-blue-200 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                No content uploaded yet. Admin can upload materials.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPosts.map((post, i) => (
                <MediaCard key={post.id} post={post} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

// ─── Gallery Page ─────────────────────────────────────────────────────────────
function GalleryPage() {
  const { data: posts, isLoading } = useGetAllMediaPosts();
  const fadeRef = useFadeIn();

  const galleryPosts = posts?.filter((p) => p.category === "gallery") ?? [];

  return (
    <main ref={fadeRef} className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8 fade-item">
        <h2 className="font-poppins font-bold text-3xl text-foreground section-title mb-2">
          Gallery
        </h2>
        <p className="text-muted-foreground text-sm">Photos and videos</p>
      </div>

      {isLoading ? (
        <div
          data-ocid="gallery.loading_state"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : galleryPosts.length === 0 ? (
        <div
          data-ocid="gallery.empty_state"
          className="fade-item text-center py-20 bg-white border border-blue-100 rounded-2xl"
        >
          <ImageIcon className="w-14 h-14 text-blue-200 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No gallery items yet. Admin can upload photos and videos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {galleryPosts.map((post, i) => (
            <MediaCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}

// ─── Notes Page ───────────────────────────────────────────────────────────────
function NotesPage() {
  const { data: posts, isLoading } = useGetAllMediaPosts();
  const fadeRef = useFadeIn();

  const notesPosts = posts?.filter((p) => p.category === "notes") ?? [];

  return (
    <main ref={fadeRef} className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8 fade-item">
        <h2 className="font-poppins font-bold text-3xl text-foreground section-title mb-2">
          Notes
        </h2>
        <p className="text-muted-foreground text-sm">
          Study notes and PDF materials
        </p>
      </div>

      {isLoading ? (
        <div
          data-ocid="notes.loading_state"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : notesPosts.length === 0 ? (
        <div
          data-ocid="notes.empty_state"
          className="fade-item text-center py-20 bg-white border border-blue-100 rounded-2xl"
        >
          <BookOpen className="w-14 h-14 text-blue-200 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No notes yet. Admin can upload study materials.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {notesPosts.map((post, i) => (
            <MediaCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}

// ─── Exam Papers Page ─────────────────────────────────────────────────────────
function ExamPapersPage() {
  const { data: posts, isLoading } = useGetAllMediaPosts();
  const fadeRef = useFadeIn();

  const examPosts = posts?.filter((p) => p.category === "examPaper") ?? [];

  return (
    <main ref={fadeRef} className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8 fade-item">
        <h2 className="font-poppins font-bold text-3xl text-foreground section-title mb-2">
          Exam Papers
        </h2>
        <p className="text-muted-foreground text-sm">
          Past year papers and sample question sets
        </p>
      </div>

      {isLoading ? (
        <div
          data-ocid="exampaper.loading_state"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : examPosts.length === 0 ? (
        <div
          data-ocid="exampaper.empty_state"
          className="fade-item text-center py-20 bg-white border border-blue-100 rounded-2xl"
        >
          <FileText className="w-14 h-14 text-blue-200 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No exam papers yet. Admin can upload PDFs.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {examPosts.map((post, i) => (
            <MediaCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}
    </main>
  );
}

// ─── Social Page ──────────────────────────────────────────────────────────────
function SocialPage() {
  const { data: links, isLoading } = useGetAllSocialLinks();
  const fadeRef = useFadeIn();

  const ytLinks = links?.filter((l) => l.linkType === "youtube") ?? [];
  const igLinks = links?.filter((l) => l.linkType === "instagram") ?? [];

  return (
    <main ref={fadeRef} className="max-w-7xl mx-auto px-4 py-10 space-y-12">
      <div className="fade-item">
        <h2 className="font-poppins font-bold text-3xl text-foreground section-title mb-2">
          Social Links
        </h2>
        <p className="text-muted-foreground text-sm">
          YouTube channels and Instagram pages shared by admin
        </p>
      </div>

      {isLoading ? (
        <div
          data-ocid="social.loading_state"
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {[0, 1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {ytLinks.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-5 fade-item">
                <Youtube className="w-5 h-5 text-red-500" />
                <h3 className="font-semibold text-lg text-foreground">
                  YouTube Channels
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ytLinks.map((link, i) => {
                  const ytId = extractYoutubeId(link.url);
                  return (
                    <div
                      key={link.id}
                      data-ocid={`social.youtube.item.${i + 1}`}
                      className="fade-item bg-white border border-blue-100 rounded-2xl overflow-hidden card-hover shadow-card"
                    >
                      {ytId ? (
                        <div className="aspect-video bg-black">
                          <iframe
                            src={`https://www.youtube.com/embed/${ytId}`}
                            title={link.label}
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                          />
                        </div>
                      ) : (
                        <div className="h-36 bg-red-50 flex items-center justify-center">
                          <Youtube className="w-12 h-12 text-red-400" />
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-center gap-2 mb-1">
                          <Youtube className="w-4 h-4 text-red-500" />
                          <h4 className="font-semibold text-sm text-foreground">
                            {link.label}
                          </h4>
                        </div>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-ocid={`social.youtube.visit.${i + 1}`}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" /> Open on YouTube
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {igLinks.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-5 fade-item">
                <i className="fa-brands fa-instagram text-pink-500 text-lg" />
                <h3 className="font-semibold text-lg text-foreground">
                  Instagram Pages
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {igLinks.map((link, i) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-ocid={`social.instagram.item.${i + 1}`}
                    className="fade-item flex items-center gap-4 p-4 bg-white border border-blue-100 rounded-2xl card-hover shadow-card"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400 flex items-center justify-center shrink-0">
                      <i className="fa-brands fa-instagram text-white text-xl" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {link.label}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {link.url}
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0 ml-auto" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {ytLinks.length === 0 && igLinks.length === 0 && (
            <div
              data-ocid="social.empty_state"
              className="fade-item text-center py-20 bg-white border border-blue-100 rounded-2xl"
            >
              <Share2 className="w-14 h-14 text-blue-200 mx-auto mb-3" />
              <p className="text-muted-foreground">
                No social links yet. Admin can add YouTube and Instagram links.
              </p>
            </div>
          )}
        </>
      )}
    </main>
  );
}

// ─── Admin Upload Form ────────────────────────────────────────────────────────
function UploadMediaForm() {
  const createPost = useCreateMediaPost();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("gallery");
  const [postType, setPostType] = useState<PostType>("photo");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title required");
      return;
    }
    if (!file) {
      toast.error("Please select a file");
      return;
    }

    try {
      await createPost.mutateAsync({
        data: { title, description, category, postType },
        file,
        onProgress: setProgress,
      });
      toast.success("Media uploaded successfully!");
      setTitle("");
      setDescription("");
      setFile(null);
      setProgress(0);
    } catch (err) {
      toast.error("Upload failed. Please try again.");
      console.error(err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-blue-100 rounded-2xl p-6 shadow-card space-y-4"
    >
      <h3 className="font-semibold text-lg text-foreground mb-2">
        Upload Media / Files
      </h3>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="upload-title"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Title *
          </label>
          <Input
            id="upload-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter title"
            data-ocid="admin.upload.title.input"
          />
        </div>
        <div>
          <label
            htmlFor="upload-category"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Category *
          </label>
          <select
            id="upload-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            data-ocid="admin.upload.category.select"
            className="w-full border border-input rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="gallery">Gallery</option>
            <option value="notes">Notes</option>
            <option value="examPaper">Exam Paper</option>
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="upload-posttype"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Post Type *
          </label>
          <select
            id="upload-posttype"
            value={postType}
            onChange={(e) => setPostType(e.target.value as PostType)}
            data-ocid="admin.upload.posttype.select"
            className="w-full border border-input rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="photo">Photo</option>
            <option value="video">Video</option>
            <option value="pdf">PDF</option>
            <option value="notes">Notes</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="upload-desc"
            className="block text-sm font-medium text-foreground mb-1"
          >
            Description
          </label>
          <Input
            id="upload-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description"
            data-ocid="admin.upload.desc.input"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-file-input"
          className="block text-sm font-medium text-foreground mb-1"
        >
          File *
        </label>
        <div
          className="border-2 border-dashed border-blue-200 rounded-xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer"
          data-ocid="admin.upload.dropzone"
        >
          <input
            type="file"
            accept="image/*,video/*,.pdf"
            onChange={handleFile}
            className="hidden"
            id="admin-file-input"
          />
          <label htmlFor="admin-file-input" className="cursor-pointer">
            <Upload className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              {file ? (
                <span className="text-blue-600 font-medium">{file.name}</span>
              ) : (
                <>
                  Click to select or drag &amp; drop. Images, Videos, PDFs
                  accepted.
                </>
              )}
            </p>
          </label>
        </div>
        {progress > 0 && progress < 100 && (
          <div className="mt-2">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Uploading...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-blue-100 rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: `${progress}%`,
                  background:
                    "linear-gradient(90deg, oklch(0.52 0.20 255), oklch(0.60 0.16 255))",
                }}
              />
            </div>
          </div>
        )}
      </div>

      <Button
        type="submit"
        disabled={createPost.isPending}
        data-ocid="admin.upload.submit_button"
        className="btn-blue px-8"
      >
        {createPost.isPending ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <Upload className="w-4 h-4 mr-2" />
        )}
        {createPost.isPending ? "Uploading..." : "Upload"}
      </Button>
    </form>
  );
}

// ─── Admin Ads Manager ────────────────────────────────────────────────────────
function AdsManager() {
  const { data: ads, isLoading } = useGetActiveAdvertisements();
  const createAd = useCreateAdvertisement();
  const deleteAd = useDeleteAdvertisement();

  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title required");
      return;
    }

    try {
      await createAd.mutateAsync({
        data: { title, linkUrl, isActive },
        file,
      });
      toast.success("Advertisement created!");
      setTitle("");
      setLinkUrl("");
      setFile(null);
      setIsActive(true);
    } catch {
      toast.error("Failed to create ad");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-blue-100 rounded-2xl p-6 shadow-card space-y-4"
      >
        <h3 className="font-semibold text-lg text-foreground">
          Create Advertisement
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ads-title"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Title *
            </label>
            <Input
              id="ads-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ad title"
              data-ocid="admin.ads.title.input"
            />
          </div>
          <div>
            <label
              htmlFor="ads-link"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Link URL
            </label>
            <Input
              id="ads-link"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              data-ocid="admin.ads.link.input"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            data-ocid="admin.ads.upload_button"
            className="text-sm"
          />
          <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              data-ocid="admin.ads.active.checkbox"
              className="rounded"
            />
            Active
          </label>
        </div>
        <Button
          type="submit"
          disabled={createAd.isPending}
          data-ocid="admin.ads.submit_button"
          className="btn-blue"
        >
          {createAd.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : null}
          Create Ad
        </Button>
      </form>

      {isLoading ? (
        <div data-ocid="admin.ads.loading_state">
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : (
        <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-card">
          <h3 className="font-semibold text-lg text-foreground mb-4">
            Active Ads ({ads?.length ?? 0})
          </h3>
          {!ads || ads.length === 0 ? (
            <p
              data-ocid="admin.ads.empty_state"
              className="text-muted-foreground text-sm text-center py-6"
            >
              No ads yet
            </p>
          ) : (
            <div className="space-y-3">
              {ads.map((ad, i) => (
                <div
                  key={ad.id}
                  data-ocid={`admin.ads.item.${i + 1}`}
                  className="flex items-center justify-between gap-4 p-3 rounded-xl border border-blue-100 hover:bg-blue-50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">
                      {ad.title}
                    </p>
                    {ad.linkUrl && (
                      <p className="text-xs text-muted-foreground truncate">
                        {ad.linkUrl}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      deleteAd.mutate({
                        id: ad.id,
                        storagePath: ad.storagePath,
                      })
                    }
                    data-ocid={`admin.ads.delete_button.${i + 1}`}
                    className="text-destructive hover:text-destructive/70 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Admin Social Links Manager ───────────────────────────────────────────────
function SocialLinksManager() {
  const { data: links, isLoading } = useGetAllSocialLinks();
  const addLink = useAddSocialLink();
  const removeLink = useRemoveSocialLink();
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [linkType, setLinkType] = useState<LinkType>("youtube");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) {
      toast.error("Label and URL required");
      return;
    }
    try {
      await addLink.mutateAsync({ linkType, url, label });
      toast.success("Social link added!");
      setLabel("");
      setUrl("");
    } catch {
      toast.error("Failed to add link");
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-blue-100 rounded-2xl p-6 shadow-card space-y-4"
      >
        <h3 className="font-semibold text-lg text-foreground">
          Add Social Link
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="social-type"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Type *
            </label>
            <select
              id="social-type"
              value={linkType}
              onChange={(e) => setLinkType(e.target.value as LinkType)}
              data-ocid="admin.social.type.select"
              className="w-full border border-input rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="youtube">YouTube</option>
              <option value="instagram">Instagram</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="social-label"
              className="block text-sm font-medium text-foreground mb-1"
            >
              Label *
            </label>
            <Input
              id="social-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Channel name"
              data-ocid="admin.social.label.input"
            />
          </div>
          <div>
            <label
              htmlFor="social-url"
              className="block text-sm font-medium text-foreground mb-1"
            >
              URL *
            </label>
            <Input
              id="social-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              data-ocid="admin.social.url.input"
            />
          </div>
        </div>
        <Button
          type="submit"
          disabled={addLink.isPending}
          data-ocid="admin.social.submit_button"
          className="btn-blue"
        >
          {addLink.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : null}
          Add Link
        </Button>
      </form>

      {isLoading ? (
        <div data-ocid="admin.social.loading_state">
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : (
        <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-card">
          <h3 className="font-semibold text-lg text-foreground mb-4">
            All Links ({links?.length ?? 0})
          </h3>
          {!links || links.length === 0 ? (
            <p
              data-ocid="admin.social.empty_state"
              className="text-muted-foreground text-sm text-center py-6"
            >
              No social links yet
            </p>
          ) : (
            <div className="space-y-3">
              {links.map((link, i) => (
                <div
                  key={link.id}
                  data-ocid={`admin.social.item.${i + 1}`}
                  className="flex items-center justify-between gap-4 p-3 rounded-xl border border-blue-100 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {link.linkType === "youtube" ? (
                      <Youtube className="w-4 h-4 text-red-500 shrink-0" />
                    ) : (
                      <i className="fa-brands fa-instagram text-pink-500 text-base shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">
                        {link.label}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {link.url}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeLink.mutate(link.id)}
                    data-ocid={`admin.social.delete_button.${i + 1}`}
                    className="text-destructive hover:text-destructive/70 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Admin Page ───────────────────────────────────────────────────────────────
function AdminPage() {
  const { data: adminCreds, isLoading: credsLoading } =
    useGetAdminCredentials();
  const updateCreds = useUpdateAdminCredentials();

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState<
    "upload" | "ads" | "social" | "credentials"
  >("upload");

  // Change credentials form
  const [curPass, setCurPass] = useState("");
  const [newUser, setNewUser] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const handleLogin = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!adminCreds) return;
      if (
        loginUser === adminCreds.username &&
        loginPass === adminCreds.password
      ) {
        setIsAdminLoggedIn(true);
        setLoginError("");
      } else {
        setLoginError("Invalid username or password.");
      }
    },
    [adminCreds, loginUser, loginPass],
  );

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminCreds) return;
    if (curPass !== adminCreds.password) {
      toast.error("Current password is incorrect");
      return;
    }
    if (!newUser.trim()) {
      toast.error("New username cannot be empty");
      return;
    }
    if (newPass.length < 3) {
      toast.error("New password must be at least 3 characters");
      return;
    }
    if (newPass !== confirmPass) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      await updateCreds.mutateAsync({
        username: newUser.trim(),
        password: newPass,
      });
      toast.success("Credentials updated successfully!");
      setCurPass("");
      setNewUser("");
      setNewPass("");
      setConfirmPass("");
    } catch {
      toast.error("Failed to update credentials");
    }
  };

  if (!isAdminLoggedIn) {
    return (
      <main className="max-w-md mx-auto px-4 py-20">
        <div
          data-ocid="admin.login.modal"
          className="bg-white border border-blue-200 rounded-3xl p-8 shadow-blue text-center"
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.52 0.20 255), oklch(0.60 0.16 255))",
            }}
          >
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-poppins font-bold text-2xl text-foreground mb-1">
            Admin Panel
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Enter your credentials to continue
          </p>

          {credsLoading ? (
            <div data-ocid="admin.login.loading_state" className="py-4">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500 mx-auto" />
              <p className="text-sm text-muted-foreground mt-2">Loading...</p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-3 text-left">
              <div>
                <label
                  htmlFor="admin-username"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Username
                </label>
                <Input
                  id="admin-username"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="admin123"
                  data-ocid="admin.login.username.input"
                  autoComplete="username"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-foreground mb-1"
                >
                  Password
                </label>
                <Input
                  id="admin-password"
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••"
                  data-ocid="admin.login.password.input"
                  autoComplete="current-password"
                />
              </div>
              {loginError && (
                <p
                  data-ocid="admin.login.error_state"
                  className="text-destructive text-sm text-center"
                >
                  {loginError}
                </p>
              )}
              <Button
                type="submit"
                data-ocid="admin.login.submit_button"
                className="w-full btn-blue mt-2"
              >
                <Shield className="w-4 h-4 mr-2" />
                Login
              </Button>
            </form>
          )}
        </div>
      </main>
    );
  }

  const tabs = [
    {
      key: "upload" as const,
      label: "Upload Media",
      icon: <Upload className="w-4 h-4" />,
    },
    {
      key: "ads" as const,
      label: "Advertisements",
      icon: <Newspaper className="w-4 h-4" />,
    },
    {
      key: "social" as const,
      label: "Social Links",
      icon: <Share2 className="w-4 h-4" />,
    },
    {
      key: "credentials" as const,
      label: "Change Credentials",
      icon: <Shield className="w-4 h-4" />,
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-poppins font-bold text-3xl text-foreground section-title mb-1">
              Admin Panel
            </h2>
            <p className="text-muted-foreground text-sm">
              Manage content, advertisements, and social links
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setIsAdminLoggedIn(false)}
            data-ocid="admin.logout.button"
            className="flex items-center gap-2 text-sm"
          >
            <Shield className="w-4 h-4" /> Logout
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {tabs.map((tab) => (
          <button
            type="button"
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            data-ocid={`admin.${tab.key}.tab`}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "text-white shadow-blue"
                : "bg-white border border-blue-100 text-foreground hover:bg-blue-50"
            }`}
            style={
              activeTab === tab.key
                ? ({
                    background:
                      "linear-gradient(135deg, oklch(0.52 0.20 255), oklch(0.60 0.16 255))",
                  } as React.CSSProperties)
                : {}
            }
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "upload" && <UploadMediaForm />}
      {activeTab === "ads" && <AdsManager />}
      {activeTab === "social" && <SocialLinksManager />}
      {activeTab === "credentials" && (
        <div className="bg-white border border-blue-100 rounded-2xl p-6 shadow-card max-w-md">
          <h3 className="font-semibold text-lg text-foreground mb-4">
            Change Credentials
          </h3>
          <form onSubmit={handleChangeCredentials} className="space-y-4">
            <div>
              <label
                htmlFor="cred-cur-pass"
                className="block text-sm font-medium text-foreground mb-1"
              >
                Current Password *
              </label>
              <Input
                id="cred-cur-pass"
                type="password"
                value={curPass}
                onChange={(e) => setCurPass(e.target.value)}
                placeholder="Current password"
                data-ocid="admin.credentials.current_password.input"
              />
            </div>
            <div>
              <label
                htmlFor="cred-new-user"
                className="block text-sm font-medium text-foreground mb-1"
              >
                New Username *
              </label>
              <Input
                id="cred-new-user"
                value={newUser}
                onChange={(e) => setNewUser(e.target.value)}
                placeholder="New username"
                data-ocid="admin.credentials.new_username.input"
              />
            </div>
            <div>
              <label
                htmlFor="cred-new-pass"
                className="block text-sm font-medium text-foreground mb-1"
              >
                New Password *
              </label>
              <Input
                id="cred-new-pass"
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="New password (min 3 chars)"
                data-ocid="admin.credentials.new_password.input"
              />
            </div>
            <div>
              <label
                htmlFor="cred-confirm-pass"
                className="block text-sm font-medium text-foreground mb-1"
              >
                Confirm Password *
              </label>
              <Input
                id="cred-confirm-pass"
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Confirm new password"
                data-ocid="admin.credentials.confirm_password.input"
              />
            </div>
            <Button
              type="submit"
              disabled={updateCreds.isPending}
              data-ocid="admin.credentials.submit_button"
              className="btn-blue w-full"
            >
              {updateCreds.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Update Credentials
            </Button>
          </form>
        </div>
      )}
    </main>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("home");

  const renderPage = () => {
    switch (page) {
      case "home":
        return <HomePage setPage={setPage} />;
      case "gallery":
        return <GalleryPage />;
      case "notes":
        return <NotesPage />;
      case "examPapers":
        return <ExamPapersPage />;
      case "social":
        return <SocialPage />;
      case "admin":
        return <AdminPage />;
      default:
        return <HomePage setPage={setPage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Toaster richColors position="top-right" />
      <Navbar page={page} setPage={setPage} />
      <div className="flex-1">{renderPage()}</div>
      <Footer setPage={setPage} />
    </div>
  );
}
