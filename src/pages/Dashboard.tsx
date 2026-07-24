import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Download, Eye, Loader2, Heart, Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface MoodboardItem {
  category: string;
  name: string;
  description: string;
  priceRange: string;
  tips: string;
  savedAt: string;
}

const MOODBOARD_KEY = "decora-moodboard";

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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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

// Dashboard Component
const Dashboard = () => {  // State and hooks
  const navigate = useNavigate(); 
  const { user, loading: authLoading } = useAuth();
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDesign, setSelectedDesign] = useState<Design | null>(null);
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

  const removeFromMoodboard = (item: MoodboardItem) => {
    const updated = moodboard.filter(
      (m) => !(m.name === item.name && m.category === item.category)
    );
    saveMoodboard(updated);
    toast.success("Removed from Moodboard");
  };

  const searchOnline = (item: MoodboardItem) => {
    const query = encodeURIComponent(`${item.name} ${item.category} furniture`);
    const url = `https://duckduckgo.com/?q=${query}`;
    window.open(url, "_blank", "noopener,noreferrer");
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

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase.from("designs").delete().eq("id", id);
      if (error) throw error;
      setDesigns(designs.filter((d) => d.id !== id));
      toast.success("Design deleted");
    } catch (error) {
      console.error("Error deleting design:", error);
      toast.error("Failed to delete design");
    }
  };

  const handleDownload = (design: Design) => {
    const link = document.createElement("a");
    link.href = design.generated_image_url;
    link.download = `decora-design-${design.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Image downloaded!");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

 // Render the dashboard content
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="container max-w-6xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold">Your Designs</h1>
              <p className="text-muted-foreground mt-1">
                {designs.length} saved design{designs.length !== 1 ? "s" : ""}
              </p>
            </div>
            <Button asChild className="rounded-xl shadow-soft">
              <Link to="/upload">
                <Plus className="mr-2 w-4 h-4" />
                New Design
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : designs.length === 0 ? (
            <Card className="py-20 rounded-2xl">
              <CardContent className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
                  <Plus className="w-8 h-8 text-muted-foreground" />
                </div>
                <h2 className="font-display text-xl font-semibold mb-2">No designs yet</h2>
                <p className="text-muted-foreground mb-6">
                  Upload your first room and let AI transform it
                </p>
                <Button asChild className="rounded-xl">
                  <Link to="/upload">Create Your First Design</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {designs.map((design) => (
                <Card key={design.id} className="overflow-hidden group rounded-2xl hover:shadow-medium transition-all duration-300">
                  <div className="relative aspect-[4/3]">
                    <img
                      src={design.generated_image_url}
                      alt="Generated design"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button
                        size="icon"
                        variant="secondary"
                        className="rounded-xl"
                        onClick={() => setSelectedDesign(design)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="secondary"
                        className="rounded-xl"
                        onClick={() => handleDownload(design)}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="destructive" className="rounded-xl">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-display">Delete this design?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete your saved design.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(design.id)} className="rounded-xl">
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded-lg bg-primary/10 text-primary text-xs font-medium">
                        {labelMap[design.style] || design.style}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium">
                        {labelMap[design.mood_theme] || design.mood_theme}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium">
                        {labelMap[design.budget_feel] || design.budget_feel}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(design.created_at).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
           )}

          {/* Moodboard Section */}
          <div className="mt-16">
            <div className="flex items-center gap-2 mb-6">
              <Heart className="w-5 h-5 text-primary" />
              <h2 className="font-display text-2xl font-bold">Your Moodboard ❤️</h2>
              <span className="ml-2 text-sm text-muted-foreground">
                {moodboard.length} saved item{moodboard.length !== 1 ? "s" : ""}
              </span>
            </div>

            {moodboard.length === 0 ? (
              <Card className="py-16 rounded-2xl">
                <CardContent className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-secondary flex items-center justify-center">
                    <Heart className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-display text-lg font-semibold mb-2">No saved products yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Save products from the Shop page to build your moodboard
                  </p>
                  <Button asChild className="rounded-xl">
                    <Link to="/shop">Browse Shop</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {moodboard.map((item, index) => (
                  <Card key={`${item.name}-${index}`} className="overflow-hidden rounded-2xl hover:shadow-soft transition-all duration-200 border border-border/50">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{categoryIcons[item.category] || "🏠"}</span>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                            {item.category}
                          </p>
                          <CardTitle className="font-display text-base">{item.name}</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl flex-1 text-xs"
                          onClick={() => searchOnline(item)}
                        >
                          <Search className="w-3.5 h-3.5 mr-1.5" />
                          Search Online
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl text-xs text-destructive hover:text-destructive"
                          onClick={() => removeFromMoodboard(item)}
                        >
                          <X className="w-3.5 h-3.5 mr-1.5" />
                          Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />

      {selectedDesign && (
        <div
          className="fixed inset-0 z-50 bg-foreground/80 flex items-center justify-center p-4"
          onClick={() => setSelectedDesign(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-card rounded-2xl overflow-hidden shadow-large"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedDesign.generated_image_url}
              alt="Generated design"
              className="w-full"
            />
            <button
              onClick={() => setSelectedDesign(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-foreground/80 text-card flex items-center justify-center hover:bg-foreground transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
