import React, { useState, useRef, useEffect } from "react";
import { GoogleMap, Marker, useLoadScript, Autocomplete } from "@react-google-maps/api";

interface ListingImages {
    farm: string[];
    products: string[];
    certifications: string[];
    map?: string;
}

interface Listing {
    _id: string;
    title: string;
    description: string;
    price: number;
    quantity: number;
    farmLocation: string;
    yield?: number;
    rating?: number;
    certification?: string[];
    images?: ListingImages;
    location?: { lat?: number; lng?: number };
}

interface EditListingProps {
    listing: Listing;
    onClose: () => void;
    onSuccess: () => void;
}

const mapContainerStyle = { width: "100%", height: "300px" };
const defaultCenter = { lat: 6.9271, lng: 79.8612 };

const EditListing: React.FC<EditListingProps> = ({ listing, onClose, onSuccess }) => {
    const [formState, setFormState] = useState({
        title: listing.title || "",
        description: listing.description || "",
        price: listing.price || 0,
        quantity: listing.quantity || 0,
        farmLocation: listing.farmLocation || "",
        yield: listing.yield || "",
        rating: listing.rating || "",
        certification: listing.certification?.join(", ") || "",
        lat: listing.location?.lat || 0,
        lng: listing.location?.lng || 0,
    });

    const [imagesState, setImagesState] = useState<ListingImages>({
        farm: listing.images?.farm || [],
        products: listing.images?.products || [],
        certifications: listing.images?.certifications || [],
        map: listing.images?.map || "",
    });

    const [newFiles, setNewFiles] = useState<Record<keyof ListingImages, File[]>>({
        farm: [],
        products: [],
        certifications: [],
        map: [],
    });

    const [replaceIndexes, setReplaceIndexes] = useState<Record<string, number[]>>({});
    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
    const [fullscreen, setFullscreen] = useState<{ section: keyof ListingImages; index: number } | null>(null);

    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
        libraries: ["places"],
    });

    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!formState.title.trim()) newErrors.title = "Title is required";
        if (!formState.description.trim()) newErrors.description = "Description is required";
        if (!formState.price || Number(formState.price) <= 0) newErrors.price = "Price must be greater than 0";
        if (!formState.quantity || Number(formState.quantity) < 100) newErrors.quantity = "Quantity must be at least 100";
        if (!formState.farmLocation.trim()) newErrors.farmLocation = "Farm location is required";
        if (formState.yield && Number(formState.yield) < 200) newErrors.yield = "Yield cannot be less than 200";
        if (!imagesState.farm || imagesState.farm.length === 0) newErrors.farm = "At least one farm image is required";
        if (!imagesState.products || imagesState.products.length === 0) newErrors.products = "At least one product image is required";
        if (!imagesState.map) newErrors.map = "Map image is required";
        if (!formState.lat || !formState.lng) newErrors.location = "Please select a location on the map";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    useEffect(() => {
        validate();
    }, [formState, imagesState]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleBlur = (field: string) => setTouched(prev => ({ ...prev, [field]: true }));

    const handleFilesChange = (section: keyof ListingImages, e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const filesArray = Array.from(e.target.files);

        // Get the replace index BEFORE shifting
        const replaceIdx = replaceIndexes[section]?.[0];
        const isReplacing = replaceIdx !== undefined;

        // Update preview images
        setImagesState(prev => {
            let currentImages = Array.isArray(prev[section])
                ? [...prev[section] as string[]]
                : prev[section] ? [prev[section] as string] : [];

            if (isReplacing) {
                // Replace the specific image
                currentImages[replaceIdx] = URL.createObjectURL(filesArray[0]);
            } else {
                // Add new images up to limit
                const limit = section === "map" ? 1 : 5;
                for (let i = 0; i < filesArray.length && currentImages.length < limit; i++) {
                    currentImages.push(URL.createObjectURL(filesArray[i]));
                }
            }

            return { ...prev, [section]: section === "map" ? currentImages[0] : currentImages };
        });

        // Update actual files for upload
        setNewFiles(prev => {
            if (section === "map") {
                return { ...prev, map: [filesArray[0]] };
            } else {
                const currentFiles = [...(prev[section] as File[] || [])];

                if (isReplacing) {
                    // Replace the file at specific index
                    currentFiles[replaceIdx] = filesArray[0];
                } else {
                    // Add new files
                    currentFiles.push(...filesArray);
                }

                return { ...prev, [section]: currentFiles };
            }
        });

        // Clear the replace index after use
        if (isReplacing) {
            setReplaceIndexes(prev => {
                const newIndexes = { ...prev };
                newIndexes[section] = newIndexes[section].slice(1);
                return newIndexes;
            });
        }

        e.target.value = "";
    };

    const handleRemoveImage = (section: keyof ListingImages, idx: number) => {
        setImagesState(prev => {
            const currentImages = Array.isArray(prev[section])
                ? [...prev[section] as string[]]
                : prev[section] ? [prev[section] as string] : [];
            currentImages.splice(idx, 1);
            return { ...prev, [section]: section === "map" ? "" : currentImages };
        });

        setNewFiles(prev => {
            if (section === "map") return { ...prev, map: [] };
            const currentFiles = [...(prev[section] as File[] || [])];
            currentFiles.splice(idx, 1);
            return { ...prev, [section]: currentFiles };
        });

        setFullscreen(null);
    };

    const handleReplaceImage = (section: keyof ListingImages, idx: number) => {
        const fileInput = fileInputRefs.current[section];
        if (fileInput) {
            // Set the replace index BEFORE triggering file input
            setReplaceIndexes(prev => ({
                ...prev,
                [section]: [...(prev[section] || []), idx]
            }));
            fileInput.click();
        }
    };

    const openFullscreen = (section: keyof ListingImages, index: number) => setFullscreen({ section, index });
    const closeFullscreen = () => setFullscreen(null);

    const nextImage = () => {
        if (!fullscreen) return;
        const imgs = Array.isArray(imagesState[fullscreen.section])
            ? imagesState[fullscreen.section] as string[]
            : imagesState[fullscreen.section] ? [imagesState[fullscreen.section] as string] : [];
        setFullscreen({ ...fullscreen, index: (fullscreen.index + 1) % imgs.length });
    };

    const prevImage = () => {
        if (!fullscreen) return;
        const imgs = Array.isArray(imagesState[fullscreen.section])
            ? imagesState[fullscreen.section] as string[]
            : imagesState[fullscreen.section] ? [imagesState[fullscreen.section] as string] : [];
        setFullscreen({ ...fullscreen, index: (fullscreen.index - 1 + imgs.length) % imgs.length });
    };

    const onLoadAutocomplete = (autoC: google.maps.places.Autocomplete) => setAutocomplete(autoC);

    const onPlaceChanged = () => {
        if (!autocomplete) return;
        const place = autocomplete.getPlace();
        if (!place.geometry?.location) return;
        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        setFormState(prev => ({ ...prev, lat, lng, farmLocation: place.formatted_address || "" }));
        map?.panTo({ lat, lng });
        map?.setZoom(15);
    };

    const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        setFormState(prev => ({ ...prev, lat: e.latLng!.lat(), lng: e.latLng!.lng() }));
    };

    const handleSubmit = async () => {
        if (!validate()) {
            Object.keys(formState).forEach(field => setTouched(prev => ({ ...prev, [field]: true })));
            Object.keys(imagesState).forEach(field => setTouched(prev => ({ ...prev, [field]: true })));
            alert("Please fix errors before submitting");
            return;
        }

        setIsSubmitting(true);

        try {
            const formData = new FormData();

            // Add text fields
            formData.append("title", formState.title);
            formData.append("description", formState.description);
            formData.append("price", formState.price.toString());
            formData.append("quantity", formState.quantity.toString());
            formData.append("farmLocation", formState.farmLocation);
            formData.append("lat", formState.lat.toString());
            formData.append("lng", formState.lng.toString());

            if (formState.yield) formData.append("yield", formState.yield.toString());
            if (formState.rating) formData.append("rating", formState.rating.toString());
            if (formState.certification) formData.append("certification", formState.certification);

            // Add current images state (so backend knows which images to keep)
            formData.append("imagesState", JSON.stringify(imagesState));

            // Add new image files
            (["farm", "products", "certifications"] as const).forEach(section => {
                const files = newFiles[section] as File[];
                files.forEach(file => {
                    formData.append(section, file);
                });
            });

            // Add map image if new
            if (newFiles.map && newFiles.map.length > 0) {
                formData.append("map", newFiles.map[0]);
            }

            // Get auth token
            const user = window.localStorage.getItem("user");
            const token = user ? JSON.parse(user).token : null;

            if (!token) {
                throw new Error("Authentication required. Please log in again.");
            }

            const response = await fetch(`http://localhost:5001/api/listings/${listing._id}`, {
                method: "PUT",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Failed to update listing");
            }

            alert("Listing updated successfully!");
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Update error:", error);
            alert(error.message || "Failed to update listing. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loadError) return <div className="text-red-500">Error loading Google Maps</div>;
    if (!isLoaded) return <div className="text-gray-500">Loading Map...</div>;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, #10b981, #059669);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, #059669, #047857);
                }
                .custom-scrollbar::-webkit-scrollbar-button {
                    display: none;
                    height: 0;
                    width: 0;
                }
                .custom-scrollbar {
                    scrollbar-width: thin;
                    scrollbar-color: #10b981 transparent;
                }
            `}</style>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto custom-scrollbar">
                {/* Header */}
                <div className="sticky top-0 bg-gradient-to-r from-green-600 to-green-700 text-white px-8 py-6 rounded-t-2xl flex items-center justify-between z-10">
                    <div>
                        <h3 className="text-3xl font-bold">Edit Listing</h3>
                        <p className="text-green-100 text-sm mt-1">Update your product listing information</p>
                    </div>
                    <button onClick={onClose} className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors" disabled={isSubmitting}>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    {/* Basic Information Section */}
                    <div className="space-y-6">
                        <h4 className="text-xl font-bold text-gray-800 border-b-2 border-green-500 pb-2 flex items-center gap-2">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Basic Information
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Product Title *</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formState.title}
                                    onChange={handleInputChange}
                                    onBlur={() => handleBlur("title")}
                                    placeholder="e.g., Premium Coconuts from Galle"
                                    className={`w-full border-2 rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.title && touched.title ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-green-500"}`}
                                />
                                {errors.title && touched.title && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.title}</p>}
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                                <textarea
                                    name="description"
                                    value={formState.description}
                                    onChange={handleInputChange}
                                    onBlur={() => handleBlur("description")}
                                    rows={4}
                                    placeholder="Describe your product in detail..."
                                    className={`w-full border-2 rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 resize-none ${errors.description && touched.description ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-green-500"}`}
                                />
                                {errors.description && touched.description && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.description}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Price (Rs.) *</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">Rs.</span>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formState.price}
                                        onChange={handleInputChange}
                                        onBlur={() => handleBlur("price")}
                                        placeholder="0.00"
                                        className={`w-full border-2 rounded-xl pl-12 pr-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.price && touched.price ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-green-500"}`}
                                    />
                                </div>
                                {errors.price && touched.price && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.price}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity *</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={formState.quantity}
                                    onChange={handleInputChange}
                                    onBlur={() => handleBlur("quantity")}
                                    placeholder="Min. 100"
                                    className={`w-full border-2 rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.quantity && touched.quantity ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-green-500"}`}
                                />
                                {errors.quantity && touched.quantity && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.quantity}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Yield (Optional)</label>
                                <input
                                    type="number"
                                    name="yield"
                                    value={formState.yield}
                                    onChange={handleInputChange}
                                    onBlur={() => handleBlur("yield")}
                                    placeholder="Min. 200"
                                    className={`w-full border-2 rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.yield && touched.yield ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-green-500"}`}
                                />
                                {errors.yield && touched.yield && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.yield}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Certifications (Optional)</label>
                                <input
                                    type="text"
                                    name="certification"
                                    value={formState.certification}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Organic, Fair Trade"
                                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location Section */}
                    <div className="space-y-6">
                        <h4 className="text-xl font-bold text-gray-800 border-b-2 border-green-500 pb-2 flex items-center gap-2">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Farm Location
                        </h4>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Search Location *</label>
                                <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
                                    <input
                                        type="text"
                                        placeholder="Search for your farm location..."
                                        value={formState.farmLocation}
                                        onChange={e => setFormState(prev => ({ ...prev, farmLocation: e.target.value }))}
                                        onBlur={() => handleBlur("farmLocation")}
                                        className={`w-full border-2 rounded-xl px-4 py-3 transition-all focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.farmLocation && touched.farmLocation ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-green-500"}`}
                                    />
                                </Autocomplete>
                                {errors.farmLocation && touched.farmLocation && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.farmLocation}</p>}
                                {errors.location && <p className="text-red-500 text-sm mt-1 flex items-center gap-1"><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>{errors.location}</p>}
                            </div>

                            <div className="rounded-xl overflow-hidden border-2 border-gray-200 shadow-md">
                                <GoogleMap
                                    mapContainerStyle={mapContainerStyle}
                                    zoom={10}
                                    center={formState.lat && formState.lng ? { lat: formState.lat, lng: formState.lng } : defaultCenter}
                                    onLoad={(mapInstance: google.maps.Map) => setMap(mapInstance)}
                                >
                                    <Marker
                                        position={formState.lat && formState.lng ? { lat: formState.lat, lng: formState.lng } : defaultCenter}
                                        draggable
                                        onDragEnd={handleMarkerDragEnd}
                                    />
                                </GoogleMap>
                            </div>
                            <p className="text-sm text-gray-600 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Drag the marker to adjust the exact location
                            </p>
                        </div>
                    </div>

                    {/* Images Section */}
                    <div className="space-y-6">
                        <h4 className="text-xl font-bold text-gray-800 border-b-2 border-green-500 pb-2 flex items-center gap-2">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            Product Images
                        </h4>

                        {(Object.keys(imagesState) as (keyof ListingImages)[]).map(section => {
                            const sectionImages: string[] = Array.isArray(imagesState[section])
                                ? imagesState[section] as string[]
                                : imagesState[section] ? [imagesState[section] as string] : [];
                            const sectionLabels = {
                                farm: "Farm Photos",
                                products: "Product Photos",
                                certifications: "Certification Photos",
                                map: "Map Screenshot"
                            };

                            return (
                                <div key={section} className={`bg-gray-50 rounded-xl p-6 border-2 ${errors[section] && touched[section] ? "border-red-400" : "border-gray-200"}`}>
                                    <label className="block text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                                        {sectionLabels[section]}
                                        <span className="text-red-500">*</span>
                                        <span className="text-xs font-normal text-gray-500">({section === "map" ? "1 image" : "Up to 5 images"})</span>
                                    </label>

                                    <div className="flex items-center gap-4 flex-wrap">
                                        {sectionImages.map((img, idx) => (
                                            <div
                                                key={idx}
                                                className="relative group cursor-pointer rounded-xl overflow-hidden border-2 border-gray-300 hover:border-green-500 transition-all shadow-md hover:shadow-lg transform hover:scale-105"
                                                onClick={() => openFullscreen(section, idx)}
                                            >
                                                <img
                                                    src={img}
                                                    alt={`${section}-${idx}`}
                                                    className="w-24 h-24 object-cover"
                                                />
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </div>
                                            </div>
                                        ))}

                                        {sectionImages.length < (section === "map" ? 1 : 5) && (
                                            <button
                                                type="button"
                                                className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-all flex flex-col items-center justify-center gap-1 text-gray-500 hover:text-green-600"
                                                onClick={() => fileInputRefs.current[section]?.click()}
                                            >
                                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                                </svg>
                                                <span className="text-xs font-medium">Add</span>
                                            </button>
                                        )}

                                        <input
                                            type="file"
                                            accept="image/*"
                                            style={{ display: "none" }}
                                            ref={el => { fileInputRefs.current[section] = el; }}
                                            multiple={section !== "map"}
                                            onChange={e => handleFilesChange(section, e)}
                                        />
                                    </div>
                                    {errors[section] && touched[section] && (
                                        <p className="text-red-500 text-sm mt-3 flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                            </svg>
                                            {errors[section]}
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Fullscreen Modal */}
                {fullscreen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm">
                        <button
                            className="absolute top-4 right-4 text-white hover:bg-white/20 p-3 rounded-full transition-colors z-10"
                            onClick={closeFullscreen}
                        >
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        <div className="relative max-w-5xl w-full px-4">
                            <img
                                src={(Array.isArray(imagesState[fullscreen.section])
                                    ? imagesState[fullscreen.section] as string[]
                                    : imagesState[fullscreen.section] ? [imagesState[fullscreen.section] as string] : [])[fullscreen.index]}
                                alt="fullscreen"
                                className="max-h-[80vh] w-auto mx-auto rounded-xl shadow-2xl"
                            />

                            <div className="flex justify-center gap-3 mt-6">
                                <button
                                    className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-xl font-semibold transition-colors shadow-lg flex items-center gap-2"
                                    onClick={() => handleReplaceImage(fullscreen.section, fullscreen.index)}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Replace
                                </button>
                                <button
                                    className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors shadow-lg flex items-center gap-2"
                                    onClick={() => handleRemoveImage(fullscreen.section, fullscreen.index)}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Remove
                                </button>
                            </div>

                            <button
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 p-4 rounded-full transition-colors"
                                onClick={prevImage}
                            >
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <button
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 p-4 rounded-full transition-colors"
                                onClick={nextImage}
                            >
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                )}

                {/* Footer Actions */}
                <div className="sticky bottom-0 bg-gray-50 px-8 py-6 rounded-b-2xl border-t border-gray-200 flex justify-end gap-4">
                    <button
                        className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Updating...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Update Listing
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditListing;