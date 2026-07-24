import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="py-12 px-4 bg-card border-t border-border/60">
      <div className="container max-w-5xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-soft">
              <span className="text-primary-foreground font-bold text-sm">D</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight">Decora</span>
          </div>

          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <Link to="/upload" className="hover:text-foreground transition-colors">
              Upload
            </Link>
            <Link to="/dashboard" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
          </nav>

          <p className="text-sm text-muted-foreground">
            © 2025 Decora. AI-powered design.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
