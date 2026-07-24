 import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Sofa, Lamp, TreePine, Frame, Armchair, Table2, Warehouse, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const categories = [
  { value: "all", label: "All", icon: Warehouse },
  { value: "Sofas", label: "Sofas", icon: Sofa },
  { value: "Tables", label: "Tables", icon: Table2 },
  { value: "Chairs", label: "Chairs", icon: Armchair },
  { value: "Lighting", label: "Lighting", icon: Lamp },
  { value: "Carpets", label: "Carpets", icon: BookOpen },
  { value: "Wall Decor", label: "Wall Decor", icon: Frame },
  { value: "Plants", label: "Plants", icon: TreePine },
  { value: "Shelves", label: "Shelves", icon: BookOpen },
  { value: "Storage Furniture", label: "Storage", icon: Warehouse },
];

const CuratedProducts = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: products, isLoading } = useQuery({
    queryKey: ["curated-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("curated_products")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filtered = selectedCategory === "all"
    ? products
    : products?.filter((p) => p.category === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 px-4">
        <div className="container max-w-6xl">
          <div className="text-center mb-10">
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">Curated Products</h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Hand-picked interior design products to elevate your space
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            {categories.map((cat) => (
              <Button
                key={cat.value}
                variant={selectedCategory === cat.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat.value)}
                className="gap-2 rounded-full"
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </Button>
            ))}
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="overflow-hidden rounded-2xl">
                  <Skeleton className="w-full aspect-square" />
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filtered && filtered.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((product) => (
                <Card key={product.id} className="overflow-hidden group rounded-2xl hover:shadow-medium transition-all duration-300">
                  <div className="aspect-square overflow-hidden bg-secondary">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-semibold text-lg leading-tight">{product.name}</h3>
                      <Badge variant="secondary" className="shrink-0 rounded-lg">{product.category}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xl font-bold text-primary">${Number(product.price).toFixed(2)}</span>
                      <Button asChild size="sm" className="gap-2 rounded-full">
                        <a href={product.buy_link} target="_blank" rel="noopener noreferrer">
                          Buy Now <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Warehouse className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="font-display text-xl font-semibold mb-2">No products yet</h3>
              <p className="text-muted-foreground">Check back soon for curated recommendations!</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CuratedProducts;