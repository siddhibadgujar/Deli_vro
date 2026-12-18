import API_BASE_URL from '../../config';
import { useEffect, useState } from "react";
import { Upload, Trash2, Image as ImageIcon, Star } from "lucide-react";
import Popup from "../../components/Popup";

export default function Photos() {
    const [mainImages, setMainImages] = useState([]);
    const [galleryPhotos, setGalleryPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploadingMain, setUploadingMain] = useState(false);
    const [uploadingGallery, setUploadingGallery] = useState(false);
    const [popup, setPopup] = useState(null);

    const token = localStorage.getItem("token");

    useEffect(() => {
        fetchAllPhotos();
    }, []);

    const fetchAllPhotos = async () => {
        try {
            // Fetch Main Images (from Restaurant model)
            const resRest = await fetch(`${API_BASE_URL}/api/restaurants/my`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const restData = await resRest.json();

            // Fetch Gallery Photos (from Photo model)
            const resPhotos = await fetch(`${API_BASE_URL}/api/photos`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const photosData = await resPhotos.json();

            if (resRest.ok) setMainImages(restData.mainImages || []);
            if (resPhotos.ok) setGalleryPhotos(photosData);

        } catch (error) {
            console.error("Error fetching photos:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        if (type === "main") setUploadingMain(true);
        else setUploadingGallery(true);

        const formData = new FormData();
        formData.append("image", file);
        formData.append("type", type);

        try {
            const res = await fetch(`${API_BASE_URL}/api/photos`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });
            const data = await res.json();

            if (res.ok) {
                if (type === "main") {
                    setMainImages([...mainImages, data.imageUrl]);
                } else {
                    setGalleryPhotos([data, ...galleryPhotos]);
                }
                setPopup({ type: "success", message: "Photo uploaded successfully" });
            } else {
                setPopup({ type: "error", message: data.message });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Upload failed" });
        } finally {
            setUploadingMain(false);
            setUploadingGallery(false);
        }
    };

    const handleDelete = async (idOrUrl, type) => {
        if (!window.confirm("Delete this photo?")) return;

        try {
            let url, body;
            if (type === "main") {
                url = `${API_BASE_URL}/api/photos/main`;
                body = JSON.stringify({ imageUrl: idOrUrl });
            } else {
                url = `${API_BASE_URL}/api/photos/${idOrUrl}`;
            }

            const res = await fetch(url, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: type === "main" ? body : undefined
            });

            if (res.ok) {
                if (type === "main") {
                    setMainImages(mainImages.filter(img => img !== idOrUrl));
                } else {
                    setGalleryPhotos(galleryPhotos.filter(p => p._id !== idOrUrl));
                }
                setPopup({ type: "success", message: "Photo deleted" });
            }
        } catch (error) {
            setPopup({ type: "error", message: "Delete failed" });
        }
    };

    if (loading) return <div className="p-10 text-center text-slate-500">Loading photos...</div>;

    return (
        <div className="max-w-6xl mx-auto pb-20 space-y-12">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Photos Manager</h1>
                <p className="text-slate-500">Manage your restaurant's visual appeal</p>
            </div>

            {/* MAIN IMAGES SECTION */}
            <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Star size={20} className="text-amber-500 fill-amber-500" />
                            Main Hero Images
                        </h2>
                        <p className="text-sm text-slate-500">These up to 4 images appear at the top of your page. High quality required.</p>
                    </div>
                    {mainImages.length < 4 && (
                        <label className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition cursor-pointer ${uploadingMain ? "opacity-70 pointer-events-none" : ""}`}>
                            <Upload size={16} />
                            {uploadingMain ? "Uploading..." : "Add Hero Image"}
                            <input type="file" hidden accept="image/*" onChange={(e) => handleUpload(e, "main")} disabled={uploadingMain} />
                        </label>
                    )}
                </div>

                {mainImages.length === 0 ? (
                    <div className="p-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                        <p className="text-slate-500">No hero images yet. Add some to make your restaurant look professional.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {mainImages.map((img, index) => (
                            <div key={index} className="relative group aspect-video rounded-xl overflow-hidden bg-slate-100 shadow-sm">
                                <img src={img} alt="Hero" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        onClick={() => handleDelete(img, "main")}
                                        className="p-2 bg-white text-red-500 rounded-full hover:bg-red-50 transition"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* GALLERY SECTION */}
            <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <ImageIcon size={20} className="text-[#0F4C5C]" />
                            Gallery
                        </h2>
                        <p className="text-sm text-slate-500">Unlimited photos of your food, ambiance, and events.</p>
                    </div>
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F4C5C] text-white text-sm font-medium hover:bg-[#0c3f4b] transition cursor-pointer ${uploadingGallery ? "opacity-70 pointer-events-none" : ""}`}>
                        <Upload size={16} />
                        {uploadingGallery ? "Uploading..." : "Add Photo"}
                        <input type="file" hidden accept="image/*" onChange={(e) => handleUpload(e, "gallery")} disabled={uploadingGallery} />
                    </label>
                </div>

                {galleryPhotos.length === 0 ? (
                    <div className="p-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 text-center">
                        <div className="w-12 h-12 bg-slate-200 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3">
                            <ImageIcon size={24} />
                        </div>
                        <p className="text-slate-500">Gallery is empty.</p>
                    </div>
                ) : (
                    <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
                        {galleryPhotos.map(photo => (
                            <div key={photo._id} className="break-inside-avoid relative group rounded-2xl overflow-hidden bg-slate-100 shadow-sm hover:shadow-md transition">
                                <img src={photo.imageUrl} alt="Gallery" className="w-full h-auto block" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        onClick={() => handleDelete(photo._id, "gallery")}
                                        className="p-2 bg-white text-red-500 rounded-full hover:bg-red-50 transition"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {popup && <Popup type={popup.type} message={popup.message} onClose={() => setPopup(null)} />}
        </div>
    );
}
