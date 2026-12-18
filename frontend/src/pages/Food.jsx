import Navbar from "../components/Navbar";
import WhatsOnYourMind from "../components/WhatsOnYourMind";
import RestaurantSection from "../sections/RestaurantSection";

export default function Food() {
  return (
    <div className="bg-gray-100 min-h-screen">
      <Navbar />
      <WhatsOnYourMind />
      <RestaurantSection />
    </div>
  );
}