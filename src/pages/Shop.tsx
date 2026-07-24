import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navbar from "@/components/landing/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { ShoppingBag, Sparkles, Loader2, ArrowRight, RefreshCw, Heart, Search, Bookmark, X } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface Design {
  id: string;
  original_image_url: string;
  generated_image_url: string;
  room_type: string;
  style: string;
  mood_theme: string;
  budget_feel: string;
  created_at: string;
}

interface Recommendation {
  category: string;
  name: string;
  description: string;
  priceRange: string;
  tips: string;
}

interface MoodboardItem extends Recommendation {
  savedAt: string;
}

const MOODBOARD_KEY = "decora-moodboard";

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
  "luxury-high-end": "Luxury High-end",
};

const categoryIcons: Record<string, string> = {
  "Furniture": "🛋️",
  "Lighting": "💡",
  "Decor": "🖼️",
  "Textiles": "🛏️",
  "Plants": "🌿",
  "Storage": "📦",
  "Art": "🎨",
  "Rugs": "🔲",
};

const Shop = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const designId = searchParams.get("design");
  const { user, loading: authLoading } = useAuth();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showMoodboard, setShowMoodboard] = useState(false);
  const [moodboard, setMoodboard] = useState<MoodboardItem[]>(() => {
    try {
      const stored = localStorage.getItem(MOODBOARD_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const saveMoodboard = useCallback((items: MoodboardItem[]) => {
    setMoodboard(items);
    localStorage.setItem(MOODBOARD_KEY, JSON.stringify(items));
  }, []);

  const isInMoodboard = (rec: Recommendation) =>
    moodboard.some((item) => item.name === rec.name && item.category === rec.category);

  const toggleMoodboard = (rec: Recommendation) => {
    if (isInMoodboard(rec)) {
      const updated = moodboard.filter(
        (item) => !(item.name === rec.name && item.category === rec.category)
      );
      saveMoodboard(updated);
      toast.success("Removed from Moodboard");
    } else {
      const newItem: MoodboardItem = { ...rec, savedAt: new Date().toISOString() };
      saveMoodboard([...moodboard, newItem]);
      toast.success("Saved to Moodboard ❤️");
    }
  };

  const searchOnGoogle = async (rec: Recommendation) => {
    const query = encodeURIComponent(`${rec.name} ${rec.category} furniture`);
    const url = `https://duckduckgo.com/?q=${query}`;

    const openedWindow = window.open(url, "_blank", "noopener,noreferrer");

    if (!openedWindow) {
      try {
        await navigator.clipboard.writeText(url);
        toast.info("Popup blocked in preview. Google link copied to clipboard.");
      } catch {
        toast.error("Google popup blocked. Please allow popups for this site.");
      }
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchDesigns();
    }
  }, [user]);

  useEffect(() => {
    if (designId && designs.length > 0) {
      const design = designs.find((d) => d.id === designId);
      if (design) {
        setSelectedDesign(design);
        generateRecommendations(design);
      }
    }
  }, [designId, designs]);

  const fetchDesigns = async () => {
    try {
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .eq("user_id", user?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDesigns(data || []);
    } catch (error) {
      console.error("Error fetching designs:", error);
      toast.error("Failed to load designs");
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = async (design: Design) => {
    setGenerating(true);
    setRecommendations([]);
    setShowMoodboard(false);

    try {
      const { data, error } = await supabase.functions.invoke("generate-shopping", {
        body: {
          roomType: design.room_type,
          style: design.style,
          moodTheme: design.mood_theme,
          budgetFeel: design.budget_feel,
        },
      });

      if (error) throw error;

      if (data?.recommendations) {
        setRecommendations(data.recommendations);
      }
    } catch (error) {
      console.error("Error generating recommendations:", error);
      toast.error("Failed to generate recommendations");
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectDesign = (design: Design) => {
    setSelectedDesign(design);
    generateRecommendations(design);
    navigate(`/shop?design=${design.id}`, { replace: true });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const RecCard = ({ rec, isMoodboardView = false }: { rec: Recommendation | MoodboardItem; isMoodboardView?: boolean }) => (
    <Card className="overflow-hidden rounded-2xl hover:shadow-soft transition-all duration-200 border border-border/50">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{categoryIcons[rec.category] || "🏠"}</span>
          <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
              {rec.category}
            </p>
            <CardTitle className="font-display text-base">{rec.name}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{rec.description}</p>
        <div className="flex gap-2">
          <Button
            variant={isInMoodboard(rec) ? "default" : "outline"}
            size="sm"
            className="rounded-xl flex-1 text-xs"
            onClick={() => toggleMoodboard(rec)}
          >
            <Heart className={`w-3.5 h-3.5 mr-1.5 ${isInMoodboard(rec) ? "fill-current" : ""}`} />
            {isInMoodboard(rec) ? "Saved" : "Save to Moodboard"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl flex-1 text-xs"
            onClick={() => searchOnGoogle(rec)}
          >
            <Search className="w-3.5 h-3.5 mr-1.5" />
            Search on Google
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="container max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
              <ShoppingBag className="w-4 h-4" />
              AI Shopping Recommendations
            </div>
            <h1 className="font-display text-4xl font-bold mb-3">Shop Your Style</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Get personalized furniture and decor suggestions based on your AI-generated designs
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : designs.length === 0 ? (
            <Card className="py-20 max-w-lg mx-auto rounded-2xl">
              <CardContent className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="font-display text-xl font-semibold mb-2">No designs yet</h2>
                <p className="text-muted-foreground mb-6">
                  Create a design first to get personalized shopping recommendations
                </p>
                <Button asChild className="rounded-xl">
                  <Link to="/upload">Create Your First Design</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Design Selection */}
              <div className="lg:col-span-1">
                <h2 className="font-display font-semibold mb-4">Select a Design</h2>
                <div className="space-y-3">
                  {designs.map((design) => (
                    <Card
                      key={design.id}
                      className={`cursor-pointer transition-all duration-200 rounded-2xl hover:shadow-soft ${
                        selectedDesign?.id === design.id
                          ? "ring-2 ring-primary shadow-medium"
                          : ""
                      }`}
                      onClick={() => handleSelectDesign(design)}
                    >
                      <CardContent className="p-3 flex items-center gap-3">
                        <img
                          src={design.generated_image_url}
                          alt="Design"
                          className="w-16 h-16 rounded-xl object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {labelMap[design.room_type] || design.room_type}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {labelMap[design.style] || design.style}
                          </p>
                          <div className="flex gap-1 mt-1">
                            <span className="px-1.5 py-0.5 rounded-lg bg-secondary text-xs">
                              {labelMap[design.mood_theme] || design.mood_theme}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Recommendations / Moodboard */}
              <div className="lg:col-span-2">
                {!selectedDesign && !showMoodboard ? (
                  <Card className="py-16 rounded-2xl">
                    <CardContent className="text-center">
                      <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="font-display text-lg font-semibold mb-2">Select a design</h3>
                      <p className="text-muted-foreground">
                        Choose a design from the left to get AI-powered shopping recommendations
                      </p>
                    </CardContent>
                  </Card>
                ) : generating ? (
                  <Card className="py-16 rounded-2xl">
                    <CardContent className="text-center">
                      <Loader2 className="w-12 h-12 mx-auto mb-4 animate-spin text-primary" />
                      <h3 className="font-display text-lg font-semibold mb-2">Analyzing your design...</h3>
                      <p className="text-muted-foreground">
                        Our AI is curating personalized recommendations
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div>
                    {/* Toggle header */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex gap-2">
                        <Button
                          variant={!showMoodboard ? "default" : "outline"}
                          size="sm"
                          className="rounded-xl"
                          onClick={() => setShowMoodboard(false)}
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Recommendations
                        </Button>
                        <Button
                          variant={showMoodboard ? "default" : "outline"}
                          size="sm"
                          className="rounded-xl"
                          onClick={() => setShowMoodboard(true)}
                        >
                          <Bookmark className="w-4 h-4 mr-2" />
                          Moodboard
                          {moodboard.length > 0 && (
                            <span className="ml-1.5 bg-background/20 text-current px-1.5 py-0.5 rounded-full text-xs">
                              {moodboard.length}
                            </span>
                          )}
                        </Button>
                      </div>
                      {!showMoodboard && selectedDesign && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl"
                          onClick={() => generateRecommendations(selectedDesign)}
                        >
                          <RefreshCw className="w-4 h-4 mr-2" />
                          Regenerate
                        </Button>
                      )}
                    </div>

                    {showMoodboard ? (
                      /* Moodboard view */
                      moodboard.length === 0 ? (
                        <Card className="py-16 rounded-2xl">
                          <CardContent className="text-center">
                            <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                            <h3 className="font-display text-lg font-semibold mb-2">
                              Your Moodboard is empty
                            </h3>
                            <p className="text-muted-foreground">
                              Save items from your recommendations to build your moodboard
                            </p>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="grid sm:grid-cols-2 gap-4">
                          {moodboard.map((item, index) => (
                            <RecCard key={`${item.name}-${index}`} rec={item} isMoodboardView />
                          ))}
                        </div>
                      )
                    ) : (
                      /* Recommendations view */
                      <>
                        {selectedDesign && (
                          <p className="text-sm text-muted-foreground mb-4">
                            For your {labelMap[selectedDesign.style] || selectedDesign.style}{" "}
                            {labelMap[selectedDesign.room_type] || selectedDesign.room_type}
                          </p>
                        )}
                        {recommendations.length > 0 ? (
                          <div className="grid sm:grid-cols-2 gap-4">
                            {recommendations.map((rec, index) => (
                              <RecCard key={index} rec={rec} />
                            ))}
                          </div>
                        ) : (
                          <Card className="py-12 rounded-2xl">
                            <CardContent className="text-center">
                              <p className="text-muted-foreground">
                                No recommendations generated yet. Try again!
                              </p>
                            </CardContent>
                          </Card>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Shop;
