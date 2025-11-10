
import { Users, TrendingUp, LineChart, Building } from "lucide-react";

const stats = [
  {
    value: "250+",
    label: "Clients Served",
    icon: Users,
    bgColor: "bg-blue-50"
  },
  {
    value: "15+",
    label: "Years Experience",
    icon: Building,
    bgColor: "bg-green-50"
  },
  {
    value: "45%",
    label: "Average Growth",
    icon: TrendingUp,
    bgColor: "bg-yellow-50"
  },
  {
    value: "90%",
    label: "Client Retention",
    icon: LineChart,
    bgColor: "bg-purple-50"
  }
];

const Stats = () => {
  return (
    <section className="py-16 bg-navblue text-white">
      <div className="container mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="inline-flex items-center justify-center p-4 rounded-full mb-4 bg-white/10">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{stat.value}</h3>
              <p className="text-gray-300">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
