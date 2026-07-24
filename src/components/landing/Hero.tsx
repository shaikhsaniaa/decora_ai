import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden px-4 py-20">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/8 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
      </div>

      <div className="container max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border/60 mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground/80">AI-Powered Interior Design</span>
        </div>

        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
          Transform Your Space
          <br />
          <span className="text-primary">In Seconds</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          Upload a photo of any room and watch AI redesign it with your preferred style, mood, and budget. Beautiful interiors, zero hassle.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
          <Button asChild size="lg" className="text-lg px-8 py-6 rounded-2xl shadow-medium hover:shadow-large transition-all">
            <Link to="/upload">
              Upload Your Room
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 rounded-2xl">
            <a href="#gallery">View Examples</a>
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-md mx-auto animate-fade-in-up" style={{ animationDelay: "0.4s" }}>
          <div>
            <div className="font-display text-2xl md:text-3xl font-bold text-primary">5+</div>
            <div className="text-sm text-muted-foreground">Design Styles</div>
          </div>
          <div>
            <div className="font-display text-2xl md:text-3xl font-bold text-primary">4</div>
            <div className="text-sm text-muted-foreground">Mood Themes</div>
          </div>
          <div>
            <div className="font-display text-2xl md:text-3xl font-bold text-primary">Free</div>
            <div className="text-sm text-muted-foreground">Daily Uses</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
