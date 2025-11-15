import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Users, Building, Briefcase, TrendingUp } from "lucide-react";
import campusBanner from "@/assets/campus-banner.jpg";

const HeroSection = () => {
  const navigate = useNavigate();

  const handleStudentClick = () => {
    navigate("/student-login");
  };

  const handleCompanyClick = () => {
    navigate("/company-login");
  };

  return (
    <>
      <section className="relative min-h-[80vh] flex items-center">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${campusBanner})`,
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/60 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl">
          <div className="animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Shape Your Future at 
              <span className="block bg-hero-gradient bg-clip-text text-transparent">
                Gautam Buddha University
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl">
              Connect with leading companies, explore exciting opportunities, and launch your career 
              from one of India's premier universities.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Button 
                variant="student" 
                size="lg" 
                className="text-lg"
                onClick={handleStudentClick}
              >
                <Users className="h-5 w-5" />
                Join as Student
                <ArrowRight className="h-5 w-5" />
              </Button>
              
              <Button 
                variant="company" 
                size="lg" 
                className="text-lg"
                onClick={handleCompanyClick}
              >
                <Building className="h-5 w-5" />
                Recruit Talent
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-slide-up">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white p-6">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-university-gold" />
                  <div>
                    <p className="text-2xl font-bold">15,000+</p>
                    <p className="text-sm text-white/80">Active Students</p>
                  </div>
                </div>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white p-6">
                <div className="flex items-center gap-3">
                  <Building className="h-8 w-8 text-university-gold" />
                  <div>
                    <p className="text-2xl font-bold">500+</p>
                    <p className="text-sm text-white/80">Partner Companies</p>
                  </div>
                </div>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20 text-white p-6">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-8 w-8 text-university-gold" />
                  <div>
                    <p className="text-2xl font-bold">95%</p>
                    <p className="text-sm text-white/80">Placement Rate</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
      </section>
    </>
  );
};

export default HeroSection;