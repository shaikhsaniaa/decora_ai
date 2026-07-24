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
    const { roomType, style, moodTheme, budgetFeel } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Generating shopping recommendations for:", { roomType, style, moodTheme, budgetFeel });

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

    const roomLabel = labelMap[roomType] || roomType;
    const styleLabel = labelMap[style] || style;
    const moodLabel = labelMap[moodTheme] || moodTheme;
    const budgetLabel = labelMap[budgetFeel] || budgetFeel;

    const systemPrompt = `You are an expert interior designer and shopping advisor. Generate personalized furniture and decor recommendations based on the user's design preferences. Always respond with valid JSON.`;

    const userPrompt = `Generate 6 shopping recommendations for a ${styleLabel} style ${roomLabel} with a ${moodLabel} mood and ${budgetLabel} budget.

Return a JSON object with this exact structure:
{
  "recommendations": [
    {
      "category": "Furniture|Lighting|Decor|Textiles|Plants|Storage|Art|Rugs",
      "name": "Specific product name",
      "description": "Brief description of the item and why it fits the style",
      "priceRange": "$X - $Y",
      "tips": "Styling tip for this item"
    }
  ]
}

Make recommendations specific, practical, and aligned with the ${budgetLabel} budget tier. Include a mix of categories. Be creative but realistic.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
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
          JSON.stringify({ error: "AI credits exhausted. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("AI response content:", content);

    // Parse the JSON from the response
    let recommendations;
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        recommendations = parsed.recommendations || [];
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      // Return fallback recommendations
      recommendations = [
        {
          category: "Furniture",
          name: `${styleLabel} Accent Chair`,
          description: `A stylish accent chair perfect for your ${roomLabel}`,
          priceRange: budgetFeel === "budget-friendly" ? "$150 - $300" : budgetFeel === "mid-range" ? "$400 - $800" : "$1,000 - $2,500",
          tips: "Place near a window for natural light"
        },
        {
          category: "Lighting",
          name: `${moodLabel} Floor Lamp`,
          description: `Ambient lighting to enhance the ${moodLabel} atmosphere`,
          priceRange: budgetFeel === "budget-friendly" ? "$50 - $100" : budgetFeel === "mid-range" ? "$150 - $350" : "$400 - $900",
          tips: "Use warm bulbs for a cozy feel"
        }
      ];
    }

    return new Response(
      JSON.stringify({ recommendations }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in generate-shopping function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
