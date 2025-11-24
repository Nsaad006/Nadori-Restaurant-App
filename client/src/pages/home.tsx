import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { restaurantImages } from "@/lib/images";
import { CalendarCheckIcon, QrCodeIcon, ClockIcon } from "lucide-react";

const Home = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[50vh] md:h-[70vh] bg-gray-900 overflow-hidden">
        <div className="absolute inset-0 w-full h-full">
          <img 
            src={restaurantImages.interior[0]}
            alt="Elegant restaurant interior" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/70"></div>
        </div>
        
        <div className="relative h-full container mx-auto px-4 flex flex-col justify-center items-center text-center">
          <h1 
            className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight"
            style={{ fontFamily: "Playfair Display, serif" }}
          >
            Culinary Excellence<br/>At Your Fingertips
          </h1>
          <p className="text-lg md:text-xl text-white mb-8 max-w-2xl">
          Une ambiance chaleureuse pour savourer chaque instant.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/menu">
              <Button 
                size="lg"
                className="bg-[#8B4513] hover:bg-[#A05C2C] text-white"
              >
                Voire Menu
              </Button>
            </Link>
            <Link href="/reservations">
              <Button 
                size="lg"
                variant="outline" 
                className="bg-transparent hover:bg-white/10 text-white border-white"
              >
                Faire une Reservation
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="text-[#8B4513] text-3xl mb-4">
                <QrCodeIcon className="h-10 w-10 mx-auto" />
              </div>
              <h3 
                className="text-xl font-semibold mb-3"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                Scanner & commander
              </h3>
              <p className="text-gray-700">
              Scannez simplement le code QR de votre table pour parcourir notre menu et passer votre commande.
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="text-[#8B4513] text-3xl mb-4">
                <ClockIcon className="h-10 w-10 mx-auto" />
              </div>
              <h3 
                className="text-xl font-semibold mb-3"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                À jour en temps réel
              </h3>
              <p className="text-gray-700">
                Suivez l'état de votre commande et recevez des mises à jour sur le temps de préparation.
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="text-[#8B4513] text-3xl mb-4">
                <CalendarCheckIcon className="h-10 w-10 mx-auto" />
              </div>
              <h3 
                className="text-xl font-semibold mb-3"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                Réservations faciles
              </h3>
              <p className="text-gray-700">
                Réservez votre prochaine visite avec notre système de réservation simple.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QR Code Section */}
      <section className="py-12 bg-gray-100">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
            <div className="md:flex">
              <div className="md:w-1/2 p-6 md:p-8">
                <h2 
                  className="text-2xl font-bold mb-4"
                  style={{ fontFamily: "Playfair Display, serif" }}
                >
                  Table QR Codes
                </h2>
                <p className="text-gray-700 mb-6">
                Scannez le code QR de votre table pour commander directement depuis votre appareil.
                </p>
                
                <div className="mb-6">
                  <h3 className="font-medium mb-2">Comment ça marche:</h3>
                  <ol className="list-decimal pl-5 space-y-2 text-gray-700">
                    <li>Scannez le QR code affiché à votre table.</li>
                    <li>Parcourez notre menu sur votre appareil.</li>
                    <li>Passez votre commande directement.</li>
                    <li>Suivez l'état de votre commande en temps réel.</li>
                  </ol>
                </div>
                
                <p className="text-sm text-gray-600">
                Pas besoin de télécharger une application, le système fonctionne directement dans votre navigateur.
                </p>
              </div>
              
              <div className="md:w-1/2 bg-gray-100 p-6 md:p-8 flex items-center justify-center">
                <div className="text-center">
                  <div className="inline-block bg-white p-3 rounded-lg shadow-sm mb-3">
                    <img 
                      src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://gourmet-restaurant.com/table/12" 
                      alt="QR Code for Table 12" 
                      className="w-32 h-32"
                    />
                  </div>
                  <p className="font-medium">Table #12</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
