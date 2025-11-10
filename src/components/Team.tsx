import { Linkedin, Twitter, Mail } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import simangalisoImage from "@/assets/team/simangaliso-sibeko.jpg";
import pontsoImage from "@/assets/team/pontso-radebe.jpg";
import mlungisiImage from "@/assets/team/mlungisi-gama.jpg";
import guguImage from "@/assets/team/gugu-maseko.jpg";
import zinhleImage from "@/assets/team/zinhle-maseko.jpg";
import sandileImage from "@/assets/team/sandile-mhloti.jpg";

const teamMembers = [
  {
    name: "Simangaliso Sibeko",
    role: "Financial Manager",
    bio: "Responsible for budgeting, financial reporting, and ensuring efficient use of company resources.",
    image: simangalisoImage
  },
  {
    name: "Pontso Radebe",
    role: "Assistant Manager",
    bio: "Supports daily operations and ensures smooth business processes.",
    image: pontsoImage
  },
  {
    name: "Mlungisi Gama",
    role: "Human Resources",
    bio: "Manages talent acquisition and employee development initiatives.",
    image: mlungisiImage
  },
  {
    name: "Gugu Maseko",
    role: "Finance Clerk",
    bio: "Handles financial records and ensures accurate bookkeeping.",
    image: guguImage
  },
  {
    name: "Zinhle Maseko",
    role: "Account Receivable Clerk",
    bio: "Manages client accounts and payment processing.",
    image: zinhleImage
  },
  {
    name: "Sandile Mhloti",
    role: "Marketing Manager",
    bio: "Develops marketing strategies to grow our client base.",
    image: sandileImage
  }
];

const Team = () => {
  return (
    <section id="team" className="py-20 bg-gray-50">
      <div className="container mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-navblue mb-4">
            Meet Our Team
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Our team of experienced professionals is dedicated to helping you succeed.
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => {
            const initials = member.name
              .split(' ')
              .map(n => n[0])
              .join('');
            
            return (
              <div key={index} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6 flex flex-col items-center text-center">
                  <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={member.image} alt={member.name} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold text-navblue">{member.name}</h3>
                  <p className="text-primary font-medium mb-3">{member.role}</p>
                  <p className="text-gray-600">{member.bio}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Team;
