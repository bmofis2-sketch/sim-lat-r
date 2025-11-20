import React, { useState, useEffect, useRef } from 'react';
import Building from './components/Building';
import { Activity, Play, Square, Info, AlertTriangle, Share2, Check, Globe, X, UploadCloud } from 'lucide-react';
import { getSimulationAnalysis } from './services/geminiService';

const App: React.FC = () => {
  const [magnitude, setMagnitude] = useState<number>(5.0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showDeployModal, setShowDeployModal] = useState(false);

  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>();

  const animate = (time: number) => {
    if (!startTimeRef.current) startTimeRef.current = time;
    const deltaTime = (time - startTimeRef.current) / 1000; // Seconds
    setElapsedTime(deltaTime);
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (isSimulating) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      setElapsedTime(0);
      startTimeRef.current = undefined;
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isSimulating]);

  const toggleSimulation = () => {
    setIsSimulating(!isSimulating);
    if (!isSimulating && !analysis) {
      // Trigger AI analysis when starting for the first time or if empty
      handleGetAnalysis();
    }
  };

  const handleGetAnalysis = async () => {
    setIsLoadingAnalysis(true);
    const result = await getSimulationAnalysis(magnitude);
    setAnalysis(result);
    setIsLoadingAnalysis(false);
  };

  const handleShare = () => {
    const currentUrl = window.location.href;
    const isBlob = currentUrl.startsWith('blob:');
    const isLocal = currentUrl.includes('localhost') || currentUrl.includes('127.0.0.1');

    // If it's a blob or localhost, it's not shareable publicly. Show the guide.
    if (isBlob || isLocal) {
      setShowDeployModal(true);
      return;
    }

    // If it looks like a real URL, copy it
    navigator.clipboard.writeText(currentUrl);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Magnitude Color Scale
  const getMagColor = () => {
    if (magnitude < 5) return 'text-green-600';
    if (magnitude < 7) return 'text-orange-500';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md p-4 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Activity className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">LRB Deprem Simülatörü</h1>
              <p className="text-xs text-slate-500">Sismik İzolasyon Karşılaştırması</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden md:block text-sm text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
               Google Gemini API Powered
             </div>
             
             <button 
               onClick={handleShare}
               className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors border font-medium text-sm
                 ${isCopied 
                   ? 'bg-green-50 text-green-700 border-green-200' 
                   : 'bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200'}`}
             >
               {isCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
               {isCopied ? 'Kopyalandı' : 'Paylaş'}
             </button>
          </div>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-8 overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Controls & Info */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Control Panel */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <div className="w-2 h-6 bg-blue-600 rounded-full"></div>
                Kontrol Paneli
              </h2>

              <div className="space-y-6">
                {/* Magnitude Slider */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="font-medium text-slate-700">Deprem Şiddeti</label>
                    <span className={`font-bold text-xl ${getMagColor()}`}>{magnitude.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="3.0"
                    max="9.0"
                    step="0.1"
                    value={magnitude}
                    onChange={(e) => {
                      setMagnitude(parseFloat(e.target.value));
                      setAnalysis(null); // Reset analysis on change
                    }}
                    disabled={isSimulating}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>Hafif (3.0)</span>
                    <span>Yıkıcı (9.0)</span>
                  </div>
                </div>

                {/* Start/Stop Button */}
                <button
                  onClick={toggleSimulation}
                  className={`w-full py-4 rounded-xl text-white font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2
                    ${isSimulating 
                      ? 'bg-red-500 hover:bg-red-600 shadow-red-200' 
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
                    }`}
                >
                  {isSimulating ? (
                    <>
                      <Square className="w-5 h-5 fill-current" /> Simülasyonu Durdur
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-current" /> Simülasyonu Başlat
                    </>
                  )}
                </button>

                {/* Warnings */}
                {magnitude >= 7.0 && (
                  <div className="bg-red-50 border border-red-100 p-3 rounded-lg flex items-start gap-2 text-sm text-red-700">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <p>Yüksek şiddet! Sabit tabanlı binalarda kalıcı hasar ve yıkılma riski yüksektir.</p>
                  </div>
                )}
              </div>
            </div>

            {/* AI Analysis Panel */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 flex flex-col h-fit">
               <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-purple-600" />
                Yapay Zeka Analizi
              </h2>
              
              <div className="prose prose-sm prose-slate max-w-none overflow-y-auto max-h-[300px] pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                {isLoadingAnalysis ? (
                  <div className="flex flex-col items-center justify-center py-8 space-y-3 animate-pulse">
                    <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="text-slate-400">Gemini analiz ediyor...</p>
                  </div>
                ) : analysis ? (
                  <div className="text-slate-600 whitespace-pre-line leading-relaxed">
                    {analysis}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <p>Simülasyonu başlatarak veya büyüklüğü değiştirerek analiz alın.</p>
                    <button 
                      onClick={handleGetAnalysis}
                      className="mt-4 text-blue-600 text-sm font-medium hover:underline"
                    >
                      Analizi Şimdi Oluştur
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Simulation Visualization */}
          <div className="lg:col-span-2 bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 relative overflow-hidden flex flex-col">
             {/* Sky/Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-900 z-0"></div>
            
            {/* Ground Plane */}
            <div className="absolute bottom-0 w-full h-24 bg-[#2a2a2a] border-t border-slate-700 z-10">
               <div className="w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/concrete-wall.png')]"></div>
            </div>

            {/* Simulation Area */}
            <div className="relative z-20 flex-grow flex justify-center items-end pb-24 gap-16 md:gap-32 pt-20">
              
              {/* Building 1: Fixed Base */}
              <Building 
                isIsolated={false} 
                magnitude={magnitude} 
                isRunning={isSimulating} 
                elapsedTime={elapsedTime} 
              />

              {/* Building 2: Isolated */}
              <Building 
                isIsolated={true} 
                magnitude={magnitude} 
                isRunning={isSimulating} 
                elapsedTime={elapsedTime} 
              />

            </div>

            {/* Simulation HUD */}
            <div className="absolute top-4 right-4 z-30 text-right">
              <div className="bg-black/50 backdrop-blur-md text-white p-2 rounded-lg border border-white/10 text-xs font-mono">
                <div>ZAMAN: {elapsedTime.toFixed(2)}s</div>
                <div className={isSimulating ? "text-green-400" : "text-red-400"}>
                  DURUM: {isSimulating ? "AKTİF" : "BEKLEMEDE"}
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Deploy Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
            <button 
              onClick={() => setShowDeployModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <Globe className="w-8 h-8 text-blue-600" />
              </div>
              
              <h3 className="text-xl font-bold text-slate-800 mb-2">Bu Link Paylaşılamaz</h3>
              <p className="text-slate-600 text-sm mb-6">
                Şu anda bir önizleme ortamındasınız ({window.location.protocol === 'blob:' ? 'Blob URL' : 'Localhost'}). 
                Bu adresi kopyalayıp başkasına atarsanız, <strong>onlarda açılmayacaktır.</strong>
              </p>

              <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-3">
                <h4 className="font-semibold text-sm text-slate-700 flex items-center gap-2">
                  <UploadCloud className="w-4 h-4" />
                  Nasıl Yayınlarım?
                </h4>
                <ol className="list-decimal list-inside text-xs text-slate-600 space-y-2">
                  <li>Eğer bu bir online editör ise (StackBlitz, Bolt, v0 vb.), sağ üstteki <strong>Publish</strong> veya <strong>Deploy</strong> butonuna basın.</li>
                  <li>Kodları bilgisayarınıza indirip <strong>Netlify Drop</strong> veya <strong>Vercel</strong> kullanarak ücretsiz yayınlayın.</li>
                </ol>
              </div>

              <button 
                onClick={() => setShowDeployModal(false)}
                className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-colors"
              >
                Anladım
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;