/* eslint-disable no-unused-vars */
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Palette,
  Gem,
  Hammer,
  Key,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { productAPI } from "../../utils/api";
import ProductCard from "../../components/products/ProductCard";
import { useState, useEffect, useRef, useCallback } from "react";
import banner1 from "../../assets/banner/banner1.jpeg";
import banner2 from "../../assets/banner/banner2.jpeg";
// import banner3 from "../../assets/banner/Banner3.jpeg";
import banner3 from "../../assets/banner/desk-banner-1.jpeg";

import banner4 from "../../assets/banner/Banner4.jpeg";
import banner5 from "../../assets/banner/banner5.jpeg";
// import banner1Mobile from "../../assets/banner/Banner1-mobile-image.jpeg";
import banner1Mobile from "../../assets/banner/banner-5-mobile.jpeg";

import banner2Mobile from "../../assets/banner/Banner2-mobile-image.jpeg";
import jewellery from "../../assets/about_img/jewellery-webp.webp";
import craft from "../../assets/about_img/craft-and-painting.webp";
import painting from "../../assets/about_img/painting.webp";
import keyholder from "../../assets/about_img/keyholder-webp.webp";

const heroSlides = [
  // { desktop: banner5, mobile: banner1Mobile },
  // { desktop: banner1, mobile: banner2Mobile },

  { desktop: banner3, mobile: banner1Mobile },
  // { desktop: banner4, mobile: banner1Mobile },
];

// Hook to detect mobile screen
const useIsMobile = () => {
  // Safe default for SSR/hydration: do not read window in initial state.
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    handler();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return isMobile;
};

const Carousel = () => {
  const [current, setCurrent] = useState(0);
  const timerRef = useRef(null);
  const [navbarHeight, setNavbarHeight] = useState(0);
  const total = heroSlides.length;

  useEffect(() => {
    const updateNavbarHeight = () => {
      const navbar = document.querySelector("nav");
      setNavbarHeight(navbar?.offsetHeight || 0);
    };

    updateNavbarHeight();
    window.addEventListener("resize", updateNavbarHeight);
    return () => window.removeEventListener("resize", updateNavbarHeight);
  }, []);

  const startTimer = useCallback(() => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCurrent((i) => (i + 1) % total);
    }, 4000);
  }, [total]);

  useEffect(() => {
    startTimer();
    return () => clearInterval(timerRef.current);
  }, [startTimer]);

  const handlePrev = () => {
    setCurrent((i) => (i - 1 + total) % total);
    startTimer();
  };

  const handleNext = () => {
    setCurrent((i) => (i + 1) % total);
    startTimer();
  };

  const handleDot = (index) => {
    setCurrent(index);
    startTimer();
  };

  const heroHeight = `calc(100dvh - ${navbarHeight}px)`;

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        // Keep hero exactly below fixed navbar without adding extra page height.
        marginTop: `${navbarHeight}px`,
        height: heroHeight,
      }}
    >
      {/* Track keeps translateX animation smooth and GPU-friendly. */}
      <div
        className="flex h-full transition-transform duration-700 ease-in-out will-change-transform"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {heroSlides.map((slide, i) => (
          <div key={i} className="relative min-w-full h-full shrink-0">
            <picture className="absolute inset-0 w-full h-full">
              <source media="(max-width: 767px)" srcSet={slide.mobile} />
              <source media="(min-width: 768px)" srcSet={slide.desktop} />
              <img
                src={slide.desktop}
                alt={`Banner ${i + 1}`}
                // object-top on mobile avoids awkward center crop on tall screens.
                className="block w-full h-full object-cover object-top md:object-center"
                loading={i === 0 ? "eager" : "lazy"}
              />
            </picture>
          </div>
        ))}
      </div>

      {total > 1 && (
        <>
          {/* Prev button */}
          <button
            onClick={handlePrev}
            aria-label="Previous banner"
            className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 z-20 bg-black/45 hover:bg-black/65 text-white border border-white/70 backdrop-blur-sm rounded-full p-2 md:p-3 transition-all duration-200"
          >
            <ChevronLeft size={28} />
          </button>

          {/* Next button */}
          <button
            onClick={handleNext}
            aria-label="Next banner"
            className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 z-20 bg-black/45 hover:bg-black/65 text-white border border-white/70 backdrop-blur-sm rounded-full p-2 md:p-3 transition-all duration-200"
          >
            <ChevronRight size={28} />
          </button>
        </>
      )}

      {/* Dot indicators */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            onClick={() => handleDot(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              i === current ? "bg-white scale-125" : "bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

const CategoryCollectionCard = ({ category, mobile = false, revealIndex = 0 }) => {
  const Icon = category.icon;
  return (
    <Link
      to={category.path}
      className={`card group overflow-hidden border border-stone-200/70 bg-white shadow-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        mobile
          ? "collections-card-animate snap-center shrink-0 w-[min(86vw,20rem)] flex-[0_0_auto] active:scale-[0.985]"
          : "hover:scale-105 hover:shadow-xl"
      }`}
      style={
        mobile
          ? { animationDelay: `${Math.min(revealIndex, 5) * 75}ms` }
          : undefined
      }
    >
      <div className="relative h-44 sm:h-48 rounded-t-xl overflow-hidden bg-gray-200">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
          style={{ backgroundImage: `url(${category.image})` }}
          aria-hidden
        />
      
      </div>
      <div className="p-4">
        <h3 className="text-xl font-bold text-primary-900 mb-2 uppercase">
          {category.name}
        </h3>
        <div className="flex items-center gap-1 text-primary-600 text-sm sm:text-base group-hover:gap-2 transition-all">
          <span className="font-medium sm:font-semibold">Explore</span>
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>
    </Link>
  );
};

const CollectionsMobileRail = ({ categories }) => {
  const scrollRef = useRef(null);
  const pausedRef = useRef(false);
  const rafRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const isMobile = useIsMobile();

  const doubled = [...categories, ...categories];

  const pauseAuto = useCallback(() => {
    pausedRef.current = true;
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
      resumeTimerRef.current = null;
    }, 5000);
  }, []);

  useEffect(() => {
    if (!isMobile) return undefined;

    const el = scrollRef.current;
    if (!el) return undefined;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return undefined;

    let last = performance.now();
    const pxPerSec = 32;

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.064);
      last = now;
      const node = scrollRef.current;
      if (node && !pausedRef.current) {
        const half = node.scrollWidth / 2;
        if (half > 20) {
          node.scrollLeft += pxPerSec * dt;
          if (node.scrollLeft >= half - 0.5) {
            node.scrollLeft -= half;
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = null;
      }
    };
  }, [isMobile]);

  return (
    <div className="relative -mx-4 sm:-mx-6">
      <div
        className="pointer-events-none absolute left-0 top-0 bottom-8 z-[1] w-10 sm:w-12 bg-gradient-to-r from-white via-white/95 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-8 z-[1] w-10 sm:w-12 bg-gradient-to-l from-white via-white/95 to-transparent"
        aria-hidden
      />
      <p className="sr-only">
        Collections scroll horizontally. Swipe to browse; movement also runs
        automatically.
      </p>
      <div
        ref={scrollRef}
        role="region"
        aria-label="Our collections"
        tabIndex={0}
        onTouchStart={pauseAuto}
        onWheel={pauseAuto}
        className="flex gap-4 overflow-x-auto px-4 pb-3 pt-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
        style={{ scrollBehavior: "auto" }}
      >
        {doubled.map((category, i) => (
          <CategoryCollectionCard
            key={`${category.name}-${i}`}
            category={category}
            mobile
            revealIndex={i % categories.length}
          />
        ))}
      </div>
      {/* <div className="flex justify-center items-center gap-1.5 pb-1 text-[10px] font-medium uppercase tracking-[0.22em] text-stone-400">
        <span className="collections-scroll-hint inline-block">Swipe</span>
        <span className="text-stone-300">·</span>
        <span>Auto</span>
      </div> */}
    </div>
  );
};

const Home = () => {
  const [featuredItems, setFeaturedItems] = useState({
    paintings: [],
    jewellary: [],
    crafts: [],
    keyHolders: [],
  });

  useEffect(() => {
    loadFeaturedItems();
  }, []);

  const loadFeaturedItems = async () => {
    try {
      const orderParams = { limit: 4, sortBy: 'displayOrder', sortOrder: 'ASC' }
      const [paintings, jewellary, crafts, keyHolders] = await Promise.all([
        productAPI.getPaintings(orderParams),
        productAPI.getjewellery(orderParams),
        productAPI.getCrafts(orderParams),
        productAPI.getKeyHolders(orderParams),
      ]);

      setFeaturedItems({
        paintings: paintings.data.data?.paintings || [],
        jewellary:
          jewellary.data.data?.jewellaryItems ||
          jewellary.data.data?.jewellary ||
          [],
        crafts: crafts.data.data?.craftItems || crafts.data.data?.crafts || [],
        keyHolders:
          keyHolders.data.data?.keyHolderItems ||
          keyHolders.data.data?.keyHolders ||
          [],
      });
    } catch (error) {
      console.error("Failed to load featured items:", error);
    }
  };

  const categories = [
    {
      name: "Paintings",
      path: "/paintings",
      icon: Palette,
      image: painting,
      items: featuredItems.paintings,
    },
    {
      name: "Jewellery",
      path: "/jewellery",
      icon: Gem,
      image: jewellery,
      items: featuredItems.jewellary,
    },
    {
      name: "Crafts & Paintings",
      path: "/crafts-and-paintings",
      icon: Hammer,
      image: craft,
      items: featuredItems.crafts,
    },
    {
      name: "Key Holders",
      path: "/keyholders",
      icon: Key,
      image: keyholder,
      items: featuredItems.keyHolders,
    },
  ];

  return (
    <div>
      {/* Hero Carousel */}
      <Carousel />

      {/* Categories Section */}
      <section className="py-10 sm:py-12 md:py-24 bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-3 sm:mb-4 uppercase">
              Our Collections
            </h2>
          </div>

          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <CategoryCollectionCard key={category.name} category={category} />
            ))}
          </div>

          <div className="md:hidden">
            <CollectionsMobileRail categories={categories} />
          </div>
        </div>
      </section>

      {/* Featured Items */}
      {categories.map((category) => {
        if (category.items.length === 0) return null;
        return (
          <section key={category.name} className="py-10 sm:py-12 md:py-24 bg-gray-50">
            <div className="container-custom">
              <div className="flex flex-row items-center justify-between gap-2 sm:gap-4 mb-6 sm:mb-8">
                <h2 className="min-w-0 flex-1 text-lg sm:text-2xl md:text-3xl font-bold text-primary-900 uppercase leading-tight pr-2 sm:pr-4 truncate">
                  {category.name}
                </h2>
                <Link
                  to={category.path}
                  className="inline-flex items-center gap-1 sm:gap-1.5 md:gap-2 text-primary-600 font-medium sm:font-semibold text-xs sm:text-sm md:text-base hover:gap-1.5 sm:hover:gap-2 md:hover:gap-3 transition-all shrink-0"
                >
                  View All
                  <ArrowRight
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 flex-shrink-0"
                    strokeWidth={2}
                    aria-hidden
                  />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {category.items.slice(0, 4).map((item, idx) => (
                  <ProductCard key={item.id} item={item} path={category.path} index={idx} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* About Section */}
      <section id="about" className="py-10 sm:py-12 md:py-24 bg-white">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold text-primary-900 mb-3 sm:mb-4 md:mb-6 uppercase leading-tight">
                About Midori Art House
              </h2>
              <p className="text-xs sm:text-base md:text-lg text-gray-600 mb-3 sm:mb-4 leading-relaxed">
                We are passionate about creating and curating unique,
                handcrafted pieces that tell a story. Every item in our
                collection is carefully selected to bring beauty, artistry, and
                craftsmanship into your life.
              </p>
              <p className="text-xs sm:text-base md:text-lg text-gray-600 mb-6 leading-relaxed">
                From stunning paintings to exquisite jewellery, from intricate
                crafts to functional art pieces, we celebrate the art of
                handmade creation.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square rounded-xl bg-gradient-to-br from-primary-100 to-primary-200">
                <img
                  src={jewellery}
                  alt="Art 1"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded-xl bg-gradient-to-br from-accent-100 to-accent-200">
                <img
                  src={craft}
                  alt="Art 1"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="aspect-square rounded-xl bg-gradient-to-br from-purple-100 to-purple-200">
                <img
                  src={keyholder}
                  alt="Art 1"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded-xl bg-gradient-to-br from-blue-100 to-blue-200">
                <img
                  src={painting}
                  alt="Art 1"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
