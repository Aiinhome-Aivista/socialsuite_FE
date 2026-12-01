import { useEffect, useState, useRef } from "react";
import { Star, TrendingUp, Heart, MessageCircle, Facebook, Twitter, Instagram, Linkedin, Timer, Pin, BarChart2, ThumbsUp, MessageSquare, Share2 } from "lucide-react";
import humanHandPhone from "../human_hand_phone.png";

const PinterestIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.08 3.16 9.42 7.63 11.16-.1-.95-.2-2.4.04-3.43.22-.93 1.4-5.93 1.4-5.93s-.36-.72-.36-1.77c0-1.66.96-2.9 2.17-2.9 1.02 0 1.51.77 1.51 1.69 0 1.03-.65 2.56-.99 3.98-.28 1.19.6 2.16 1.77 2.16 2.12 0 3.76-2.24 3.76-5.47 0-2.86-2.06-4.86-5-4.86-3.4 0-5.4 2.56-5.4 5.2 0 1.03.4 2.14.9 2.74.1.12.11.23.08.35-.09.38-.3 1.23-.34 1.4-.06.23-.19.28-.43.17-1.6-.74-2.6-3.08-2.6-4.96 0-4.04 2.94-7.75 8.47-7.75 4.45 0 7.9 3.17 7.9 7.4 0 4.42-2.79 7.98-6.66 7.98-1.3 0-2.52-.67-2.94-1.47l-.8 3.06c-.29 1.12-1.08 2.52-1.6 3.37C8.91 23.77 10.42 24 12 24c6.63 0 12-5.37 12-12S18.63 0 12 0z" />
  </svg>
);

const TiktokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.81-.8-3.89-1.8-.16-.15-.31-.31-.46-.47-.03 1.94-.01 3.89-.02 5.83 0 1.63-.33 3.32-1.3 4.67-1.12 1.57-2.99 2.59-4.93 2.74-2.12.18-4.38-.56-5.74-2.23-1.45-1.74-1.74-4.32-1-6.42.66-1.92 2.37-3.48 4.39-3.9 1.02-.21 2.09-.11 3.08.18v4.09c-.61-.26-1.32-.34-1.96-.2-.93.18-1.73.95-1.91 1.88-.26 1.16.42 2.45 1.55 2.78.85.26 1.86.06 2.47-.58.55-.54.69-1.36.68-2.11.02-3.83 0-7.66.01-11.49z" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const ThreadsIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 192 192" className={className} fill="currentColor">
    <path d="M141.537 88.9883C140.71 88.5919 139.87 88.2104 139.019 87.8451C137.537 60.5382 122.616 44.905 97.5619 44.745C97.4484 44.7443 97.3355 44.7443 97.222 44.7443C82.2364 44.7443 69.7731 51.1409 62.102 62.7807L75.881 72.2328C81.6116 63.5383 90.6052 61.6848 97.2286 61.6848C97.3051 61.6848 97.3819 61.6848 97.4576 61.6855C105.707 61.7381 111.932 64.1366 115.961 68.814C118.893 72.2193 120.854 76.925 121.825 82.8638C114.511 81.6207 106.601 81.2385 98.145 81.7233C74.3247 83.0954 59.0111 96.9879 60.0396 116.292C60.5615 126.084 65.4397 134.508 73.775 140.011C80.8224 144.663 89.899 146.938 99.3323 146.423C111.79 145.74 121.563 140.987 128.381 132.296C133.559 125.696 136.834 117.143 138.28 106.366C144.217 109.949 148.617 114.664 151.047 120.332C155.179 129.967 155.42 145.8 142.501 158.708C131.182 170.016 117.576 174.908 97.0135 175.059C74.2042 174.89 56.9538 167.575 45.7381 153.317C35.2355 139.966 29.8077 120.682 29.6052 96C29.8077 71.3178 35.2355 52.0336 45.7381 38.6827C56.9538 24.4249 74.2039 17.11 97.0132 16.9405C119.988 17.1113 137.539 24.4614 149.184 38.788C154.894 45.8136 159.199 54.6488 162.037 64.9503L178.184 60.6422C174.744 47.9622 169.331 37.0357 161.965 27.974C147.036 9.60668 125.202 0.195148 97.0695 0H96.9569C68.8816 0.19447 47.2921 9.6418 32.7883 28.0793C19.8819 44.4864 13.2244 67.3157 13.0007 95.9325L13 96L13.0007 96.0675C13.2244 124.684 19.8819 147.514 32.7883 163.921C47.2921 182.358 68.8816 191.806 96.9569 192H97.0695C122.03 191.827 139.624 185.292 154.118 170.811C173.081 151.866 172.51 128.119 166.26 113.541C161.776 103.087 153.227 94.5962 141.537 88.9883ZM98.4405 129.507C88.0005 130.095 77.1544 125.409 76.6196 115.372C76.2232 107.93 81.9158 99.626 99.0812 98.6368C101.047 98.5234 102.976 98.468 104.871 98.468C111.106 98.468 116.939 99.0737 122.242 100.233C120.264 124.935 108.662 128.946 98.4405 129.507Z" />
  </svg>
);

/**
 * HeroShowcase
 * Drop this in just below the <nav> in Landing.tsx, above (or in place of)
 * the existing text hero block.
 *
 * Structure mirrors the reference video:
 *  - giant background wordmark ("SOCIAL / MEDIA")
 *  - center phone mockup whose screen auto-cycles through app states
 *  - floating notification cards scattered around the phone, each with
 *    a slow independent float animation
 */

function SafeVideo({ src, fallbackImg, className }: { src: string; fallbackImg?: string; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    const attemptPlay = () => {
      video.play()
        .then(() => console.log("SafeVideo successfully playing:", src))
        .catch((err) => console.warn("SafeVideo autoplay failed/blocked:", src, err));
    };

    const handleError = (e: any) => {
      console.error("SafeVideo element error loading source:", src, e);
      setHasError(true);
    };

    video.addEventListener("error", handleError);
    attemptPlay();

    const interactionEvents = ["click", "touchstart", "scroll", "mousemove"];
    const handler = () => {
      attemptPlay();
      interactionEvents.forEach(event => document.removeEventListener(event, handler));
    };

    interactionEvents.forEach(event => document.addEventListener(event, handler));

    return () => {
      video.removeEventListener("error", handleError);
      interactionEvents.forEach(event => document.removeEventListener(event, handler));
    };
  }, [src]);

  if (hasError && fallbackImg) {
    return (
      <img
        src={fallbackImg}
        className={`${className} object-cover`}
        alt="Fallback preview"
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay
      loop
      muted
      playsInline
      className={className}
    />
  );
}

const SCREENS = [
  {
    key: "instagram",
    render: (timeActive: number) => {
      const isLiked = timeActive > 1500;
      const showHeartPop = timeActive > 1500 && timeActive < 2500;
      return (
        <div className="flex h-full flex-col text-left font-sans bg-white select-none">
          {/* Instagram Header */}
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-gray-100 bg-white z-10 shrink-0">
            <div className="flex items-center gap-1.5">
              <div className="h-6 w-6 rounded-full bg-gradient-to-tr from-yellow-500 via-red-500 to-purple-600 p-[1px]">
                <div className="h-full w-full rounded-full bg-white flex items-center justify-center p-[1px]">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80" className="h-full w-full rounded-full object-cover" />
                </div>
              </div>
              <span className="text-[10px] font-bold text-gray-900">amelia_vlogs</span>
            </div>
            <span className="text-gray-400 text-xs font-bold">•••</span>
          </div>
          {/* Scrollable Feed */}
          <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-4 bg-white">
            {/* Post 1 */}
            <div className="flex flex-col relative bg-white">
              <div className="h-40 w-full relative flex items-center justify-center bg-gray-100 overflow-hidden">
                <SafeVideo
                  src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/head-pose-face-detection-female.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=480&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {showHeartPop && (
                  <Heart className="h-14 w-14 text-white fill-white drop-shadow-lg animate-heart-pop absolute z-10" />
                )}
              </div>
              <div className="p-2 flex flex-col gap-1 bg-white">
                <div className="flex items-center gap-2.5 text-gray-700">
                  <Heart
                    className={`h-4.5 w-4.5 transition-all duration-300 ${isLiked ? "text-rose-500 fill-rose-500 scale-110" : "hover:text-red-500 cursor-pointer"
                      }`}
                  />
                  <MessageCircle className="h-4.5 w-4.5" />
                </div>
                <p className="text-[9px] font-bold text-gray-900">
                  Liked by {isLiked ? "1,205" : "1,204"} users
                </p>
                <p className="text-[8.5px] leading-tight text-gray-800">
                  <span className="font-bold mr-1">amelia_vlogs</span>
                  Mirror selfie aesthetic values. Unleash your brand power with automated scheduling. 🚀
                </p>
                {timeActive > 3000 && (
                  <p className="text-[8.5px] leading-tight text-gray-800 animate-in fade-in slide-in-from-bottom-2 duration-500 mt-1">
                    <span className="font-bold mr-1">sarah_j</span>
                    Love this automated scheduler, so clean! 😍
                  </p>
                )}
              </div>
            </div>
            {/* Post 2 */}
            <div className="flex flex-col border-t border-gray-100 pt-2 bg-white">
              <div className="flex items-center gap-1.5 px-2 pb-1.5 bg-white">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" className="h-5 w-5 rounded-full object-cover" />
                <span className="text-[9px] font-bold text-gray-900">coffeelover_est</span>
              </div>
              <div className="h-40 w-full relative bg-gray-100 overflow-hidden">
                <SafeVideo
                  src="https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/guadeloupe.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1498804103079-a6351b050096?w=480&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <div className="p-2 flex flex-col gap-1 bg-white">
                <div className="flex items-center gap-2.5 text-gray-700">
                  <Heart className="h-4.5 w-4.5" />
                  <MessageCircle className="h-4.5 w-4.5" />
                </div>
                <p className="text-[9px] font-bold text-gray-900">Liked by 842 users</p>
                <p className="text-[8.5px] leading-tight text-gray-800">
                  <span className="font-bold mr-1">coffeelover_est</span>
                  Track all growth parameters in one single screen.
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    key: "twitter",
    render: (timeActive: number) => (
      <div className="flex h-full flex-col text-left font-sans bg-[#0f1419] text-white select-none">
        {/* Twitter Header */}
        <div className="p-2.5 border-b border-neutral-800 bg-[#0f1419] z-10 font-bold text-xs shrink-0">Home</div>
        {/* Scrollable Tweets */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-2.5 flex flex-col gap-4 bg-[#0f1419]">
          {/* Tweet 1 */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 mb-1.5 bg-[#0f1419]">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80" className="h-7 w-7 rounded-full object-cover" />
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5">
                  <span className="text-[9.5px] font-bold leading-none">Marcus Chen</span>
                  <img src="/favicon.png" alt="" className="h-3 w-3 rounded-sm object-cover" />
                </div>
                <span className="text-[8.5px] text-gray-500 leading-none">@marcus_codes</span>
              </div>
            </div>
            <p className="text-[9.5px] leading-snug mb-2 font-normal text-gray-100">
              Simplify your social workflow. Schedule, analyze, and engage with your audience from a single intuitive dashboard. 📈✨
            </p>
            <div className="rounded-xl overflow-hidden border border-neutral-800 flex flex-col h-32 relative bg-neutral-900">
              <SafeVideo
                src="https://vjs.zencdn.net/v/oceans.mp4"
                fallbackImg="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=480&auto=format&fit=crop&q=80"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-neutral-900/90 border-t border-neutral-800 backdrop-blur-sm z-10">
                <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">socialsuite.com</p>
                <p className="text-[8.5px] font-bold text-white truncate">Start your free trial today</p>
              </div>
            </div>
          </div>
          {/* Tweet 2 */}
          <div className="flex flex-col border-t border-neutral-800 pt-3 bg-[#0f1419]">
            <div className="flex items-center gap-1.5 mb-1.5 bg-[#0f1419]">
              <img src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80" className="h-7 w-7 rounded-full object-cover" />
              <div className="flex flex-col">
                <div className="flex items-center gap-0.5">
                  <span className="text-[9.5px] font-bold leading-none">Sarah Jenkins</span>
                </div>
                <span className="text-[8.5px] text-gray-500 leading-none">@sarah_j</span>
              </div>
            </div>
            <p className="text-[9.5px] leading-snug text-gray-100">
              Stop context switching. Connect all platforms under 2 minutes. 🛠️
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "facebook",
    render: (timeActive: number) => (
      <div className="flex h-full flex-col text-left font-sans bg-white text-gray-900 select-none">
        {/* Facebook Header */}
        <div className="flex items-center gap-1.5 p-2 border-b border-gray-100 bg-white z-10 shrink-0">
          <img src="https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80" className="h-7 w-7 rounded-full object-cover" />
          <div className="flex flex-col">
            <span className="text-[9.5px] font-bold leading-none text-gray-900">Alex Rivera</span>
            <span className="text-[8px] text-gray-500 leading-none mt-0.5">Sponsored • 🌐</span>
          </div>
        </div>
        {/* Feed */}
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-4 bg-white">
          {/* Post 1 */}
          <div className="flex flex-col bg-white">
            <p className="text-[9px] px-2 py-1.5 leading-snug text-gray-800">
              Reach more customers with target Facebook and Instagram ad campaigns. Tracking analytics included!
            </p>
            <div className="h-36 w-full relative bg-gray-100 overflow-hidden">
              <SafeVideo
                src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/car-detection.mp4"
                fallbackImg="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=480&auto=format&fit=crop&q=80"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            {/* FB Actions Bar */}
            <div className="flex items-center justify-between border-t border-gray-100 px-3 py-1.5 text-gray-500 text-[8.5px] bg-white">
              <div className={`flex items-center gap-1 cursor-pointer transition-colors duration-300 ${timeActive > 1500 ? "text-blue-600 font-bold" : "hover:text-gray-800"}`}>
                <ThumbsUp className="h-3 w-3" />
                <span>Like</span>
              </div>
              <div className={`flex items-center gap-1 transition-colors duration-300 ${timeActive > 3000 ? "text-blue-600 font-bold" : ""}`}>
                <MessageSquare className="h-3 w-3" />
                <span>Comment</span>
              </div>
              <div className="flex items-center gap-1">
                <Share2 className="h-3 w-3" />
                <span>Share</span>
              </div>
            </div>

            {/* Facebook Comments Area */}
            <div className="px-2.5 py-1.5 bg-gray-50 border-t border-gray-100 flex flex-col gap-1">
              <div className="flex items-center justify-between text-[7.5px] text-gray-500 font-bold">
                <span>{timeActive > 1500 ? "1 Like" : "0 Likes"}</span>
                <span>{timeActive > 3000 ? "1 Comment" : "0 Comments"}</span>
              </div>

              {timeActive > 3000 && (
                <div className="flex gap-1.5 items-start mt-1 p-1 bg-white rounded-lg border border-gray-200 animate-in fade-in slide-in-from-bottom-2 duration-500 text-left">
                  <div className="h-4.5 w-4.5 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white text-[7px] shrink-0">SJ</div>
                  <div className="flex flex-col text-[8px] leading-tight">
                    <span className="font-bold text-gray-900">Sarah Jenkins</span>
                    <span className="text-gray-700 mt-0.5">This tool is a lifesaver! Saved me 4 hours this week. 🔥</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-2 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <div className="max-w-[70%]">
                <p className="text-[8px] text-gray-500 uppercase tracking-wide">socialsuite.com</p>
                <p className="text-[9px] font-bold text-gray-900 truncate">Grow your audience today</p>
              </div>
              <span className="text-[8.5px] font-bold text-white bg-blue-600 px-2 py-1 rounded">Book Now</span>
            </div>
          </div>
          {/* Post 2 */}
          <div className="flex flex-col border-t border-gray-100 pt-2 bg-white">
            <div className="flex items-center gap-1.5 px-2 pb-1.5 bg-white">
              <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80" className="h-6 w-6 rounded-full object-cover" />
              <span className="text-[9px] font-bold text-gray-900">GrowthCorp Analytics</span>
            </div>
            <p className="text-[9px] px-2 pb-1.5 leading-snug text-gray-800">
              Save hours of work every single week. Automate your posts.
            </p>
            <div className="h-32 w-full relative bg-gray-100 overflow-hidden">
              <SafeVideo
                src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/classroom.mp4"
                fallbackImg="https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=480&auto=format&fit=crop&q=80"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "linkedin",
    render: (timeActive: number) => (
      <div className="flex h-full flex-col text-left font-sans bg-gray-50 text-gray-900 select-none animate-in fade-in duration-300">
        {/* LinkedIn Header */}
        <div className="flex items-center gap-1.5 p-2 bg-white border-b border-gray-150 shrink-0">
          <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80" className="h-7 w-7 rounded-full object-cover" />
          <div className="flex flex-col">
            <span className="text-[9px] font-bold leading-none text-gray-900">Elena Rostova</span>
            <span className="text-[7.5px] text-gray-500 leading-none mt-0.5">CMO @ TechScale • Promoted</span>
          </div>
        </div>
        {/* Feed */}
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-3 bg-gray-50 p-1.5">
          {/* Post 1 */}
          <div className="flex flex-col bg-white border border-gray-200 rounded-lg p-2 pb-2.5">
            <p className="text-[8.5px] pb-1.5 leading-snug text-gray-800">
              Supercharge your brand workflow. Connect all your social networks, generate content with AI, and track deep growth analytics in one connected suite.
            </p>
            <div className="rounded-lg overflow-hidden border border-gray-200 w-full mb-1 bg-white flex flex-col h-32 relative bg-gray-100 shrink-0">
              <SafeVideo
                src="https://vjs.zencdn.net/v/oceans.mp4"
                fallbackImg="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=480&auto=format&fit=crop&q=80"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-white/90 border-t border-gray-100 z-10 backdrop-blur-sm">
                <h4 className="text-[9px] font-bold text-gray-900 leading-tight">Scale your social channels with analytics</h4>
                <span className="text-[7.5px] text-gray-500">socialsuite.com • 3 min read</span>
              </div>
            </div>
          </div>

          {/* Post 2 */}
          <div className="flex flex-col bg-white border border-gray-200 rounded-lg p-2 pb-2.5">
            <div className="flex items-center gap-1.5 pb-1.5">
              <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80" className="h-5 w-5 rounded-full object-cover shrink-0" />
              <div className="flex flex-col">
                <span className="text-[8.5px] font-bold leading-none text-gray-900">David Vance</span>
                <span className="text-[7px] text-gray-500 mt-0.5">Talent Acquisition • 1d</span>
              </div>
            </div>
            <p className="text-[8.5px] pb-1.5 leading-snug text-gray-800">
              Save up to 15 hours every single week by automating your social media queue. Focus on building, let us handle sharing. 🚀
            </p>
            <div className="rounded-lg overflow-hidden border border-gray-200 w-full bg-white flex flex-col h-28 relative bg-gray-100 shrink-0">
              <SafeVideo
                src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/classroom.mp4"
                fallbackImg="https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=480&auto=format&fit=crop&q=80"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Post 3 */}
          <div className="flex flex-col bg-white border border-gray-200 rounded-lg p-2">
            <div className="flex items-center gap-1.5 pb-1.5">
              <div className="h-5 w-5 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white text-[7px] shrink-0">SS</div>
              <div className="flex flex-col">
                <span className="text-[8.5px] font-bold leading-none text-gray-900">SocialSuite</span>
                <span className="text-[7px] text-gray-500 mt-0.5">Growth Analytics</span>
              </div>
            </div>
            <p className="text-[8px] leading-snug text-gray-800 font-bold italic">
              "We doubled our click-through rate in just 14 days of scheduling with SocialSuite." - Tech Corp Growth Team.
            </p>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: "youtube",
    render: (timeActive: number) => {
      // Progress percent cycles from 0 to 100 every 10 seconds
      const progressPercent = (timeActive / 100) % 100;
      const totalSecs = 180; // 3 minutes
      const currentSeconds = Math.floor((progressPercent / 100) * totalSecs);
      const minutes = Math.floor(currentSeconds / 60);
      const secs = currentSeconds % 60;
      const timeString = `${minutes}:${secs < 10 ? "0" : ""}${secs}`;

      return (
        <div className="flex h-full flex-col text-left font-sans bg-[#0f0f0f] text-white select-none">
          {/* YouTube Video Player Mock */}
          <div className="relative aspect-video w-full bg-black shrink-0 flex items-center justify-center overflow-hidden">
            <SafeVideo
              src="https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/echo-hereweare.mp4"
              fallbackImg="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=480&auto=format&fit=crop&q=80"
              className="absolute inset-0 h-full w-full object-cover opacity-85"
            />
            {/* Custom Indigo Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-neutral-850 z-10">
              <div
                className="h-full bg-indigo-600 transition-all duration-100"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
          {/* Scrollable recommendations & info */}
          <div className="flex-1 overflow-y-auto no-scrollbar p-2.5 flex flex-col gap-4 bg-[#0f0f0f]">
            <div>
              <h4 className="text-[9.5px] font-bold leading-snug text-gray-50 mb-1">
                Why we built SocialSuite — The developer story behind the automated workflow
              </h4>
              <div className="flex items-center justify-between text-[7.5px] text-gray-400">
                <span>14k views • 3 days ago</span>
                <span className="font-mono text-indigo-400 font-bold bg-neutral-900 px-1 rounded">
                  {timeString} / 3:00
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-y border-neutral-855 py-2 bg-[#0f0f0f]">
              <div className="flex items-center gap-1.5">
                <img src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80" className="h-5 w-5 rounded-full object-cover" />
                <div className="flex flex-col">
                  <span className="text-[8.5px] font-bold text-gray-100 leading-none">TechVibe Reviews</span>
                  <span className="text-[7px] text-gray-500 leading-none mt-0.5">
                    {timeActive > 3500 ? "12.1k subscribers" : "12.0k subscribers"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {/* Like Button */}
                <button
                  className={`flex items-center gap-1 text-[8px] font-bold px-2 py-1 rounded-full transition-all duration-300 ${timeActive > 2000
                    ? "bg-white text-black scale-105"
                    : "bg-neutral-800 text-gray-300"
                    }`}
                >
                  <ThumbsUp className="h-2.5 w-2.5" />
                  <span>{timeActive > 2000 ? "1.2k" : "1.1k"}</span>
                </button>

                {/* Subscribe Button */}
                <button
                  className={`text-[8px] font-bold px-2 py-1 rounded-full transition-all duration-300 ${timeActive > 3500
                    ? "bg-neutral-800 text-gray-400"
                    : "bg-white text-black hover:bg-gray-200"
                    }`}
                >
                  {timeActive > 3500 ? "✓ Subscribed" : "Subscribe"}
                </button>
              </div>
            </div>

            {/* Related Video Item */}
            <div className="flex gap-2">
              <div className="h-10 w-16 bg-cover bg-center rounded-md shrink-0 relative bg-neutral-900 overflow-hidden">
                <SafeVideo
                  src="https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/guadeloupe.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=480&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center">
                <p className="text-[8.5px] font-bold leading-tight line-clamp-2">How to double organic reach with scheduler</p>
                <p className="text-[7px] text-gray-500 mt-0.5">SocialSuite • 8.2k views</p>
              </div>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    key: "pinterest",
    render: (timeActive: number) => (
      <div className="flex h-full flex-col text-left font-sans bg-white text-gray-900 select-none animate-in fade-in duration-300">
        {/* Pinterest Search Header */}
        <div className="p-2 border-b border-gray-100 flex items-center gap-2 bg-white shrink-0">
          <div className="h-4.5 w-4.5 rounded-full bg-red-600 text-white flex items-center justify-center font-bold text-[7px]"><Pin className="h-2.5 w-2.5" /></div>
          <div className="flex-1 bg-gray-100 px-2 py-1 rounded-full text-[8.5px] text-gray-500">Search setups</div>
        </div>
        {/* Grid Pins */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-2 bg-white">
          <div className="grid grid-cols-2 gap-2 bg-white">
            {/* Pin 1 */}
            <div className="flex flex-col gap-1 bg-white">
              <div className="h-28 rounded-xl overflow-hidden relative bg-gray-100">
                <SafeVideo
                  src="https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/guadeloupe.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=240&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute top-1 right-1 bg-red-600 text-white text-[6px] font-extrabold px-1.5 py-0.5 rounded-full">Save</div>
              </div>
              <p className="text-[7.5px] font-bold leading-snug line-clamp-1">Cozy workspace ideas</p>
            </div>
            {/* Pin 2 */}
            <div className="flex flex-col gap-1 bg-white">
              <div className="h-28 rounded-xl overflow-hidden relative bg-gray-100">
                <SafeVideo
                  src="https://vjs.zencdn.net/v/oceans.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=240&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute top-1 right-1 bg-red-600 text-white text-[6px] font-extrabold px-1.5 py-0.5 rounded-full">Save</div>
              </div>
              <p className="text-[7.5px] font-bold leading-snug line-clamp-1">Developer aesthetic room</p>
            </div>
            {/* Pin 3 */}
            <div className="flex flex-col gap-1 bg-white">
              <div className="h-24 rounded-xl overflow-hidden relative bg-gray-100">
                <SafeVideo
                  src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/fruit-and-vegetable-detection.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=240&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute top-1 right-1 bg-red-600 text-white text-[6px] font-extrabold px-1.5 py-0.5 rounded-full">Save</div>
              </div>
              <p className="text-[7.5px] font-bold leading-snug line-clamp-1">Minimal design UI</p>
            </div>
            {/* Pin 4 */}
            <div className="flex flex-col gap-1 bg-white">
              <div className="h-28 rounded-xl overflow-hidden relative bg-gray-100">
                <SafeVideo
                  src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/car-detection.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=240&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute top-1 right-1 bg-red-600 text-white text-[6px] font-extrabold px-1.5 py-0.5 rounded-full">Save</div>
              </div>
              <p className="text-[7.5px] font-bold leading-snug line-clamp-1">Desk neon vibes</p>
            </div>
            {/* Pin 5 */}
            <div className="flex flex-col gap-1 bg-white">
              <div className="h-24 rounded-xl overflow-hidden relative bg-gray-100">
                <SafeVideo
                  src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/classroom.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=240&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute top-1 right-1 bg-red-600 text-white text-[6px] font-extrabold px-1.5 py-0.5 rounded-full">Save</div>
              </div>
              <p className="text-[7.5px] font-bold leading-snug line-clamp-1">Creative space</p>
            </div>
            {/* Pin 6 */}
            <div className="flex flex-col gap-1 bg-white">
              <div className="h-28 rounded-xl overflow-hidden relative bg-gray-100">
                <SafeVideo
                  src="https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/head-pose-face-detection-female.mp4"
                  fallbackImg="https://images.unsplash.com/photo-1472214222541-d510753a8707?w=240&auto=format&fit=crop&q=80"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute top-1 right-1 bg-red-600 text-white text-[6px] font-extrabold px-1.5 py-0.5 rounded-full">Save</div>
              </div>
              <p className="text-[7.5px] font-bold leading-snug line-clamp-1">Aesthetic setup hacks</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
];

function PhoneMock({ active }: { active: number }) {
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [timeActive, setTimeActive] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const intervalId = setInterval(() => {
      setTimeActive(Date.now() - start);
    }, 50);
    return () => clearInterval(intervalId);
  }, [active]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    // Reset scroll of inner wrapper if it exists
    const el = element.querySelector(".overflow-y-auto") as HTMLDivElement;
    if (el) {
      el.scrollTop = 0;
    }

    let frameId: number;

    const runScroll = () => {
      const outer = containerRef.current;
      if (!outer) return;
      const el = outer.querySelector(".overflow-y-auto") as HTMLDivElement;
      if (!el) {
        frameId = requestAnimationFrame(runScroll);
        return;
      }
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll > 0) {
        if (SCREENS[active].key === "pinterest") {
          el.scrollTop = 0;
        } else {
          // Hybrid scroll: Slow continuous auto-scroll when idle + landing page scroll sync
          el.scrollTop = ((Date.now() / 45) + window.scrollY * 0.35) % maxScroll;
        }
      }
      frameId = requestAnimationFrame(runScroll);
    };

    frameId = requestAnimationFrame(runScroll);
    return () => cancelAnimationFrame(frameId);
  }, [active]);

  useEffect(() => {
    const img = new Image();
    img.src = humanHandPhone;
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const height = canvas.height;
      const width = canvas.width;

      // Bottom fade out starting threshold (fade starts at 60% of image height)
      const fadeStart = height * 0.6;
      // Right-side fade (on screen) maps to canvas left side (x near 0) because of scaleX(-1)
      const horizontalFadeStart = width * 0.5;

      for (let y = 0; y < height; y++) {
        const isFadeZoneY = y > fadeStart;
        const fadeAlphaY = isFadeZoneY ? 1.0 - (y - fadeStart) / (height - fadeStart) : 1.0;

        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];

          // Key out the solid white/grey background and compression halos (RGB close & bright > 200)
          const isGreyscale = Math.abs(r - g) < 15 && Math.abs(g - b) < 15 && Math.abs(r - b) < 15;
          if (isGreyscale && r > 200) {
            data[idx + 3] = 0; // Set alpha to 0
          } else {
            // Apply horizontal fade on canvas right side (rendered right side of screen)
            const isFadeZoneX = x > width - horizontalFadeStart;
            const fadeAlphaX = isFadeZoneX ? (width - x) / horizontalFadeStart : 1.0;

            // Combine both bottom and horizontal fades
            const combinedAlpha = fadeAlphaY * fadeAlphaX;

            data[idx + 3] = Math.round(a * combinedAlpha);
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      setProcessedImage(canvas.toDataURL("image/png"));
    };
  }, []);

  const getHeaderDetails = (active: number) => {
    const key = SCREENS[active].key;
    switch (key) {
      case "instagram":
        return {
          name: "Instagram",
          icon: <Instagram className="h-2 w-2 text-pink-600 fill-transparent shrink-0" />,
        };
      case "twitter":
        return {
          name: "X.com",
          icon: <Twitter className="h-2 w-2 text-black fill-black shrink-0" />,
        };
      case "facebook":
        return {
          name: "Facebook",
          icon: <Facebook className="h-2 w-2 text-blue-600 fill-blue-600 shrink-0" />,
        };
      case "linkedin":
        return {
          name: "LinkedIn",
          icon: <Linkedin className="h-2 w-2 text-blue-800 fill-blue-800 shrink-0" />,
        };
      case "youtube":
        return {
          name: "YouTube",
          icon: <YoutubeIcon className="h-2 w-2 text-[#ff0000] shrink-0" />,
        };
      case "pinterest":
        return {
          name: "Pinterest",
          icon: <Pin className="h-2 w-2 text-rose-600 fill-rose-600 shrink-0" />,
        };
      default:
        return {
          name: "SocialSuite",
          icon: null,
        };
    }
  };

  return (
    <div className="relative z-10 mx-auto w-full h-[450px] sm:h-[650px]">
      {/* 3D Real Human Hand holding phone PNG (Processed with transparent cutout and bottom fade) */}
      <img
        src={processedImage || humanHandPhone}
        alt="Human hand holding phone"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-20"
      />

      {/* React Active Screen Content overlayed directly over the phone screen area */}
      <div
        ref={containerRef}
        className="absolute z-30 overflow-hidden bg-white p-1 pt-2.5 border border-neutral-100 shadow-inner no-scrollbar flex flex-col"
        style={{
          top: "11.2%",
          left: "26.0%",
          width: "38.5%",
          height: "65.0%",
          borderRadius: "2.0rem",
        }}
      >
        <div className="flex items-center justify-between px-1.5 pb-2 text-[9px] font-bold text-gray-400">
          <span>9:41</span>
          <div className="flex items-center gap-1">
            {getHeaderDetails(active).icon}
            <span className="text-[8px] font-bold text-gray-500 leading-none">{getHeaderDetails(active).name}</span>
          </div>
        </div>
        <div
          key={SCREENS[active].key}
          className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-3 duration-500 overflow-hidden relative h-full"
        >
          {SCREENS[active].render(timeActive)}
        </div>
      </div>
    </div>
  );
}

type Float = {
  x: number;
  y: number;
  w: number;
  delay: string;
  children: React.ReactNode;
};

const CARDS: Float[] = [
  {
    x: -160,
    y: 9,
    w: 170,
    delay: "0.1s",
    children: (
      <div className="w-[150px] sm:w-[170px] rounded-2xl bg-gradient-to-br from-[#ff0000] to-[#cc0000] text-white p-2.5 shadow-xl shadow-red-900/20 border border-transparent flex flex-col gap-1.5 text-left transition-all duration-350 hover:scale-[1.03] hover:shadow-red-900/25">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <YoutubeIcon className="h-3.5 w-3.5 text-white shrink-0" />
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-white/95">YouTube AI</span>
          </div>
          <span className="text-[7.5px] bg-white/20 text-white font-bold px-1 py-0.5 rounded">AUTO</span>
        </div>
        <div
          className="h-14 w-full rounded-lg bg-cover bg-center border border-white/10"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=240&auto=format&fit=crop&q=80')` }}
        />
        <div>
          <h4 className="text-[9.5px] font-extrabold text-white leading-tight">Chapters & Tags</h4>
          <p className="text-[8px] text-white/85 font-medium mt-0.5">Automated queue</p>
        </div>
      </div>
    ),
  },
  {
    x: 540,
    y: 7,
    w: 165,
    delay: "0.3s",
    children: (
      <div className="w-[145px] sm:w-[165px] rounded-2xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white p-2.5 shadow-xl shadow-pink-900/20 border border-transparent flex flex-col gap-1.5 text-left transition-all duration-350 hover:scale-[1.03] hover:shadow-pink-900/25">
        <div className="flex items-center gap-1">
          <Instagram className="h-3.5 w-3.5 text-white shrink-0" />
          <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-white/95">Instagram</span>
        </div>
        <div
          className="h-16 w-full rounded-lg bg-cover bg-center border border-white/10"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?w=240&auto=format&fit=crop&q=80')` }}
        />
        <div className="flex items-center justify-between text-[8px] text-white/90 font-bold">
          <span>+3.2k reach today</span>
          <span className="text-white text-[7.5px]">★ VIRAL</span>
        </div>
      </div>
    ),
  },
  {
    x: -240,
    y: 33,
    w: 150,
    delay: "0.5s",
    children: (
      <div className="w-[130px] sm:w-[150px] rounded-xl bg-gradient-to-br from-[#0077b5] to-[#005987] text-white p-2.5 shadow-lg border border-transparent text-left transition-all duration-350 hover:scale-[1.03]">
        <div className="flex items-center gap-1">
          <Linkedin className="h-3.5 w-3.5 text-white fill-white shrink-0" />
          <span className="text-[8px] font-extrabold text-white/95 uppercase">LinkedIn</span>
        </div>
        <div className="mt-1">
          <div className="text-[14px] font-black text-white tracking-tight leading-none">82% Replies</div>
          <p className="text-[7.5px] text-emerald-300 font-bold mt-0.5">✓ Lead Engine</p>
        </div>
      </div>
    ),
  },
  {
    x: -165,
    y: 56,
    w: 170,
    delay: "0.7s",
    children: (
      <div className="w-[150px] sm:w-[170px] rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white p-2.5 shadow-xl shadow-black/25 border border-transparent flex flex-col gap-1.5 text-left transition-all duration-350 hover:scale-[1.03] hover:shadow-black/35">
        <div className="flex items-center gap-1">
          <Twitter className="h-3.5 w-3.5 text-white fill-white shrink-0" />
          <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-white/95">X Threader</span>
        </div>
        <p className="text-[8.5px] text-white/90 leading-snug font-medium">
          "Auto-compose X threads with media sync & auto-link queue."
        </p>
        <div className="flex items-center justify-between text-[7.5px] text-white/85 font-bold border-t border-white/10 pt-1">
          <span className="text-emerald-400">✓ Scheduled</span>
          <span>5 Posts</span>
        </div>
      </div>
    ),
  },
  {
    x: 625,
    y: 34,
    w: 150,
    delay: "0.9s",
    children: (
      <div className="w-[130px] sm:w-[150px] rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-2.5 shadow-lg text-white text-left transition-all duration-350 hover:scale-[1.03] border border-transparent">
        <div className="flex items-center gap-1">
          <Facebook className="h-3.5 w-3.5 text-white fill-white shrink-0" />
          <span className="text-[8px] font-bold uppercase opacity-85">FB Ads</span>
        </div>
        <div className="mt-1">
          <div className="text-[14px] font-black tracking-tight leading-none">4.2x ROAS</div>
          <p className="text-[7.5px] opacity-80 mt-0.5">CTR 4.8% • Conv. +38%</p>
        </div>
      </div>
    ),
  },
  {
    x: -230,
    y: 71,
    w: 52,
    delay: "1.1s",
    children: (
      <div className="w-[45px] h-[45px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#e60023] text-white flex items-center justify-center shadow-lg transition-all duration-350 hover:scale-110 hover:shadow-red-600/25">
        <PinterestIcon className="h-5.5 w-5.5 fill-white text-white shrink-0" />
      </div>
    ),
  },
  {
    x: 540,
    y: 58,
    w: 165,
    delay: "1.3s",
    children: (
      <div className="w-[145px] sm:w-[165px] rounded-2xl bg-gradient-to-br from-[#e60023] to-[#b3001b] text-white p-2.5 shadow-xl shadow-red-900/20 border border-transparent flex flex-col gap-1.5 text-left transition-all duration-350 hover:scale-[1.03] hover:shadow-red-900/25">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <PinterestIcon className="h-3.5 w-3.5 text-white fill-white shrink-0" />
            <span className="text-[8.5px] font-extrabold uppercase tracking-wider text-white/95">Pinterest</span>
          </div>
          <span className="text-[7.5px] bg-white/20 text-white font-bold px-1 py-0.5 rounded">SYNC</span>
        </div>
        <div
          className="h-14 w-full rounded-lg bg-cover bg-center border border-white/10"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=240&auto=format&fit=crop&q=80')` }}
        />
        <div>
          <h4 className="text-[9.5px] font-extrabold text-white leading-tight">Board Automation</h4>
          <p className="text-[8px] text-white/85 font-medium mt-0.5">+820% saves</p>
        </div>
      </div>
    ),
  },
  // Standalone Brand Logo Cards:
  {
    x: -290,
    y: 6,
    w: 52,
    delay: "0.2s",
    children: (
      <div className="w-[45px] h-[45px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#0077b5] text-white flex items-center justify-center shadow-lg transition-all duration-350 hover:scale-110 hover:shadow-blue-600/20">
        <Linkedin className="h-5.5 w-5.5 fill-white text-[#0077b5] shrink-0" />
      </div>
    ),
  },
  {
    x: 435,
    y: 16,
    w: 52,
    delay: "0.4s",
    children: (
      <div className="w-[45px] h-[45px] sm:w-[52px] sm:h-[52px] rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white flex items-center justify-center shadow-lg transition-all duration-350 hover:scale-110 hover:shadow-pink-600/25">
        <Instagram className="h-5.5 w-5.5 text-white stroke-[2.5px] shrink-0" />
      </div>
    ),
  },
  {
    x: 720,
    y: 22,
    w: 52,
    delay: "0.6s",
    children: (
      <div className="w-[45px] h-[45px] sm:w-[52px] sm:h-[52px] rounded-full bg-black text-white flex items-center justify-center shadow-lg transition-all duration-350 hover:scale-110 hover:shadow-black/20">
        <Twitter className="h-5 w-5 text-white fill-white shrink-0" />
      </div>
    ),
  },
  {
    x: 460,
    y: 49,
    w: 52,
    delay: "0.8s",
    children: (
      <div className="w-[45px] h-[45px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#1877f2] text-white flex items-center justify-center shadow-lg transition-all duration-350 hover:scale-110 hover:shadow-blue-600/25">
        <Facebook className="h-5.5 w-5.5 fill-white text-[#1877f2] shrink-0" />
      </div>
    ),
  },
  {
    x: -80,
    y: 42,
    w: 52,
    delay: "1.0s",
    children: (
      <div className="w-[45px] h-[45px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#ff0000] text-white flex items-center justify-center shadow-lg transition-all duration-350 hover:scale-110 hover:shadow-red-600/25">
        <YoutubeIcon className="h-5 w-5 text-white shrink-0" />
      </div>
    ),
  },
];

export default function HeroShowcase({ isDark }: { isDark: boolean }) {
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [showcaseVisible, setShowcaseVisible] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowcaseVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    const el = document.getElementById("hero-showcase-section");
    if (el) observer.observe(el);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!showcaseVisible) {
      setMounted(false);
      return;
    }
    const timer = setTimeout(() => setMounted(true), 250);
    return () => clearTimeout(timer);
  }, [showcaseVisible]);

  useEffect(() => {
    let timerId: any;
    let lastScrollTime = 0;
    let lastScrollY = window.scrollY;

    const startTimer = () => {
      timerId = setInterval(() => {
        setActive((a) => (a + 1) % SCREENS.length);
      }, 2600);
    };

    startTimer();

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const now = Date.now();

      setScrollY(currentScrollY);

      // Bidirectional, rate-limited scroll listener
      if (now - lastScrollTime > 900 && Math.abs(currentScrollY - lastScrollY) > 5) {
        if (currentScrollY > lastScrollY) {
          setActive((a) => (a + 1) % SCREENS.length);
        } else {
          setActive((a) => (a - 1 + SCREENS.length) % SCREENS.length);
        }
        lastScrollTime = now;
      }
      lastScrollY = currentScrollY;

      // Reset the auto-cycle timer when user scrolls
      clearInterval(timerId);
      startTimer();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      clearInterval(timerId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <section id="hero-showcase-section" className={`relative isolate overflow-hidden pt-0 pb-16 sm:pt-0 sm:pb-24 transition-all duration-[800ms] ease-in-out hero-section-transition ${isDark ? "bg-gradient-to-b from-slate-950 via-rose-900/25 to-slate-950 dark-mode-active" : "bg-gradient-to-b from-white via-pink-100/60 to-pink-100/40"}`}>
      <style>{`
        @keyframes float-1 {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(0.6deg); }
        }
        @keyframes float-2 {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(-0.5deg); }
        }
        @keyframes float-3 {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-14px) rotate(0.4deg); }
        }
        @keyframes float-4 {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(-0.8deg); }
        }
        .hero-float-1 { animation: float-1 5.5s ease-in-out infinite; }
        .hero-float-2 { animation: float-2 6.8s ease-in-out infinite; }
        .hero-float-3 { animation: float-3 4.2s ease-in-out infinite; }
        .hero-float-4 { animation: float-4 5.0s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .hero-float-1, .hero-float-2, .hero-float-3, .hero-float-4 { animation: none; }
        }
        
        /* Dark Mode styles for floating cards and fallback cards */
        .hero-section-transition {
          transition: background-color 0.8s ease-in-out;
        }
        [class*="hero-float-"] > div,
        .lg\\:hidden > div > div {
          transition: background-color 0.8s ease, border-color 0.8s ease, color 0.8s ease, box-shadow 0.8s ease;
        }
        .dark-mode-active [class*="hero-float-"] > div:not(.bg-gradient-to-br),
        .dark-mode-active .lg\\:hidden > div > div:not(.bg-gradient-to-br) {
          background-color: #1e293b !important;
          border-color: #334155 !important;
          color: #f8fafc !important;
          box-shadow: 0 15px 30px -5px rgba(0, 0, 0, 0.6), 0 0 15px 3px rgba(99, 102, 241, 0.15) !important;
        }
        .dark-mode-active [class*="hero-float-"] > div .text-gray-900,
        .dark-mode-active [class*="hero-float-"] > div .text-gray-800,
        .dark-mode-active .lg\\:hidden > div > div .text-gray-900,
        .dark-mode-active .lg\\:hidden > div > div .text-gray-800 {
          color: #f8fafc !important;
        }
        .dark-mode-active [class*="hero-float-"] > div .text-gray-500,
        .dark-mode-active .lg\\:hidden > div > div .text-gray-500 {
          color: #94a3b8 !important;
        }
        .dark-mode-active .opacity-95 {
          opacity: 0.75 !important;
          transition: opacity 0.8s ease;
        }
        
        /* Hide scrollbar on phone screen */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        /* Heart pop animation for auto-like */
        @keyframes heart-pop {
          0% { transform: scale(0); opacity: 0; }
          15% { transform: scale(1.2); opacity: 0.95; }
          30% { transform: scale(1); opacity: 0.95; }
          80% { transform: scale(1); opacity: 0.95; }
          100% { transform: scale(0); opacity: 0; }
        }
        .animate-heart-pop {
          animation: heart-pop 1s ease-in-out forwards;
        }
      `}</style>

      <div className="relative mx-auto max-w-5xl px-6 flex flex-col items-center gap-0">

        <div className="relative text-center w-full select-none z-0  sm:-mt-2 mb-[-20px] sm:mb-[-40px] overflow-hidden">
          <span
            className="text-[9vw] sm:text-[8vw] font-black tracking-tighter uppercase bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 opacity-40 leading-none whitespace-nowrap inline-block"
            style={{
              transform: `scaleX(1.35) translateX(${-scrollY * 0.08}px)`,
              transformOrigin: "center",
              transition: "transform 0.15s cubic-bezier(0.1, 0.8, 0.2, 1)"
            }}
          >
            SOCIAL
          </span>
        </div>

        {/* Middle container: Pinned phone + floating cards */}
        <div className="relative z-10 w-full flex justify-center py-0 mt-[5px] sm:mt-[-15px]">
          <div className="relative w-[338px] sm:w-[488px] translate-x-[20px] sm:translate-x-[35px]">
            <PhoneMock active={active} />

            {CARDS.map((card, i) => {
              const outerStyle = mounted
                ? {
                  left: `${card.x}px`,
                  top: `${card.y}%`,
                  width: `${card.w}px`,
                  opacity: 1,
                  transform: "scale(1)",
                  transition: `all 1.2s cubic-bezier(0.16, 1, 0.3, 1) ${card.delay}`,
                }
                : {
                  left: "50%",
                  top: "35%",
                  width: `${card.w}px`,
                  opacity: 0,
                  transform: "scale(0.15) translate(-50%, -50%)",
                  transition: "all 0.4s ease-in-out",
                };

              return (
                <div
                  key={i}
                  className="absolute hidden lg:block"
                  style={outerStyle}
                >
                  <div className={`hero-float-${(i % 4) + 1}`} style={{ animationDelay: card.delay }}>
                    {card.children}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative text-center w-full select-none z-25 -mt-40 sm:-mt-120 overflow-hidden">
          <span
            className="text-[9vw] sm:text-[8vw] font-black tracking-tighter uppercase bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 opacity-95 leading-none whitespace-nowrap inline-block"
            style={{
              transform: `scaleX(1.7) translateX(${scrollY * 0.08}px)`,
              transformOrigin: "center",
              transition: "transform 0.15s cubic-bezier(0.1, 0.8, 0.2, 1)"
            }}
          >
            SUITE
          </span>
        </div>

        {/* stacked mobile fallback: horizontally scrollable snap-slider on small screens */}
        <div className="mt-8 w-full overflow-x-auto no-scrollbar flex flex-nowrap gap-4 px-6 snap-x snap-mandatory lg:hidden scroll-smooth">
          {CARDS.map((card, i) => (
            <div key={i} className="snap-center shrink-0 pb-4">
              {card.children}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
