import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import LoginModal from "@/components/LoginModal";
import { Upload as UploadIcon, X, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const roomTypes = [
  { value: "living-room", label: "Living Room" },
  { value: "bedroom", label: "Bedroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "bathroom", label: "Bathroom" },
  { value: "office", label: "Office" },
  { value: "dining-room", label: "Dining Room" },
  { value: "kids-room", label: "Kids Room" },
];

const roomStyleOptions: Record<string, { value: string; label: string }[]> = {
  "living-room": [
    { value: "cozy-living", label: "Cozy Living Room" },
    { value: "tv-entertainment", label: "TV Entertainment Setup" },
    { value: "minimal-living", label: "Minimal Living Room" },
    { value: "luxury-living", label: "Luxury Living Room" },
    { value: "family-seating", label: "Family Seating Area" },
  ],
  bedroom: [
    { value: "cozy-bedroom", label: "Cozy Bedroom" },
    { value: "romantic-bedroom", label: "Romantic Bedroom" },
    { value: "minimal-bedroom", label: "Minimal Bedroom" },
    { value: "luxury-bedroom", label: "Luxury Bedroom" },
    { value: "warm-lighting-bedroom", label: "Warm Lighting Bedroom" },
  ],
  kitchen: [
    { value: "modern-kitchen", label: "Modern Kitchen" },
    { value: "open-kitchen", label: "Open Kitchen" },
    { value: "minimal-kitchen", label: "Minimal Kitchen" },
    { value: "luxury-kitchen", label: "Luxury Kitchen" },
  ],
  office: [
    { value: "wfh-setup", label: "Work From Home Setup" },
    { value: "minimal-workspace", label: "Minimal Workspace" },
    { value: "creative-studio", label: "Creative Studio" },
    { value: "executive-office", label: "Executive Office" },
  ],
  "kids-room": [
    { value: "cartoon-theme", label: "Cartoon Theme" },
    { value: "pastel-colors", label: "Pastel Colors" },
    { value: "bright-colors", label: "Bright Colors" },
    { value: "space-theme", label: "Space Theme" },
    { value: "animal-theme", label: "Animal Theme" },
    { value: "study-corner", label: "Study Corner" },
    { value: "bunk-bed-setup", label: "Bunk Bed Setup" },
  ],
  bathroom: [
    { value: "modern-bathroom", label: "Modern Bathroom" },
    { value: "luxury-bathroom", label: "Luxury Bathroom" },
    { value: "minimal-bathroom", label: "Minimal Bathroom" },
    { value: "spa-style", label: "Spa Style Bathroom" },
    { value: "marble-bathroom", label: "Marble Bathroom" },
  ],
  "dining-room": [
    { value: "family-dining", label: "Family Dining Setup" },
    { value: "luxury-dining", label: "Luxury Dining Room" },
    { value: "minimal-dining", label: "Minimal Dining Room" },
    { value: "wooden-dining", label: "Wooden Dining Style" },
    { value: "modern-dining", label: "Modern Dining Space" },
  ],
};

const moodThemes = [
  { value: "cozy-warm", label: " Cozy & Warm", description: "Warm browns, oranges, earthy tones" },
  { value: "fresh-airy", label: " Fresh & Airy", description: "Whites, light greens, naturals" },
  { value: "bold-dramatic", label: " Bold & Dramatic", description: "Deep colors, high contrast" },
  { value: "calm-serene", label: " Calm & Serene", description: "Soft blues, pastels, muted tones" },
];

const budgetFeels = [
  { value: "budget-friendly", label: " Budget-friendly", description: "Practical, accessible pieces" },
  { value: "mid-range", label: " Mid-range", description: "Quality, stylish items" },
  { value: "luxury", label: " Luxury high-end", description: "Premium, designer look" },
];

const UploadPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [roomType, setRoomType] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [mood, setMood] = useState("");
  const [budget, setBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Image must be less than 10MB");
        return;
      }
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"] },
    maxFiles: 1,
  });

  const removeImage = () => {
    setImage(null);
    setPreview(null);
  };

  const handleGenerate = async () => {
    if (!image || !roomType || selectedStyles.length === 0 || !mood || !budget) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!user) {
      setShowLoginModal(true);
      return;
    }

    setLoading(true);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(image);
      reader.onloadend = async () => {
        const base64Image = reader.result as string;
        const styleLabels = selectedStyles.map(sv => 
          roomStyleOptions[roomType]?.find(o => o.value === sv)?.label || sv
        ).join(", ");
        
        sessionStorage.setItem("decora_generation", JSON.stringify({
          originalImage: base64Image,
          roomType,
          style: styleLabels,
          mood,
          budget,
        }));

        navigate("/result");
      };
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to process image");
      setLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    handleGenerate();
  };

  const isFormValid = image && roomType && selectedStyles.length > 0 && mood && budget;

  const handleRoomTypeChange = (value: string) => {
    setRoomType(value);
    setSelectedStyles([]);
  };

  const toggleStyle = (value: string) => {
    setSelectedStyles(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="container max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Upload Your Room
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Choose your preferences and let AI transform your space
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Image Upload */}
            <div className="space-y-4">
              <Label className="text-base font-medium">Room Photo</Label>
              {!preview ? (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
                    isDragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-secondary/40"
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
                    <UploadIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="font-medium mb-1">Drop your image here</p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse (PNG, JPG up to 10MB)
                  </p>
                </div>
              ) : (
                <div className="relative rounded-2xl overflow-hidden shadow-medium">
                  <img
                    src={preview}
                    alt="Room preview"
                    className="w-full aspect-[4/3] object-cover"
                  />
                  <button
                    onClick={removeImage}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-foreground/80 text-background flex items-center justify-center hover:bg-foreground transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Options */}
            <div className="space-y-6">
              {/* Room Type */}
              <div className="space-y-2">
                <Label className="text-base font-medium">Room Type</Label>
                <Select value={roomType} onValueChange={handleRoomTypeChange}>
                  <SelectTrigger className="h-12 rounded-xl bg-card">
                    <SelectValue placeholder="Select room type" />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    {roomTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Room Style Options */}
              {roomType && roomStyleOptions[roomType] && (
                <div className="space-y-2">
                  <Label className="text-base font-medium">Style Options</Label>
                  <p className="text-xs text-muted-foreground">Select one or more styles</p>
                  <div className="flex flex-wrap gap-2">
                    {roomStyleOptions[roomType].map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => toggleStyle(s.value)}
                        className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition-all duration-200 ${
                          selectedStyles.includes(s.value)
                            ? "border-primary bg-primary/10 text-primary shadow-soft"
                            : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-secondary/40"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Mood Theme */}
              <div className="space-y-2">
                <Label className="text-base font-medium">Mood / Color Theme</Label>
                <div className="grid grid-cols-2 gap-3">
                  {moodThemes.map((m) => (
                    <Card
                      key={m.value}
                      className={`cursor-pointer transition-all duration-200 ${
                        mood === m.value
                          ? "ring-2 ring-primary shadow-medium"
                          : "hover:shadow-soft hover:border-primary/30"
                      }`}
                      onClick={() => setMood(m.value)}
                    >
                      <CardContent className="p-3.5">
                        <p className="font-medium text-sm">{m.label}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {m.description}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Budget Feel */}
              <div className="space-y-2">
                <Label className="text-base font-medium">Budget Feel</Label>
                <div className="grid grid-cols-1 gap-3">
                  {budgetFeels.map((b) => (
                    <Card
                      key={b.value}
                      className={`cursor-pointer transition-all duration-200 ${
                        budget === b.value
                          ? "ring-2 ring-primary shadow-medium"
                          : "hover:shadow-soft hover:border-primary/30"
                      }`}
                      onClick={() => setBudget(b.value)}
                    >
                      <CardContent className="p-3.5 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{b.label}</p>
                          <p className="text-xs text-muted-foreground">
                            {b.description}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 transition-colors ${
                            budget === b.value
                              ? "border-primary bg-primary"
                              : "border-border"
                          }`}
                        />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={!isFormValid || loading}
                className="w-full h-14 text-lg rounded-2xl shadow-medium hover:shadow-large transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 w-5 h-5" />
                    Generate with AI
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <LoginModal
        open={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default UploadPage;
