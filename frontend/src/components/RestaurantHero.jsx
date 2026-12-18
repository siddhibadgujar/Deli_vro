import React from 'react';

const RestaurantHero = ({ images, owner }) => {
    // Placeholder images if none provided
    const displayImages = images && images.length >= 4
        ? images.slice(0, 4)
        : [
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=1000&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=1000&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1550966871-3ed3c47e2ce2?q=80&w=1000&auto=format&fit=crop"
        ];

    return (
        <div className="w-full h-[400px] grid grid-cols-4 grid-rows-2 gap-2 mb-8 relative z-0">
            {/* Main large image */}
            <div className="col-span-2 row-span-2 relative overflow-hidden rounded-l-xl cursor-pointer group">
                <img
                    src={displayImages[0]}
                    alt="Restaurant Ambiance"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />

                {/* OWNER BADGE */}
                {owner && (
                    <div className="absolute bottom-4 left-4 flex items-center gap-3 bg-black/40 backdrop-blur-md text-white p-2 pr-4 rounded-full border border-white/20 shadow-xl z-20 transition-transform hover:scale-105 cursor-pointer">
                        <div className="w-10 h-10 rounded-full border border-white/40 overflow-hidden shadow-inner bg-slate-800 shrink-0">
                            {owner.photo ? (
                                <img src={owner.photo} alt={owner.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center font-bold text-sm">
                                    {owner.name ? owner.name.charAt(0).toUpperCase() : 'O'}
                                </div>
                            )}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-300 font-medium uppercase tracking-wider leading-none mb-0.5">Managed by</span>
                            <span className="text-sm font-bold leading-none">{owner.name || 'Owner'}</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Top right */}
            <div className="col-span-2 row-span-1 relative overflow-hidden rounded-tr-xl cursor-pointer group">
                <img
                    src={displayImages[1]}
                    alt="Food Detail"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
            </div>

            {/* Bottom right 1 */}
            <div className="col-span-1 row-span-1 relative overflow-hidden cursor-pointer group">
                <img
                    src={displayImages[2]}
                    alt="Interior"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
            </div>

            {/* Bottom right 2 with view gallery overlay */}
            <div className="col-span-1 row-span-1 relative overflow-hidden rounded-br-xl cursor-pointer group">
                <img
                    src={displayImages[3]}
                    alt="Dish"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <span className="text-white font-medium text-lg">View Gallery</span>
                </div>
            </div>
        </div>
    );
};

export default RestaurantHero;
