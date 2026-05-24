import React, { useEffect, useRef } from "react";
import { Search, Mic, Sparkles } from "lucide-react";
import gsap from "gsap";

const HeroSection = () => {
  const headingRef = useRef(null);
  const subHeadingRef = useRef(null);
  const searchRef = useRef(null);
  const floatingRef = useRef([]);

  useEffect(() => {
    gsap.fromTo(
      headingRef.current,
      {
        y: 80,
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power4.out",
      }
    );

    gsap.fromTo(
      subHeadingRef.current,
      {
        y: 40,
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        delay: 0.3,
        duration: 1,
        ease: "power4.out",
      }
    );

    gsap.fromTo(
      searchRef.current,
      {
        scale: 0.8,
        opacity: 0,
      },
      {
        scale: 1,
        opacity: 1,
        delay: 0.6,
        duration: 1,
        ease: "elastic.out(1,0.6)",
      }
    );

    floatingRef.current.forEach((item, index) => {
      gsap.to(item, {
        y: index % 2 === 0 ? -20 : 20,
        duration: 3 + index,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });
  }, []);

  return (
    <section className="relative overflow-hidden min-h-screen bg-[#3D2CFF] flex items-center justify-center px-4">
      
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.18),transparent_60%)]" />

      {/* Rays */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute w-[150%] h-[150%] bg-[conic-gradient(from_0deg,transparent,rgba(255,255,255,0.08),transparent)] animate-spin-slow top-[-25%] left-[-25%]" />
      </div>

      {/* Floating Elements */}
      <div
        ref={(el) => (floatingRef.current[0] = el)}
        className="absolute top-16 left-10 hidden md:block"
      >
        <div className="w-28 h-28 rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 rotate-12 shadow-2xl" />
      </div>

      <div
        ref={(el) => (floatingRef.current[1] = el)}
        className="absolute bottom-16 right-10 hidden md:block"
      >
        <div className="w-36 h-36 rounded-full bg-pink-400/20 blur-2xl" />
      </div>

      <div
        ref={(el) => (floatingRef.current[2] = el)}
        className="absolute top-40 right-20 hidden lg:block"
      >
        <div className="w-20 h-20 bg-green-400/20 rounded-full blur-xl" />
      </div>

      {/* Small Decorative Icons */}
      <div className="absolute top-32 right-1/4 text-white/50 animate-pulse">
        ✦
      </div>

      <div className="absolute bottom-40 left-20 text-white/40 text-3xl">
        +
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-5xl mx-auto text-center">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-white text-sm mb-8">
          <Sparkles size={16} />
          BazaarChowk Price Intelligence
        </div>

        {/* Heading */}
        <h1
          ref={headingRef}
          className="text-5xl md:text-7xl font-extrabold leading-tight text-white"
        >
          Find <span className="text-green-400">Real Deals</span>
          <br />
          Skip the Fake Ones
        </h1>

        {/* Subheading */}
        <p
          ref={subHeadingRef}
          className="mt-6 text-lg md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed"
        >
          Compare prices across Blinkit, Zepto, Instamart & more.
          Track genuine discounts and shop smarter every day.
        </p>

        {/* Search Bar */}
        <div
          ref={searchRef}
          className="mt-12 flex flex-col sm:flex-row items-center bg-white rounded-full p-2 max-w-4xl mx-auto shadow-2xl"
        >
          <div className="flex items-center flex-1 w-full px-4">
            <Search className="text-gray-500" size={22} />

            <input
              type="text"
              placeholder="Paste product link or search product..."
              className="w-full px-4 py-4 outline-none text-gray-700 bg-transparent text-sm md:text-base"
            />

            <button className="text-gray-500 hover:text-black transition">
              <Mic size={22} />
            </button>
          </div>

          <button className="w-full sm:w-auto mt-3 sm:mt-0 bg-[#4A3AFF] hover:bg-[#3525ff] transition-all duration-300 text-white px-10 py-4 rounded-full font-semibold text-lg shadow-lg">
            Search
          </button>
        </div>

        {/* Bottom Stats */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-white/70">
          <div className="bg-white/10 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl">
            🔥 10K+ Products Tracked
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl">
            ⚡ Real-time Price Alerts
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl">
            🛒 Multi-store Comparison
          </div>
        </div>
      </div>

      {/* Gradient Bottom Blur */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/20 to-transparent" />
    </section>
  );
};

export default HeroSection;