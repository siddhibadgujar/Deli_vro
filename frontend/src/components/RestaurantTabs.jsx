import React, { useState, useEffect } from 'react';
import { Star, Clock } from 'lucide-react';

const RestaurantTabs = ({ activeTab, setActiveTab, restaurant }) => {
    const [isSticky, setIsSticky] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const heroHeight = 400; // Approx hero height
            const offset = window.scrollY;
            setIsSticky(offset > heroHeight - 80);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const tabs = ["Overview", "Order Online", "Photos", "Reviews"];

    return (
        <div className={`sticky top-0 z-40 bg-white transition-all duration-300 ${isSticky ? 'shadow-md border-b border-gray-100' : ''}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Left: Tabs (and Mini Header when sticky) */}
                    <div className="flex items-center gap-8 h-full">
                        {/* Mini Header Info (Visible only when sticky) */}
                        <div className={`flex flex-col justify-center transition-all duration-300 ${isSticky ? 'opacity-100 w-auto mr-8' : 'opacity-0 w-0 overflow-hidden mr-0'}`}>
                            <h3 className="font-bold text-gray-800 text-sm whitespace-nowrap">{restaurant?.name || "Restaurant"}</h3>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span className="flex items-center gap-0.5 text-emerald-700 font-bold bg-emerald-50 px-1 rounded">
                                    <Star className="w-3 h-3 fill-current" /> 4.2
                                </span>
                                <span>•</span>
                                <span>35 mins</span>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-4 md:gap-6 h-full overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap px-4 md:px-0 flex-1 md:flex-none">
                            {tabs.map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`relative h-full px-1 text-sm md:text-base font-medium transition-colors shrink-0 ${activeTab === tab
                                        ? 'text-red-500'
                                        : 'text-gray-500 hover:text-gray-800'
                                        }`}
                                >
                                    {tab}
                                    {activeTab === tab && (
                                        <span className="absolute bottom-0 left-0 w-full h-1 bg-red-500 rounded-t-full" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="hidden md:flex items-center gap-4">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search in menu..."
                                className="bg-gray-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 w-48"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantTabs;
