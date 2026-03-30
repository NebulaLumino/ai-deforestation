"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

const ACCENT_BG = "bg-lime-600";
const ACCENT_TEXT = "text-lime-400";
const TITLE = "AI Deforestation Tracking Report & Reforestation Planner";
const DESC = "Generate a deforestation analysis and native species reforestation plan for your region.";
const APP_NAME = "ai-deforestation";

export default function Home() {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs, appName: APP_NAME }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "region", label: "Region / Landscape Name", placeholder: "e.g., Amazon basin (Pará state), Central Kalimantan, Congo River basin, Pacific Northwest", type: "text" },
    { key: "country", label: "Country", placeholder: "e.g., Brazil, Indonesia, DRC, Canada", type: "text" },
    { key: "forestType", label: "Forest Type", placeholder: "e.g., Tropical rainforest, Temperate deciduous, Boreal/taiga, Mangrove, Cloud forest", type: "text" },
    { key: "deforestationCause", label: "Primary Drivers of Deforestation", placeholder: "e.g., Cattle ranching, Soy farming, Palm oil, Logging (legal/illegal), Mining, Infrastructure", type: "text" },
    { key: "annualLoss", label: "Estimated Annual Forest Loss", placeholder: "e.g., 50,000 hectares/year, Unknown", type: "text" },
    { key: "stakeholders", label: "Key Stakeholders", placeholder: "e.g., Indigenous communities, Smallholder farmers,Logging companies, Government agencies", type: "text" },
    { key: "goals", label: "Reforestation Goals", placeholder: "e.g., Restore degraded land, Create wildlife corridors, Carbon sequestration, Watershed protection", type: "text" },
    { key: "budget", label: "Available Budget", placeholder: "e.g., $2M, $10M over 10 years", type: "text" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className={`inline-block px-3 py-1 ${ACCENT_BG} rounded-full text-sm font-medium mb-4`}>
            🌲 Deforestation
          </div>
          <h1 className="text-3xl font-bold mb-2">{TITLE}</h1>
          <p className="text-gray-400">{DESC}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <h2 className={`text-lg font-semibold ${ACCENT_TEXT} mb-4`}>Region & Context</h2>
            <div className="space-y-4">
              {fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-sm text-gray-300 mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={inputs[f.key] || ""}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-lime-500"
                  />
                </div>
              ))}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`w-full mt-2 px-4 py-3 ${ACCENT_BG} text-white font-semibold rounded-lg hover:opacity-90 transition disabled:opacity-50`}
              >
                {loading ? "Analyzing Deforestation..." : "Generate Reforestation Plan"}
              </button>
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
          </div>

          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <h2 className={`text-lg font-semibold ${ACCENT_TEXT} mb-4`}>Analysis & Plan Output</h2>
            <div className="prose prose-invert prose-sm max-w-none text-gray-300 overflow-auto max-h-[600px]">
              {output ? (
                <ReactMarkdown>{output}</ReactMarkdown>
              ) : (
                <p className="text-gray-500 italic">Your deforestation analysis and reforestation plan will appear here...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
