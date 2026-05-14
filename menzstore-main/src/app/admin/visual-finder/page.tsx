'use client';

import { useState, useEffect } from 'react';
import { searchOutfitAI } from '@/app/actions/vision-actions';
import { Search, Camera, AlertCircle, Check, Loader2 } from 'lucide-react';

export default function VisualFinder() {
  const [isSearching, setIsSearching] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [realResults, setRealResults] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Clean up memory when the component closes (Prevent Memory Leaks)
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 👇 MEMORY FIX: Use createObjectURL instead of FileReader
    // This creates a lightweight pointer instead of a heavy data string
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);

    // Prepare UI for search
    setIsSearching(true);
    setErrorMsg(null);
    setRealResults([]);

    // Create form data
    const formData = new FormData();
    formData.append("image", file);

    try {
      // Call the AI backend
      const response = await searchOutfitAI(formData);

      if (response.success && response.results) {
        setRealResults(response.results);
      } else {
        setErrorMsg(response.error || "Could not find any matching outfits.");
      }
    } catch (err) {
      setErrorMsg("Something went wrong. Please try a smaller image.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCopy = (link: string, index: number) => {
    navigator.clipboard.writeText(link);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] pt-24 pb-32 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-black flex items-center gap-3">
            <Search className="w-8 h-8 md:w-10 md:h-10 text-black" />
            Visual Link Finder
          </h1>
          <p className="text-gray-500 mt-2 text-sm md:text-base">
            Upload an outfit image to instantly scan Myntra, Amazon, and Flipkart for exact matches.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Image Upload Area */}
          <div className="lg:col-span-1">
            <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 h-full flex flex-col">
              <label className="block text-sm font-bold text-gray-700 mb-4 pl-1 uppercase tracking-wide">Target Image</label>
              
              <div className="relative group flex-grow min-h-[300px] border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center bg-gray-50 overflow-hidden hover:bg-gray-100 transition-colors">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imagePreview} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-6">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100">
                      <Camera className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-500 font-bold">Tap to Upload</p>
                    <p className="text-xs text-gray-400 mt-1">Supports JPG, PNG</p>
                  </div>
                )}
                
                {/* Invisible File Input */}
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  onChange={handleImageUpload}
                />
              </div>
            </div>
          </div>

          {/* Right: Search Results Area */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 h-full min-h-[400px]">
              
              {isSearching ? (
                <div className="flex flex-col items-center justify-center h-full py-20 text-center animate-in fade-in">
                  <Loader2 className="w-12 h-12 text-black animate-spin mb-4" />
                  <h3 className="text-lg font-bold text-black">Scanning Marketplaces...</h3>
                  <p className="text-sm text-gray-400 mt-2">Analyzing image patterns & finding links.</p>
                </div>
              ) : errorMsg ? (
                <div className="flex flex-col items-center justify-center h-full py-20 text-center text-red-500 border-2 border-dashed border-red-100 rounded-3xl bg-red-50/50">
                  <AlertCircle className="w-10 h-10 mb-3 text-red-400" />
                  <p className="font-bold">{errorMsg}</p>
                  <p className="text-sm mt-2 text-red-400">Try a clearer image showing the clothing item.</p>
                </div>
              ) : !imagePreview ? (
                <div className="flex flex-col items-center justify-center h-full py-20 text-center text-gray-400 border-2 border-dashed border-gray-100 rounded-3xl">
                  <Search className="w-10 h-10 mb-3 text-gray-300" />
                  <p className="font-medium">Upload an image to see real AI matches here.</p>
                </div>
              ) : realResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-20 text-center text-gray-500 border-2 border-dashed border-gray-100 rounded-3xl">
                   <AlertCircle className="w-10 h-10 mb-3 text-gray-300" />
                  <p className="font-bold">No exact matches found.</p>
                  <p className="text-sm mt-2 text-gray-400">The AI couldn't find this item on Amazon, Flipkart, or Myntra.</p>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-bottom-4">
                  <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                    <h3 className="font-bold text-lg text-black">Matches Found</h3>
                    <span className="text-xs font-bold bg-green-100 text-green-700 px-3 py-1 rounded-full border border-green-200">
                      {realResults.length} Items
                    </span>
                  </div>

                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {realResults.map((result, index) => (
                      <div key={index} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-gray-300 hover:shadow-md transition-all bg-white group">
                        <div className="flex items-center gap-4 overflow-hidden">
                          <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 shrink-0 relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={result.image} alt={result.title} className="w-full h-full object-cover" />
                          </div>
                          
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-black truncate pr-4">{result.title}</p>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-opacity-10 ${result.color.replace('text-', 'bg-')} ${result.color}`}>
                                {result.platform}
                              </span>
                              <span className="text-xs text-gray-500 font-bold">{result.price}</span>
                            </div>
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => handleCopy(result.link, index)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all w-[100px] text-center shrink-0 border ${
                            copiedIndex === index 
                              ? 'bg-black text-white border-black' 
                              : 'bg-white text-black border-gray-200 group-hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {copiedIndex === index ? (
                            <span className="flex items-center justify-center gap-1"><Check size={12}/> Copied</span>
                          ) : 'Copy Link'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}