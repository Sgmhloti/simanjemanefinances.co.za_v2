
import { CheckCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const About = () => {
  const benefits = [
    {
      title: "Fast & Hassle-Free Approval",
      description: "Get quick decisions with a simple online application—no endless paperwork."
    },
    {
      title: "Competitive Interest Rates", 
      description: "We offer fair, transparent rates designed to keep your repayments affordable."
    },
    {
      title: "Flexible Loan Options",
      description: "Choose the amount and repayment plan that fits your budget and lifestyle."
    },
    {
      title: "No Hidden Fees",
      description: "What you see is what you get. Clear terms, no surprises."
    },
    {
      title: "Trusted & Secure",
      description: "Your privacy and financial security are our top priority."
    }
  ];

  return (
    <section id="about" className="py-20 bg-white">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <img 
              src="https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?q=80&w=1974&auto=format&fit=crop" 
              alt="Business meeting" 
              className="rounded-lg shadow-xl w-full h-auto"
            />
          </div>
          
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-navblue mb-6">About Simanjemanje Finances</h2>
            <p className="text-lg text-gray-700 mb-6">
              Simanjemanje Finances was founded by Simangaliso Sibeko after a long study in the financial market. Simanjemanje Finances was founded in 2022 and to provide financial solutions to individuals and small businesses. Despite several complexities of the business challenges, disappointment, and surprises we underwent at the beginning, we were still able to break through. This is due to the incredible support of our clients, staff, board, management team, and all our business stakeholders.
            </p>
            <p className="text-lg text-gray-700 mb-6">
              The challenges our company faced at the beginning became a stepping stone for our future. Therefore, our past experiences and lessons learned enable our company to develop innovative solutions and strategies to improve our services.
            </p>
            
            <div className="mb-6">
              <h3 className="text-xl font-bold text-navblue mb-2">OUR VISION</h3>
              <p className="text-lg text-gray-700">
                To be the most preferred and sustainable financial institution for all so as to improve quality of life.
              </p>
            </div>
            
            <div className="mb-6">
              <h3 className="text-xl font-bold text-navblue mb-2">OUR MISSION</h3>
              <p className="text-lg text-gray-700">
                Improving the quality of life through the provision of financial support, including business formalisation.
              </p>
            </div>
            
            <div className="mb-8">
              <h3 className="text-xl font-bold text-navblue mb-2">VALUES</h3>
              <p className="text-lg text-gray-700">
                Transparent. We account for our activities and accept responsibility. We respect that we are all different.
              </p>
            </div>
            
            <div className="mb-8">
              <h3 className="text-xl font-bold text-navblue mb-4">Why Choose Us</h3>
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-6 h-6 text-primary mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-navblue mb-1">{benefit.title}</h4>
                      <span className="text-gray-700">{benefit.description}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            
            <Button className="bg-primary text-white hover:bg-primary/90 group">
              Learn More About Us
              <ChevronRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
