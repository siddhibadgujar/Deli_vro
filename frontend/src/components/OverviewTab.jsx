import React from 'react';
import { MapPin, Clock, DollarSign, CheckCircle } from 'lucide-react';
import MapComponent from './MapComponent';

const OverviewTab = ({ restaurant }) => {
    if (!restaurant) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column: Info */}
            <div className="md:col-span-2 space-y-8">

                {/* About */}
                <section>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">About this place</h3>

                    <div className="flex flex-wrap gap-4 mb-6">
                        {restaurant.cuisines.map((cuisine, idx) => (
                            <span key={idx} className="px-3 py-1 bg-neutral-100 text-neutral-600 rounded-full text-sm border border-neutral-200">
                                {cuisine}
                            </span>
                        ))}
                    </div>

                    <p className="text-gray-600 leading-relaxed mb-6">
                        {restaurant.description || "A wonderful place to enjoy authentic flavors and good vibes. Known for fresh ingredients and friendly service."}
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 text-gray-700">
                            <Clock className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-400 font-medium uppercase">Opening Hours</p>
                                <p className="font-semibold">Today 11am – 11pm</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-gray-700">
                            <DollarSign className="w-5 h-5 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-400 font-medium uppercase">Average Cost</p>
                                <p className="font-semibold">₹{restaurant.costForTwo} for two (approx.)</p>
                            </div>
                        </div>
                    </div>
                </section>

                <hr className="border-gray-100" />

                {/* Facilities (Static for now, can be dynamic later) */}
                <section>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Facilities</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {["Air Conditioned", "Parking Available", "Card Payment", "Takeaway Available"].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 text-gray-600">
                                <CheckCircle className="w-4 h-4 text-emerald-500" />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Right Column: Address/Map Card */}
            <div className="md:col-span-1">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-24">
                    <h3 className="font-bold text-gray-800 mb-2">Call</h3>
                    <p className="text-orange-500 font-medium mb-6">{restaurant.phone}</p>

                    <h3 className="font-bold text-gray-800 mb-2">Direction</h3>
                    <div className="w-full h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center text-gray-400 text-sm">
                        {restaurant.location && restaurant.location.coordinates ? (
                            <MapComponent
                                lat={restaurant.location.coordinates[1]}
                                lng={restaurant.location.coordinates[0]}
                                restaurantName={restaurant.name}
                                address={restaurant.address}
                            />
                        ) : (
                            "Map Data Unavailable"
                        )}
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4">
                        {restaurant.address}, {restaurant.area}, {restaurant.city}
                    </p>
                    <div className="flex items-center gap-2 cursor-pointer text-gray-500 hover:text-gray-800 transition-colors">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm underline">Get Directions</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OverviewTab;
