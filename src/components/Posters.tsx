import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import poster1 from "@/assets/poster1.png";
import poster2 from "@/assets/poster2.png";
import poster3 from "@/assets/poster3.png";
import poster4 from "@/assets/poster4.png";
import poster5 from "@/assets/poster5.png";

const Posters = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const posters = [
    {
      id: 1,
      image: poster1,
      title: "Quick Loans Available",
      description: "Get instant access to funds between R500 - R10,000",
      cta: "Apply Now"
    },
    {
      id: 2,
      image: poster2,
      title: "Your Financial Partner",
      description: "Professional financial services tailored to your needs",
      cta: "Learn More"
    },
    {
      id: 3,
      image: poster3,
      title: "Fast Approval Process",
      description: "Quick and efficient loan approval with competitive rates",
      cta: "Get Started"
    },
    {
      id: 4,
      image: poster4,
      title: "Secure Your Future",
      description: "Plan ahead with our comprehensive financial solutions",
      cta: "Explore Options"
    },
    {
      id: 5,
      image: poster5,
      title: "Trusted Since Day One",
      description: "Building lasting relationships through reliable service",
      cta: "Contact Us"
    }
  ];

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % posters.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, posters.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % posters.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + posters.length) % posters.length);
  };

  const toggleAutoPlay = () => {
    setIsAutoPlaying(!isAutoPlaying);
  };

  return (
    <section className="py-20 bg-black">
      <div className="container mx-auto px-6 md:px-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
            Featured Offers
          </h2>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto">
            Discover our latest financial solutions and special promotions
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative bg-gray-900 rounded-lg overflow-hidden">
            {/* Main Slider - Portrait Orientation */}
            <div className="relative h-[500px] md:h-[600px] overflow-hidden">
              {posters.map((poster, index) => (
                <div
                  key={poster.id}
                  className={`absolute inset-0 transition-all duration-500 ease-in-out ${
                    index === currentSlide
                      ? 'opacity-100 translate-x-0'
                      : index < currentSlide
                      ? 'opacity-0 -translate-x-full'
                      : 'opacity-0 translate-x-full'
                  }`}
                >
                  <div className="relative h-full flex justify-center items-center bg-black">
                    <img
                      src={poster.image}
                      alt={poster.title}
                      className="h-full w-auto object-contain"
                    />
                    {/* Overlay Content */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent flex items-end">
                      <div className="p-8 pb-12 text-white w-full">
                        <p className="text-lg text-gray-200 mb-4">
                          {poster.description}
                        </p>
                        <Link to="/loan-calculator">
                          <Button className="bg-primary hover:bg-primary/90 text-white">
                            {poster.cta}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation Arrows */}
            <Button
              variant="ghost"
              size="lg"
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
              onClick={prevSlide}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
              onClick={nextSlide}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>

            {/* Auto-play Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white"
              onClick={toggleAutoPlay}
            >
              {isAutoPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>

            {/* Slide Indicators */}
            <div className="flex justify-center items-center space-x-2 py-4 bg-gray-800">
              {posters.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? 'bg-primary scale-125'
                      : 'bg-gray-500 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Posters;
