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
import { productAPI, IMAGE_BASE_URL } from "../../utils/api";
import { useState, useEffect, useRef, useCallback } from "react";
import banner1 from "../../assets/banner/banner1.jpeg";
import banner2 from "../../assets/banner/banner2.jpeg";
import banner3 from "../../assets/banner/Banner3.jpeg";
import banner4 from "../../assets/banner/Banner4.jpeg";
import banner5 from "../../assets/banner/banner5.jpeg";
import banner1Mobile from "../../assets/banner/Banner1-mobile-image.jpeg";
import banner2Mobile from "../../assets/banner/Banner2-mobile-image.jpeg";
import jewellery from "../../assets/about_img/jewellery.jpeg";
import craft from "../../assets/about_img/craft.jpeg";
import painting from "../../assets/about_img/painting.jpeg";
import keyholder from "../../assets/about_img/keyholder.jpeg";

const heroSlides = [
  // { desktop: banner5, mobile: banner1Mobile },
  // { desktop: banner1, mobile: banner2Mobile },

  { desktop: banner3, mobile: banner1Mobile },
  // { desktop: banner4, mobile: banner1Mobile },
];

// Hook to detect mobile screen
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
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
  const isMobile = useIsMobile();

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

  return (
    <section
      className="hero-carousel relative w-full overflow-hidden"
      style={{
        marginTop: isMobile ? 0 : `${navbarHeight}px`,
        height: isMobile ? "100vh" : `calc(100vh - ${navbarHeight}px)`,
      }}
    >
      {/* Slides strip */}
      <div
        className="hero-carousel-track flex h-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {heroSlides.map((slide, i) => (
          <div
            key={i}
            className="hero-slide relative min-w-full h-full flex-shrink-0"
          >
            <picture className="hero-image-wrap absolute inset-0 block w-full h-full overflow-hidden ">
              <source srcSet={slide.mobile} media="(max-width: 767px)" />
              <img
                src={slide.desktop}
                alt={`Banner ${i + 1}`}
                className={`hero-image absolute inset-0 w-full h-full object-fill object-[center_center] ${
                  isMobile ? "" : "object-fill"
                }`}
                style={{ display: "block", objectPosition: "center center" }}
              />
            </picture>
          </div>
        ))}
      </div>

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
      const [paintings, jewellary, crafts, keyHolders] = await Promise.all([
        productAPI.getPaintings({ limit: 4 }),
        productAPI.getjewellery({ limit: 4 }),
        productAPI.getCrafts({ limit: 4 }),
        productAPI.getKeyHolders({ limit: 4 }),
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
      name: "Jewellary",
      path: "/jewellery",
      icon: Gem,
      image: jewellery,
      items: featuredItems.jewellary,
    },
    {
      name: "Crafts",
      path: "/crafts",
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
      <section className="section-padding bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-3 sm:mb-4 uppercase">
              Our Collections
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600">
              Explore our handcrafted collections
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.name}
                  to={category.path}
                  className="card group hover:scale-105 transition-transform overflow-hidden"
                >
                  <div className="relative h-44 sm:h-48 rounded-t-xl overflow-hidden bg-gray-200">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                      style={{ backgroundImage: `url(${category.image})` }}
                      aria-hidden
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/30 to-black/10"
                      aria-hidden
                    />
                    <div className="relative z-10 flex h-full items-center justify-center p-6">
                      <Icon
                        size={48}
                        className="text-white drop-shadow-md"
                        strokeWidth={1.75}
                      />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-primary-900 mb-2 uppercase">
                      {category.name}
                    </h3>
                   
                    <div className="flex items-center text-primary-600 group-hover:gap-2 transition-all">
                      <span className="font-semibold">Explore</span>
                      <ArrowRight size={20} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Items */}
      {categories.map((category) => {
        if (category.items.length === 0) return null;
        return (
          <section key={category.name} className="section-padding bg-gray-50">
            <div className="container-custom">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-primary-900 mb-2 uppercase">
                    Featured {category.name}
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600">
                    Handpicked selections from our collection
                  </p>
                </div>
                <Link
                  to={category.path}
                  className="flex items-center gap-2 text-primary-600 hover:gap-3 transition-all font-semibold text-sm sm:text-base"
                >
                  View All
                  <ArrowRight size={20} />
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {category.items.slice(0, 4).map((item) => (
                  <ProductCard key={item.id} item={item} path={category.path} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* About Section */}
      <section id="about" className="section-padding bg-white">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-900 mb-4 sm:mb-6 uppercase">
                About Midori Art House
              </h2>
              <p className="text-base sm:text-lg text-gray-600 mb-4">
                We are passionate about creating and curating unique,
                handcrafted pieces that tell a story. Every item in our
                collection is carefully selected to bring beauty, artistry, and
                craftsmanship into your life.
              </p>
              <p className="text-base sm:text-lg text-gray-600 mb-6">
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

const ProductCard = ({ item, path }) => {
  const imageUrl = item.thumbnailImage
    ? item.thumbnailImage.startsWith("http")
      ? item.thumbnailImage
      : `${IMAGE_BASE_URL}${item.thumbnailImage}`
    : "/placeholder.jpg";

  return (
    <Link to={`${path}/${item.id}`} className="card group">
      <div className="aspect-square overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-primary-900 mb-2 line-clamp-2 uppercase">
          {item.title}
        </h3>
      </div>
    </Link>
  );
};

export default Home;
