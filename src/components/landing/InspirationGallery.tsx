const galleryItems = [
  {
    id: 1,
    style: "Modern",
    mood: "Fresh & Airy",
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&h=400&fit=crop",
  },
  {
    id: 2,
    style: "Scandinavian",
    mood: "Calm & Serene",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&h=400&fit=crop",
  },
  {
    id: 3,
    style: "Boho",
    mood: "Cozy & Warm",
    image: "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=600&h=400&fit=crop",
  },
  {
    id: 4,
    style: "Luxury",
    mood: "Bold & Dramatic",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600&h=400&fit=crop",
  },
  {
    id: 5,
    style: "Minimal",
    mood: "Fresh & Airy",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=400&fit=crop",
  },
  {
    id: 6,
    style: "Modern",
    mood: "Calm & Serene",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=400&fit=crop",
  },
];

const InspirationGallery = () => {
  return (
    <section id="gallery" className="py-24 px-4">
      <div className="container max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Get Inspired
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Explore stunning room transformations created by our AI
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item, index) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-2xl shadow-soft hover:shadow-large transition-all duration-300"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <img
                src={item.image}
                alt={`${item.style} interior design`}
                className="w-full aspect-[3/2] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="absolute bottom-0 left-0 right-0 p-4 text-card">
                  <div className="flex gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-full bg-primary/90 text-primary-foreground text-xs font-medium">
                      {item.style}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-card/20 text-xs font-medium backdrop-blur-sm">
                      {item.mood}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default InspirationGallery;
