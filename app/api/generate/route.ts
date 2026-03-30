import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs, appName } = await req.json();

    const prompts: Record<string, string> = {
      "ai-deforestation": `Generate a comprehensive deforestation tracking analysis and native species reforestation plan. Include: deforestation status assessment for the described region including historical loss rates, current forest cover, and fragmentation patterns, driver analysis ranked by relative contribution (agricultural expansion, logging, mining, infrastructure), forest carbon stock estimation using IPCC tier 1/2/3 methodologies, biodiversity assessment of the forest type including keystone and endangered species, deforestation risk assessment using global forest watch data and local intelligence, native species reforestation plan with species selection criteria (native, climate-adapted, biodiversity value, economic value to communities), species mix recommendations by forest type and ecosystem restoration goal (biodiversity corridor, timber production, watershed protection, agroforestry), planting density and spatial configuration guidelines, nursery and seed sourcing strategy emphasizing local genetic diversity, site preparation methods for degraded lands, community-based forest restoration governance framework, indigenous peoples and traditional community rights integration, agroforestry alternatives to slash-and-burn agriculture for smallholders, REDD+ and carbon finance project design document (PDD) framework if applicable, sustainable financing mechanisms (carbon credits, payment for ecosystem services, green bonds), monitoring, reporting, and verification (MRV) protocol using satellite imagery (Landsat, Sentinel, Planet) and ground surveys, enforcement and anti-deforestation compliance strategy, jurisdictional and nested approaches to REDD+, policy advocacy recommendations for land use planning, phased 5-year and 20-year reforestation targets by area and carbon sequestration potential, biodiversity recovery indicators, watershed protection benefits quantification, cost per hectare and total budget estimate, partnership strategy with NGOs, governments, and private sector, and case studies of successful reforestation programs in comparable ecosystems. Format the output as clean, well-structured markdown with clear headings, tables where appropriate, and bullet points for action items.`,
    };

    const promptTemplate = prompts[appName];
    if (!promptTemplate) return NextResponse.json({ error: "Unknown app" }, { status: 400 });

    const inputText = Object.entries(inputs as Record<string, string>)
      .filter(([, v]) => v?.trim())
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");

    const systemPrompt = "You are an expert forest ecologist and deforestation analyst specializing in tropical and temperate forest restoration.";
    const userPrompt = `Inputs:\n${inputText || "(no inputs provided)"}\n\n${promptTemplate}`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 3000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: `API error: ${errText}` }, { status: 500 });
    }

    const data = await response.json();
    const output = data.choices?.[0]?.message?.content || "No output generated.";
    return NextResponse.json({ output });
  } catch (err) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
