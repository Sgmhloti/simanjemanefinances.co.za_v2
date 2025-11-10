
import { CreditCard, HandHeart, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const serviceItems = [
  {
    title: "Personal Loan",
    description: "Quick and flexible personal loans to meet your immediate financial needs with competitive interest rates and easy repayment terms.",
    icon: CreditCard,
    bgColor: "bg-blue-50"
  },
  {
    title: "Joint Venture",
    description: "Strategic partnership opportunities that combine resources and expertise to create mutually beneficial business ventures.",
    icon: HandHeart,
    bgColor: "bg-blue-50"
  },
  {
    title: "Investment",
    description: "Smart investment solutions designed to grow your wealth with professional guidance and risk management strategies.",
    icon: TrendingUp,
    bgColor: "bg-blue-50"
  }
];

const Services = () => {
  return (
    <section id="services" className="py-20 bg-gray-50">
      <div className="container mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-navblue mb-4">Our Services</h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            We offer tailored loan services designed to support your personal needs and help you move forward with confidence.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {serviceItems.map((service, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className={`${service.bgColor} px-6 py-8`}>
                <service.icon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-bold text-navblue mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-6">{service.description}</p>
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                  Learn More
                </Button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Button className="bg-primary text-white hover:bg-primary/90">
            View All Services
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Services;
