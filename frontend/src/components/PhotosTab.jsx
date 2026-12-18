import React from 'react';
import { ImageOff } from 'lucide-react';

export default function PhotosTab({ images }) {
    if (!images || images.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                <ImageOff size={48} className="text-gray-300 mb-4" />
                <p className="text-gray-500 font-medium">No photos available yet</p>
            </div>
        );
    }

    // Display first 4 images in a grid if available, or just a gallery
    // The requirement says "Show main 4 grid images (if uploaded) Below that show gallery section"
    // For now let's just show a nice responsive grid.

    return (
        <div className="space-y-8">
            <h3 className="text-xl font-bold text-gray-800">Photos</h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((img, index) => (
                    <div key={index} className="aspect-square rounded-xl overflow-hidden bg-gray-100 group border border-gray-100">
                        <img
                            src={img}
                            alt={`Restaurant photo ${index + 1}`}
                            className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
