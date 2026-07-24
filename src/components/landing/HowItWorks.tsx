import { Upload, Palette, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    title: "Upload Photo",
    description: "Take a photo of any room you want to redesign",
  },
  {
    icon: Palette,
    title: "Choose Your Style",
    description: "Select your preferred design style, mood, and budget",
  },
  {
    icon: Download,
    title: "Get Results",
    description: "AI generates a stunning redesign in seconds",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-24 px-4 bg-card">
      <div className="container max-w-5xl">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Transform any room in three simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="relative text-center p-10 rounded-2xl bg-background shadow-soft hover:shadow-medium transition-all duration-300"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Step number */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shadow-soft">
                {index + 1}
              </div>

              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-secondary flex items-center justify-center">
                <step.icon className="w-8 h-8 text-primary" />
              </div>

              <h3 className="font-display text-xl font-semibold mb-3">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
