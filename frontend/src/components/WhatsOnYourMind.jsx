import { useRef } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { motion } from "framer-motion";

const items = [
  { name: "Pizza", img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=400&fit=crop" },
  { name: "Burger", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop" },
  { name: "Sushi", img: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=400&fit=crop" },
  { name: "Dessert", img: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=400&fit=crop" },
  { name: "Salad", img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop" },
  { name: "Coffee", img: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=400&h=400&fit=crop" },
  { name: "Healthy", img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop" },
  { name: "Biryani", img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=400&fit=crop" },
  { name: "Pasta", img: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=400&h=400&fit=crop" },
  { name: "Tacos", img: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400&h=400&fit=crop" }
];

export default function WhatsOnYourMind() {
  const scrollRef = useRef(null);

  const scrollLeft = () => {
    scrollRef.current.scrollBy({
      left: -300,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    scrollRef.current.scrollBy({
      left: 300,
      behavior: "smooth",
    });
  };

  return (
    <section className="mt-6 px-4">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">
          What’s on your mind?
        </h2>

        {/* ARROWS */}
        <div className="flex gap-2">
          <button
            onClick={scrollLeft}
            className="w-9 h-9 rounded-full
                       border border-gray-300
                       flex items-center justify-center
                       hover:bg-gray-100 transition"
          >
            <FiChevronLeft size={18} />
          </button>
          <button
            onClick={scrollRight}
            className="w-9 h-9 rounded-full
                       border border-gray-300
                       flex items-center justify-center
                       hover:bg-gray-100 transition"
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* SCROLL CONTAINER */}
      <div
        ref={scrollRef}
        className="
          flex gap-6
          overflow-x-hidden
        "
      >
        {items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10px" }}
            transition={{ delay: index * 0.05, duration: 0.5 }}
            className="min-w-[96px] flex flex-col items-center justify-center mb-6 gap-2"
          >
            <div
              className="w-24 h-24 rounded-full
                         bg-white shadow-sm
                         flex items-center justify-center
                         hover:scale-110 transition-transform duration-300 cursor-pointer"
            >
              <img
                src={item.img}
                alt={item.name}
                className="w-24 h-24 object-cover rounded-full shadow-md border-2 border-white"
                loading="lazy"
              />
            </div>
            <span className="text-sm font-medium text-gray-700">{item.name}</span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}