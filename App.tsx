
import React, { useState, useCallback } from 'react';
import { AssetType, PromptResult, FileData } from './types';
import { generateBlueprint } from './services/geminiService';
import { Button } from './components/ui/Button';

// Local UI Components
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-dark-lighter border border-dark-accent rounded-2xl p-6 ${className}`}>
    {children}
  </div>
);

const Badge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="bg-lemon/10 text-lemon text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
    {children}
  </span>
);

const ASSET_GUIDES: Record<AssetType, { title: string; points: string[] }> = {
  'Landing Page': {
    title: 'High-Converting Landing Page',
    points: [
      'Core Problem: What single pain point does this solve?',
      'Unique Value Prop: Why is your solution different?',
      'Social Proof: Testimonials or case study summaries.',
      'Primary CTA: Exactly what button should they click?',
      'Visual Style: Preferred colors, mood, or brand voice.'
    ]
  },
  'Sales Funnel': {
    title: 'Full Conversion Funnel',
    points: [
      'Lead Magnet: What free value are you giving away?',
      'The "Tripwire": A low-cost entry product (if any).',
      'The Core Offer: Your main high-ticket solution.',
      'Email Sequence: Themes for 5 follow-up emails.',
      'Upsell Path: What comes after the initial purchase?'
    ]
  },
  'Mobile App': {
    title: 'Functional App MVP',
    points: [
      'User Personas: Who are the primary users?',
      'Core Features: The 3 "Must-Have" functionalities.',
      'Monetization: Subscription, ads, or one-time fee?',
      'Tech Stack Prefs: React Native, Flutter, Swift, etc.',
      'Competitor Gaps: What are others missing?'
    ]
  },
  'Website': {
    title: 'Professional Multi-Page Website',
    points: [
      'Navigation Map: Home, About, Services, Blog, etc.',
      'Brand Story: The "Why" behind the business.',
      'Contact Strategy: Form, WhatsApp, or Booking link?',
      'Keywords: 5 SEO terms you want to rank for.',
      'Team Info: Key roles and expertise to highlight.'
    ]
  },
  'Digital Product': {
    title: 'Digital Course or Tool',
    points: [
      'Syllabus/Structure: Modules and individual lessons.',
      'Deliverables: PDFs, Video, Templates, or Software.',
      'Outcome: The "A to B" transformation for the student.',
      'Pricing Tiers: Standard vs. Premium vs. Lifetime.',
      'Bonuses: High-value extras to sweeten the deal.'
    ]
  }
};

export default function App() {
  const [assetType, setAssetType] = useState<AssetType>('Landing Page');
  const [audience, setAudience] = useState('');
  const [file, setFile] = useState<FileData | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PromptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeGuide, setActiveGuide] = useState<AssetType>('Landing Page');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFile({
          name: selectedFile.name,
          type: selectedFile.type,
          content: event.target?.result as string || ''
        });
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleBuildBlueprint = async () => {
    if (!file || !audience) {
      setError("Please upload a document and specify your audience.");
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await generateBlueprint(file.content, assetType, audience);
      setResult(data);
    } catch (err) {
      setError("Failed to generate blueprint. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Header */}
      <header className="text-center mb-16">
        <div className="inline-block bg-lemon/10 px-4 py-2 rounded-full mb-6">
          <span className="text-lemon font-bold tracking-widest text-sm uppercase">Architecture for Solo-Founders</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-black mb-4 bg-gradient-to-r from-zinc-100 to-zinc-500 bg-clip-text text-transparent italic">
          PromptArchitect<span className="text-lemon">.</span>
        </h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto leading-relaxed">
          Upload your business plans or rough notes. We'll architect the perfect prompts and action steps to build your next digital asset in record time.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
        
        {/* Input Column */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-lemon text-dark flex items-center justify-center text-sm">1</span>
              Define Your Goal
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-500 mb-2 uppercase tracking-tighter">What are you building?</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Landing Page', 'Sales Funnel', 'Mobile App', 'Website', 'Digital Product'] as AssetType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setAssetType(type)}
                      className={`px-3 py-2 text-sm rounded-lg border transition-all ${
                        assetType === type 
                          ? 'bg-lemon text-dark border-lemon font-bold' 
                          : 'bg-dark border-dark-accent text-zinc-400 hover:border-zinc-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-500 mb-2 uppercase tracking-tighter">Target Audience</label>
                <input 
                  type="text" 
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="e.g. Yoga studio owners, Tech-savvy Gen Z..."
                  className="w-full bg-dark border border-dark-accent rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-lemon/50 focus:border-lemon text-zinc-100 placeholder:text-zinc-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-500 mb-2 uppercase tracking-tighter">Reference Document</label>
                <div className="relative border-2 border-dashed border-dark-accent rounded-2xl p-8 text-center hover:border-lemon/50 transition-colors group">
                  <input 
                    type="file" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept=".txt,.doc,.docx,.pdf"
                  />
                  <div className="space-y-2">
                    <div className="w-12 h-12 bg-dark-accent rounded-full flex items-center justify-center mx-auto group-hover:bg-lemon group-hover:text-dark transition-all">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    </div>
                    <p className="font-bold">{file ? file.name : "Click to upload doc"}</p>
                    <p className="text-xs text-zinc-500">PDF, DOCX, or Text (Max 5MB)</p>
                  </div>
                </div>
              </div>
            </div>

            {error && <p className="mt-4 text-red-400 text-sm font-medium">⚠️ {error}</p>}

            <Button 
              className="w-full mt-8" 
              isLoading={loading}
              onClick={handleBuildBlueprint}
              disabled={!file || !audience}
            >
              Generate Blueprint
            </Button>
          </Card>

          <Card className="bg-lemon/5 border-lemon/20">
            <h4 className="text-lemon font-bold text-sm mb-2 text-center">Ready to Architect?</h4>
            <p className="text-zinc-400 text-sm italic text-center">
              "Great inputs create great outputs. See the guidance below for what to include in your document."
            </p>
          </Card>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] space-y-6">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-dark-accent border-t-lemon rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center font-black text-lemon italic">PA</div>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold animate-pulse">Architecting your solution...</p>
                <p className="text-zinc-500 text-sm">Analyzing market fit and prompt variables</p>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black uppercase italic tracking-tighter">The Blueprint</h2>
                <Badge>{assetType}</Badge>
              </div>

              <Card>
                <h3 className="text-xl font-bold mb-2 text-lemon">{result.title}</h3>
                <p className="text-zinc-400 leading-relaxed mb-6">{result.summary}</p>
                
                <div className="space-y-4">
                  <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500 border-b border-dark-accent pb-2">Step-by-Step Implementation</h4>
                  {result.actionSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex-none w-8 h-8 rounded-full bg-dark-accent border border-zinc-700 flex items-center justify-center font-bold text-zinc-300 text-xs">
                        {idx + 1}
                      </div>
                      <div>
                        <h5 className="font-bold text-zinc-200">{step.title}</h5>
                        <p className="text-sm text-zinc-500">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="border-lemon/30 bg-lemon/[0.02]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">The Master Prompt</h3>
                  <button 
                    onClick={() => copyToClipboard(result.masterPrompt)}
                    className="text-xs font-bold text-lemon uppercase hover:text-white transition-colors flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                    Copy for AI
                  </button>
                </div>
                <div className="bg-dark rounded-xl p-4 border border-dark-accent font-mono text-xs text-zinc-400 overflow-y-auto max-h-[300px] leading-relaxed">
                  {result.masterPrompt}
                </div>
                <p className="mt-4 text-[10px] text-zinc-500 uppercase font-bold tracking-widest">
                  Paste this into Claude 3.5 Sonnet or ChatGPT-4 for best results.
                </p>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-none bg-dark-accent/50">
                  <h4 className="text-xs font-black uppercase text-zinc-500 mb-3 tracking-widest">Growth Recommendations</h4>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm text-zinc-300 flex items-start gap-2 italic">
                        <span className="text-lemon">→</span> {rec}
                      </li>
                    ))}
                  </ul>
                </Card>
                <div className="flex flex-col justify-center gap-3">
                   <Button variant="outline" onClick={() => window.print()} className="w-full">
                     Save as PDF
                   </Button>
                   <Button variant="secondary" onClick={() => setResult(null)} className="w-full">
                     Start New Project
                   </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[500px] border-2 border-dashed border-dark-accent rounded-3xl flex flex-center items-center justify-center p-12 text-center group">
              <div className="max-w-md space-y-4">
                <div className="w-20 h-20 bg-dark-lighter rounded-3xl rotate-12 flex items-center justify-center mx-auto mb-8 group-hover:rotate-0 transition-transform duration-500 border border-dark-accent">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-zinc-500 italic uppercase">Your Result Awaits</h3>
                <p className="text-zinc-600 text-sm">Once you upload your document and click generate, the detailed architectural blueprint and mega-prompt will appear here.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Guidance Section */}
      <section className="mt-12 mb-24 animate-in fade-in duration-700">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-black italic mb-2 uppercase tracking-tighter">Document Guidance</h2>
          <p className="text-zinc-500">What information yields the best results for your project type?</p>
        </div>

        <div className="bg-dark-lighter border border-dark-accent rounded-3xl overflow-hidden">
          <div className="flex flex-wrap border-b border-dark-accent bg-dark/50">
            {(Object.keys(ASSET_GUIDES) as AssetType[]).map((type) => (
              <button
                key={type}
                onClick={() => setActiveGuide(type)}
                className={`px-6 py-4 text-xs font-bold uppercase tracking-widest transition-all ${
                  activeGuide === type 
                    ? 'bg-dark-accent text-lemon border-b-2 border-lemon' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          <div className="p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-black mb-4 italic text-zinc-100">{ASSET_GUIDES[activeGuide].title}</h3>
              <p className="text-zinc-400 mb-6 text-sm leading-relaxed">
                Ensure your document contains clear details on these variables. The more specific you are, the more high-performing the resulting AI mega-prompt will be.
              </p>
              <ul className="space-y-4">
                {ASSET_GUIDES[activeGuide].points.map((point, idx) => {
                  const [label, desc] = point.split(': ');
                  return (
                    <li key={idx} className="flex gap-3 group">
                      <div className="w-5 h-5 rounded bg-lemon/10 text-lemon flex items-center justify-center flex-none group-hover:bg-lemon group-hover:text-dark transition-all">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                      </div>
                      <span className="text-sm text-zinc-300">
                        <strong className="text-zinc-100">{label}:</strong> {desc}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-dark-accent bg-dark group">
              <div className="absolute inset-0 bg-gradient-to-br from-lemon/10 to-transparent opacity-50"></div>
              <div className="absolute inset-0 flex items-center justify-center p-8">
                <div className="space-y-2 opacity-40 group-hover:opacity-100 transition-opacity duration-500 font-mono text-[10px] text-lemon/80">
                  <p>// Ideal Document Structure</p>
                  <p># PROJECT: {activeGuide.toUpperCase()}</p>
                  <p>## TARGET: {audience || 'TBD'}</p>
                  <p>## CORE_FEATURES:</p>
                  <p>  - Feature A (Pain point resolution)</p>
                  <p>  - Feature B (Mechanism of action)</p>
                  <p>## DESIGN_CUES: Sleek, high-energy, dark-mode</p>
                  <p>## BRAND_VOICE: Authoritative but friendly</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-24 pt-8 border-t border-dark-accent flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-500 text-xs font-medium uppercase tracking-widest">
        <div>© 2024 PromptArchitect - Built for Solo Creators</div>
        <div className="flex gap-8">
          <a href="#" className="hover:text-lemon transition-colors">Privacy</a>
          <a href="#" className="hover:text-lemon transition-colors">Documentation</a>
          <a href="#" className="hover:text-lemon transition-colors">API Status</a>
        </div>
      </footer>
    </div>
  );
}
