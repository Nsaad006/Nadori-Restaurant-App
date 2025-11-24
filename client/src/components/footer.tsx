import { FacebookIcon, InstagramIcon, TwitterIcon } from "lucide-react";
import { Link } from "wouter";

const Footer = () => {
  return (
    <footer className="bg-[#8B4513] text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 
              className="text-2xl font-bold mb-4"
              style={{ fontFamily: "Playfair Display, serif" }}
            >
              Gourmét
            </h3>
            <p className="mb-4">
              Elevating dining experiences through exceptional service, cuisine, and technology.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-white hover:text-[#D4AF37] transition-colors">
                <FacebookIcon className="h-5 w-5" />
              </a>
              <a href="#" className="text-white hover:text-[#D4AF37] transition-colors">
                <InstagramIcon className="h-5 w-5" />
              </a>
              <a href="#" className="text-white hover:text-[#D4AF37] transition-colors">
                <TwitterIcon className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact</h4>
            <address className="not-italic mb-4">
              <p className="mb-2">123 Gourmet Avenue</p>
              <p className="mb-2">Culinary District, CD 12345</p>
              <p className="mb-2">Phone: (123) 456-7890</p>
              <p>Email: info@gourmet.com</p>
            </address>
          </div>
          
          <div>
            <h4 className="text-lg font-semibold mb-4">Hours</h4>
            <ul className="space-y-2">
              <li>Monday - Thursday: 11:00 AM - 10:00 PM</li>
              <li>Friday - Saturday: 11:00 AM - 11:00 PM</li>
              <li>Sunday: 10:00 AM - 9:00 PM</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-white/20 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} Gourmét Restaurant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
