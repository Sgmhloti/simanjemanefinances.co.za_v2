import { useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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

  // Auto-advance slides
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % posters.length);
    }, 10000); // Change slide every 4 seconds

    return () => clearInterval(interval);
  }, [isAutoPlaying, posters.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % posters.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + posters.length) % posters.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const toggleAutoPlay = () => {
    setIsAutoPlaying(!isAutoPlaying);
  };

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <Navbar />
      
      <div className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <Link 
              to="/" 
              className="inline-flex items-center text-primary hover:text-primary/80 mb-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
            <h1 className="text-4xl font-bold text-primary mb-4">
              Our Promotional Posters
            </h1>
            <p className="text-gray-300 text-lg">
              Discover our latest offers and financial solutions
            </p>
          </div>

          {/* Slider Container */}
          <Card className="bg-gray-900 border-primary/30 overflow-hidden">
            <CardContent className="p-0">
              <div className="relative">
                {/* Main Slider */}
                <div className="relative h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden">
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
                      <div className="relative h-full">
                        <img
                          src={poster.image}
                          alt={poster.title}
                          className="w-full h-full object-cover"
                        />
                        {/* Overlay Content */}
                        <div className="absolute inset-0 bg-black/40 flex items-end">
                          <div className="p-8 text-white">
                            <h2 className="text-3xl md:text-4xl font-bold mb-2">
                              {poster.title}
                            </h2>
                            <p className="text-lg md:text-xl mb-4 text-gray-200">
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
              </div>

              {/* Slide Indicators */}
              <div className="flex justify-center items-center space-x-2 py-6 bg-gray-800">
                {posters.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentSlide
                        ? 'bg-primary scale-125'
                        : 'bg-gray-500 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>

              {/* Slide Counter */}
              <div className="text-center py-4 bg-gray-800 border-t border-gray-700">
                <span className="text-gray-400">
                  {currentSlide + 1} of {posters.length}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Poster Grid (Thumbnails) */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-primary mb-6 text-center">
              All Posters
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {posters.map((poster, index) => (
                <Card
                  key={poster.id}
                  className={`bg-gray-900 border cursor-pointer transition-all duration-300 hover:scale-105 ${
                    index === currentSlide
                      ? 'border-primary shadow-lg shadow-primary/20'
                      : 'border-gray-700 hover:border-primary/50'
                  }`}
                  onClick={() => goToSlide(index)}
                >
                  <CardContent className="p-0">
                    <div className="relative">
                      <img
                        src={poster.image}
                        alt={poster.title}
                        className="w-full h-32 object-cover rounded-t-lg"
                      />
                      {index === currentSlide && (
                        <div className="absolute inset-0 bg-primary/20 rounded-t-lg" />
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-white text-sm mb-1">
                        {poster.title}
                      </h3>
                      <p className="text-gray-400 text-xs">
                        Poster {index + 1}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="mt-16 text-center">
            <div className="bg-gray-900 border border-primary/30 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-primary mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-gray-300 mb-6">
                Apply for a loan today and experience our professional financial services
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/loan-calculator">
                  <Button className="bg-primary hover:bg-primary/90 text-white px-8">
                    Calculate Your Loan
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white px-8">
                    Register Now
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Posters;
