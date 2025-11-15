import { Mail, Phone, MapPin, ExternalLink } from "lucide-react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";
import gbuLogo from "@/assets/gbu-logo.png";
import PrivacyPolicyDialog from './PrivacyPolicyDialog';
import ContactSupportDialog from './ContactSupportDialog';
import TermsOfServiceDialog from './TermsOfServiceDialog';
import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SocialFooterBar = () => (
  <div className="w-full flex justify-center items-center py-2 bg-primary gap-4">
    <a href="https://www.facebook.com/gbugrnoida.dic/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"
  className="rounded-full bg-primary p-2 hover:bg-primary-foreground/10 transition-colors">
  <Facebook className="h-6 w-6 text-primary-foreground" />
    </a>
    <a href="mailto:placement@gbu.ac.in" aria-label="Mail"
  className="rounded-full bg-primary p-2 hover:bg-primary-foreground/10 transition-colors">
  <Mail className="h-6 w-6 text-primary-foreground" />
    </a>
    <a href="https://www.instagram.com/gautambuddha.university" target="_blank" rel="noopener noreferrer" aria-label="Instagram"
  className="rounded-full bg-primary p-2 hover:bg-primary-foreground/10 transition-colors">
  <Instagram className="h-6 w-6 text-primary-foreground" />
    </a>
    <a href="https://x.com/gbugrnoida" target="_blank" rel="noopener noreferrer" aria-label="Twitter"
  className="rounded-full bg-primary p-2 hover:bg-primary-foreground/10 transition-colors">
  <Twitter className="h-6 w-6 text-primary-foreground" />
    </a>
    <a href="https://www.youtube.com/@GautambuddhaUniversity1" target="_blank" rel="noopener noreferrer" aria-label="YouTube"
  className="rounded-full bg-primary p-2 hover:bg-primary-foreground/10 transition-colors">
  <Youtube className="h-6 w-6 text-primary-foreground" />
    </a>
  </div>
);

const Footer = () => {
  const [visitorCount, setVisitorCount] = useState<number>(0);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    // Simple localStorage-based visitor counter (for demo, not real analytics)
    const count = Number(localStorage.getItem('visitorCount') || '0') + 1;
    localStorage.setItem('visitorCount', String(count));
    setVisitorCount(count);
  }, []);
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* University Info */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-4 mb-6">
              <img 
                src={gbuLogo} 
                alt="Gautam Buddha University Logo" 
                className="h-12 w-auto rounded"
              />
              <div>
                <h3 className="text-lg font-bold">
                  Gautam Buddha University
                </h3>
                <p className="text-primary-foreground/80">
                  Placement Development Cell
                </p>
              </div>
            </div>
            <p className="text-primary-foreground/80 mb-4 max-w-md">
              Empowering students with industry connections and career opportunities. 
              Building bridges between academia and corporate excellence.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4" />
                <span>Greater Noida, Uttar Pradesh, India</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4" />
                <span>+91-120-2344200</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4" />
                <span>placement@gbu.ac.in</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">




                  Placement Statistics
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Alumni Network
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Career Guidance
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Industry Partnerships
                </a>
              </li>
            </ul>
          </div>

          {/* For Companies */}
          <div>
            <h4 className="text-lg font-semibold mb-4">For Recruiters</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Register as Recruiter
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Student Database
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Campus Recruitment
                </a>
              </li>
              <li>
                <a href="#" className="text-primary-foreground/80 hover:text-white transition-colors">
                  Internship Programs
                </a>
              </li>
            </ul>
            
            <div className="mt-6">
              <Button variant="university" size="sm" className="bg-white/10 hover:bg-white/20">
                <ExternalLink className="h-4 w-4" />
                Recruiter Portal
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-primary-foreground/20 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-primary-foreground/60 text-sm">
            © 2024 Gautam Buddha University. All rights reserved.
          </p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <PrivacyPolicyDialog />
            <TermsOfServiceDialog />
            <ContactSupportDialog />
          </div>
        </div>
        <div className="w-full flex flex-col items-center">
          <div className="flex justify-center items-center py-3 w-full" style={{background: 'none'}}>
            <span className="font-semibold text-primary-foreground/70 text-sm">Visitor Number:</span>
            <span className="font-bold text-lg text-blue-700 tracking-wider ml-2">{visitorCount}</span>
          </div>
          <SocialFooterBar />
          
          {/* Developer Credit Section */}
          <div className="w-full mt-6 pt-4 border-t border-primary-foreground/20">
            <p className="text-center text-primary-foreground/80 text-sm">
              Designed and Developed by{" "}
              <button
                onClick={() => setShowProfileModal(true)}
                className="font-semibold text-primary-foreground hover:text-white transition-colors cursor-pointer underline"
              >
                Naveen Sharma
              </button>
            </p>
          </div>

          {/* Developer Profile Modal */}
          <Dialog open={showProfileModal} onOpenChange={setShowProfileModal}>
            <DialogContent className="max-w-md bg-gradient-to-br from-slate-900 to-slate-800 border-0 text-white">
              <div className="flex flex-col items-center gap-6 py-6">
                {/* Profile Image Circle */}
                <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 p-1">
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                    <span className="text-4xl font-bold text-cyan-400">NS</span>
                  </div>
                </div>

                {/* Name and Title */}
                <div className="text-center">
                  <h3 className="text-2xl font-bold text-white">Naveen Sharma</h3>
                  <p className="text-cyan-400 font-semibold mt-1">Web Developer</p>
                </div>

                {/* Details */}
                <div className="text-center text-sm text-slate-300 space-y-1">
                  <p>Roll No - 225/UIT/012</p>
                  <p>Batch - 2022-26</p>
                  <p className="text-slate-400 font-semibold mt-2">BTech (Information Technology)</p>
                </div>

                {/* Social Links */}
                <div className="flex gap-3 mt-2">
                  <a
                    href="https://www.instagram.com/navinsharma05/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 border border-cyan-400 text-cyan-400 hover:bg-cyan-400/10 font-semibold rounded transition-colors"
                  >
                    Instagram
                  </a>
                </div>

                {/* Skills */}
                <div className="w-full mt-4 pt-4 border-t border-slate-700">
                  <p className="text-slate-400 text-xs mb-3">SKILLS</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {["React", "Node.js", "TypeScript", "MongoDB", "SQL", "JavaScript", "CSS", "HTML"].map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-slate-700 text-slate-200 text-xs rounded hover:bg-cyan-500/20 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </footer>
  );
};

export default Footer;