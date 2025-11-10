import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import heroBackground from "@/assets/hero-background.jpg";

const Hero = () => {
  return (
    <div className="relative">
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-navblue opacity-80 z-10"></div>
      
      {/* Background image */}
      <div 
        className="h-[600px] bg-cover bg-center"
        style={{ backgroundImage: `url(${heroBackground})` }}
      ></div>
      
      {/* Content */}
      <div className="absolute inset-0 z-20 flex items-center">
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Welcome to<br />Simanjemanje Finances
            </h1>
            <p className="text-xl text-gray-200 mb-8 max-w-2xl">
              We provide flexible personal loan options to help you manage life's expenses, achieve your goals, and move forward with confidence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register">
                <Button 
                  className="bg-primary hover:bg-primary/90 text-black font-semibold px-8 py-6 text-lg"
                >
                  Apply Now
                </Button>
              </Link>
              <Button variant="outline" className="border-white text-white hover:bg-white/10 font-semibold px-8 py-6 text-lg">
                Contact Us
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;