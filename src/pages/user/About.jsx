import { useEffect, useMemo, useState } from "react";

import logo from "../../assets/logo/logo.jpeg"
import a from "../../assets/about-us/img-1.jpeg";
import b from "../../assets/about-us/img-2.jpeg";
import c from "../../assets/about-us/img-3.jpeg";
import d from "../../assets/about-us/img-4.jpeg";

const About = () => {
  const slides = useMemo(
    () => [
      { src: logo, alt: "logo" },
      { src: a, alt: "Abstract art detail" },
      { src: b, alt: "Colorful handcrafted composition" },
      { src: c, alt: "Acrylic canvas showcase" },
      { src: d, alt: "Creative studio textures" },
     
    ],
    []
  );

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5600);

    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="relative min-h-screen bg-gradient-to-b from-primary-50/60 via-white to-white pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
      <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-primary-100/60 blur-3xl animate-about-float" />
      <div className="absolute -bottom-28 -right-28 h-72 w-72 rounded-full bg-amber-100/70 blur-3xl animate-about-float-delayed" />

      <div className="container-custom relative z-10">
        <div className="text-center mb-8 md:mb-12 animate-about-rise">
        
          <h1 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold text-primary-900 uppercase">
            My Art Journey
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch">
          <div className="order-2 lg:order-1 h-full animate-about-rise">
            <div className="about-gradient-border h-full rounded-2xl p-[2px]">
              <div className="h-full bg-white/90 backdrop-blur-sm rounded-[15px] shadow-xl border border-primary-100 p-6 sm:p-8 md:p-10">
                <p className="text-gray-700 leading-8 text-[15px] sm:text-base italic">
                  Welcome to my creative corner! I embarked on my artistic journey
                  twenty years ago, starting with painting as a fulfilling hobby.
                  Over the years, my passion for art has blossomed through
                  experimentation and exploration, allowing me to learn and grow
                  with every brushstroke.
                </p>
                <p className="mt-5 text-gray-700 leading-8 text-[15px] sm:text-base italic">
                  Art has always been a significant part of my life, and I have a
                  deep appreciation for the interplay between art and crafts. In my
                  work, I strive to merge these two worlds, creating unique pieces
                  that reflect my artistic vision and dedication to craftmanship.
                </p>
                <p className="mt-5 text-gray-700 leading-8 text-[15px] sm:text-base italic">
                  On this website, I invite you to explore my collection, where
                  each artwork is a harmonious blend of art and craft. I hope my
                  creations inspire you to appreciate the beauty of artistic
                  expression as much as I do.
                </p>
                <p className="mt-5 text-gray-700 leading-8 text-[15px] sm:text-base font-medium italic">
                  Thank you for visiting, and I look forward to sharing my artistic
                  journey with you!
                </p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 h-full animate-about-rise-delayed">
            <div className="relative h-full rounded-2xl overflow-hidden border border-primary-100 bg-white">
              <div className="relative h-[320px] sm:h-[420px] lg:h-full">
                {slides.map((slide, index) => (
                  <figure
                    key={slide.src}
                    className={`absolute inset-0 overflow-hidden transition-opacity duration-[1500ms] ease-in-out ${
                      index === activeIndex ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      className="absolute inset-0 h-full w-full object-cover"
                      loading={index === 0 ? "eager" : "lazy"}
                    />
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
