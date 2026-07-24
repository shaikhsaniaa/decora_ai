import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image, roomType, style, mood, budget } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const moodDescriptions: Record<string, string> = {
      "cozy-warm": "warm browns, oranges, earthy tones, cozy atmosphere",
      "fresh-airy": "whites, light greens, natural materials, bright and airy feel",
      "bold-dramatic": "deep rich colors, high contrast, dramatic lighting",
      "calm-serene": "soft blues, pastels, muted tones, peaceful ambiance",
    };

    const budgetDescriptions: Record<string, string> = {
      "budget-friendly": "practical and accessible furniture pieces, smart design choices",
      "mid-range": "quality stylish furniture, balanced luxury",
      "luxury": "premium designer furniture, high-end finishes, luxurious materials",
    };

    const prompt = `Transform this ${roomType.replace("-", " ")} into a beautifully redesigned interior with these style preferences: ${style}. 
Use a ${moodDescriptions[mood] || mood} color palette.
The overall aesthetic should feel ${budgetDescriptions[budget] || budget}.
Keep the room's basic layout and perspective consistent.
Create a photorealistic interior design render that looks professionally designed.`;

    console.log("Generating design with prompt:", prompt);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image-preview",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: image } },
            ],
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Usage limit reached. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    console.log("AI response received");

    const generatedImage = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!generatedImage) {
      throw new Error("No image generated");
    }

    return new Response(
      JSON.stringify({ generatedImage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error in generate-design:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate design";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
