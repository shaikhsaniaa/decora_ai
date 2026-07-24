import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { Loader2, Download, RotateCcw, Save, ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import LoginModal from "@/components/LoginModal";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";

interface GenerationData {
  originalImage: string;
  roomType: string;
  style: string;
  mood: string;
  budget: string;
}

const labelMap: Record<string, string> = {
  "living-room": "Living Room",
  "bedroom": "Bedroom",
  "kitchen": "Kitchen",
  "bathroom": "Bathroom",
  "office": "Office",
  "dining-room": "Dining Room",
  "modern": "Modern",
  "minimal": "Minimal",
  "boho": "Boho",
  "scandinavian": "Scandinavian",
  "luxury": "Luxury",
  "cozy-warm": "Cozy & Warm",
  "fresh-airy": "Fresh & Airy",
  "bold-dramatic": "Bold & Dramatic",
  "calm-serene": "Calm & Serene",
  "budget-friendly": "Budget-friendly",
  "mid-range": "Mid-range",
};

const Result = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<GenerationData | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingSave, setPendingSave] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("decora_generation");
    if (!stored) {
      navigate("/upload");
      return;
    }

    const parsedData = JSON.parse(stored) as GenerationData;
    setData(parsedData);
    generateImage(parsedData);
  }, [navigate]);

  useEffect(() => {
    if (user && pendingSave && generatedImage && data) {
      handleSave();
      setPendingSave(false);
    }
  }, [user, pendingSave]);

  const generateImage = async (genData: GenerationData) => {
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke("generate-design", {
        body: {
          image: genData.originalImage,
          roomType: genData.roomType,
          style: genData.style,
          mood: genData.mood,
          budget: genData.budget,
        },
      });

      if (error) throw error;

      if (result.generatedImage) {
        setGeneratedImage(result.generatedImage);
      } else if (result.error) {
        throw new Error(result.error);
      }
    } catch (error: any) {
      console.error("Generation error:", error);
      toast.error(error.message || "Failed to generate design. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    if (data) {
      setGeneratedImage(null);
      generateImage(data);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `decora-design-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Image downloaded!");
  };

  const handleSave = async () => {
    if (!user) {
      setPendingSave(true);
      setShowLoginModal(true);
      return;
    }

    if (!generatedImage || !data) return;

    setSaving(true);
    try {
      const { error } = await supabase.from("designs").insert({
        user_id: user.id,
        original_image_url: data.originalImage,
        generated_image_url: generatedImage,
        room_type: data.roomType,
        style: data.style,
        mood_theme: data.mood,
        budget_feel: data.budget,
      });

      if (error) throw error;
      setSaved(true);
      toast.success("Design saved to your dashboard!");
    } catch (error: any) {
      console.error("Save error:", error);
      toast.error("Failed to save design. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
  };

  if (!data) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="container max-w-5xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/upload")}
            className="mb-8 -ml-2 rounded-xl"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Back to Upload
          </Button>

          <div className="text-center mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              {loading ? "Creating Your Design..." : "Your AI-Generated Design"}
            </h1>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium">
                {labelMap[data.style] || data.style}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium">
                {labelMap[data.mood] || data.mood}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium">
                {labelMap[data.budget] || data.budget}
              </span>
            </div>
          </div>

          <Card className="overflow-hidden shadow-large mb-8 rounded-2xl">
            <CardContent className="p-0">
              {loading ? (
                <div className="aspect-[16/9] flex flex-col items-center justify-center bg-secondary/50">
                  <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
                  <p className="font-display text-lg font-medium">Generating your design...</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    This may take up to 30 seconds
                  </p>
                </div>
              ) : generatedImage ? (
                <BeforeAfterSlider
                  beforeImage={data.originalImage}
                  afterImage={generatedImage}
                />
              ) : (
                <div className="aspect-[16/9] flex flex-col items-center justify-center bg-secondary/50">
                  <p className="font-display text-lg font-medium text-destructive">Generation failed</p>
                  <p className="text-sm text-muted-foreground mt-1 mb-4">
                    Please try again
                  </p>
                  <Button onClick={handleRegenerate} className="rounded-xl">
                    <RotateCcw className="mr-2 w-4 h-4" />
                    Try Again
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {generatedImage && !loading && (
            <div className="flex flex-wrap justify-center gap-4">
              <Button variant="outline" size="lg" onClick={handleRegenerate} className="rounded-xl">
                <RotateCcw className="mr-2 w-4 h-4" />
                Regenerate
              </Button>
              <Button variant="outline" size="lg" onClick={handleDownload} className="rounded-xl">
                <Download className="mr-2 w-4 h-4" />
                Download
              </Button>
              <Button
                size="lg"
                onClick={handleSave}
                disabled={saving || saved}
                className="rounded-xl shadow-soft"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : saved ? (
                  <>
                    <Check className="mr-2 w-4 h-4" />
                    Saved!
                  </>
                ) : (
                  <>
                    <Save className="mr-2 w-4 h-4" />
                    Save Design
                  </>
                )}
              </Button>
            </div>
          )}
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

export default Result;
