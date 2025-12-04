import React, { useState, useEffect } from 'react';
import { Download, Sparkles, RefreshCcw, Layers, Image as ImageIcon, Settings2, CheckSquare, Square } from 'lucide-react';
import StarryBackground from './components/StarryBackground';
import UploadZone from './components/UploadZone';
import { generateIco } from './services/icoBuilder';
import { IconSize, IconFile } from './types';

const App: React.FC = () => {
  const [currentFile, setCurrentFile] = useState<IconFile | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<IconSize[]>([16, 32, 48, 64, 128, 256]);
  const [borderRadius, setBorderRadius] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const AVAILABLE_SIZES: IconSize[] = [16, 32, 48, 64, 128, 256];

  useEffect(() => {
    // Cleanup URL objects on unmount or file change
    return () => {
      if (currentFile) URL.revokeObjectURL(currentFile.url);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [currentFile, previewUrl]);

  // Re-generate preview when radius changes if a file is loaded
  useEffect(() => {
    if (currentFile && previewUrl) {
      // Debounce auto-update or just reset preview to force user to click convert?
      // To keep it performant, let's just invalidate the current preview so user knows to re-convert
      // Or we can auto-convert if performance allows. Let's invalidate for clarity.
      setPreviewUrl(null); 
    }
  }, [borderRadius]);

  const handleFileSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setCurrentFile({
        originalName: file.name,
        url,
        imgElement: img
      });
      setPreviewUrl(null);
    };
    img.src = url;
  };

  const toggleSize = (size: IconSize) => {
    setSelectedSizes(prev => {
      if (prev.includes(size)) {
        if (prev.length === 1) return prev; // Prevent empty selection
        return prev.filter(s => s !== size);
      }
      return [...prev, size].sort((a, b) => a - b);
    });
  };

  const selectAllSizes = () => setSelectedSizes(AVAILABLE_SIZES);

  const handleConvert = async () => {
    if (!currentFile || selectedSizes.length === 0) return;

    setIsGenerating(true);
    try {
      // Delay for UI feedback
      await new Promise(resolve => setTimeout(resolve, 500));

      const icoBlob = await generateIco(currentFile.imgElement, selectedSizes, borderRadius);
      const icoUrl = URL.createObjectURL(icoBlob);
      setPreviewUrl(icoUrl);
    } catch (error) {
      console.error("Failed to generate ICO", error);
      alert("生成图标失败，请重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!previewUrl || !currentFile) return;
    
    const link = document.createElement('a');
    link.href = previewUrl;
    const name = currentFile.originalName.replace(/\.[^/.]+$/, "") + ".ico";
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="relative min-h-screen text-white font-sans selection:bg-cyan-500/30">
      <StarryBackground />

      <div className="relative z-10 container mx-auto px-6 py-16 md:py-24 flex flex-col items-center min-h-screen">
        
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in-down">
          <h1 className="text-6xl md:text-8xl font-black tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 drop-shadow-2xl">
            p2ico
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            将您的图片转换为专业的 Windows 图标文件。
            <span className="block mt-3 text-base text-slate-500">支持圆角裁剪 &bull; 多尺寸合一 &bull; 纯本地极速处理</span>
          </p>
        </div>

        {/* Main Card - Increased width to 6xl */}
        <div className="w-full max-w-6xl bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-black/50">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
            
            {/* Left Column: Input Controls */}
            <div className="space-y-10">
              <UploadZone onFileSelect={handleFileSelect} />

              {/* Controls Container */}
              <div className="bg-white/5 rounded-3xl p-8 border border-white/5 space-y-8">
                
                {/* Roundness Control */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Settings2 className="w-6 h-6 text-purple-400" />
                      <h3 className="font-bold text-xl text-slate-200">圆角设置</h3>
                    </div>
                    <span className="text-cyan-400 font-mono text-lg">{borderRadius}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    step="1"
                    value={borderRadius}
                    onChange={(e) => setBorderRadius(Number(e.target.value))}
                    className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-2">
                    <span>直角</span>
                    <span>圆形</span>
                  </div>
                </div>

                {/* Size Selection */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <Layers className="w-6 h-6 text-cyan-400" />
                      <h3 className="font-bold text-xl text-slate-200">输出尺寸</h3>
                    </div>
                    <button 
                      onClick={selectAllSizes}
                      className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
                    >
                      <CheckSquare className="w-4 h-4" /> 全选
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    {AVAILABLE_SIZES.map((size) => (
                      <button
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`
                          py-3 px-4 rounded-xl text-base font-semibold transition-all duration-200
                          border border-transparent flex items-center justify-center gap-2
                          ${selectedSizes.includes(size)
                            ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/20 scale-105'
                            : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white'
                          }
                        `}
                      >
                        {selectedSizes.includes(size) ? <CheckSquare className="w-4 h-4"/> : <Square className="w-4 h-4"/>}
                        {size}px
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div>
                <button
                  onClick={handleConvert}
                  disabled={!currentFile || isGenerating}
                  className={`
                    w-full py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-3
                    transition-all duration-300 transform
                    ${!currentFile
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-white/5'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:scale-[1.02] hover:shadow-2xl hover:shadow-cyan-500/25 ring-2 ring-cyan-500/20'
                    }
                  `}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCcw className="w-6 h-6 animate-spin" />
                      正在处理...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6" />
                      开始转换 (生成 ICO)
                    </>
                  )}
                </button>
                {!currentFile && (
                  <p className="text-center text-slate-500 mt-3 text-sm">请先上传图片以启用</p>
                )}
              </div>
            </div>

            {/* Right Column: Preview & Output */}
            <div className="flex flex-col h-full bg-black/20 rounded-[2.5rem] p-8 border border-white/5 relative overflow-hidden">
               {/* Decorative glow */}
               <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />

               <div className="flex items-center gap-3 mb-8">
                  <ImageIcon className="w-6 h-6 text-purple-400" />
                  <h3 className="font-bold text-2xl text-slate-200">效果预览</h3>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
                  {currentFile ? (
                    <div className="w-full h-full flex flex-col items-center">
                       {/* Main Preview Container */}
                       <div className="relative group mb-12 p-8 border-2 border-dashed border-white/10 rounded-2xl bg-white/5 w-full flex items-center justify-center min-h-[300px]">
                          <img 
                            src={previewUrl || currentFile.url} 
                            alt="Preview" 
                            style={{ borderRadius: previewUrl ? '0' : `${borderRadius}%` }} // If previewUrl is set, the ICO binary already has radii. If not, show CSS preview on raw image.
                            className="max-h-64 max-w-full object-contain drop-shadow-2xl transition-all duration-300"
                          />
                          
                          {previewUrl ? (
                             <div className="absolute top-4 right-4 bg-green-500 text-white text-sm font-bold px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2 animate-pulse">
                               <CheckSquare className="w-4 h-4" /> 转换完成
                             </div>
                          ) : (
                            <div className="absolute top-4 right-4 bg-yellow-500/80 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                               原始预览
                             </div>
                          )}
                       </div>

                       {/* Status Info */}
                       <div className="w-full mb-8">
                         <p className="text-slate-400 text-sm mb-3">包含尺寸:</p>
                         <div className="flex flex-wrap gap-2">
                           {selectedSizes.map(size => (
                             <div key={size} className="text-sm bg-slate-800 text-cyan-400 px-3 py-1.5 rounded-lg border border-cyan-900/30 font-mono">
                               {size}x{size}
                             </div>
                           ))}
                         </div>
                       </div>
                       
                       {/* Download Action */}
                       {previewUrl && (
                         <div className="animate-fade-in-up w-full mt-auto">
                           <button
                            onClick={handleDownload}
                            className="w-full py-5 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-bold text-xl flex items-center justify-center gap-3 shadow-xl shadow-green-900/20 transition-all hover:-translate-y-1"
                           >
                             <Download className="w-6 h-6" />
                             下载 ICO 文件
                           </button>
                           <p className="text-center text-sm text-slate-500 mt-4 bg-black/20 py-2 rounded-lg">
                             提示：下载的文件包含所有选中的尺寸，系统会自动选择最佳尺寸显示。
                           </p>
                         </div>
                       )}
                    </div>
                  ) : (
                    <div className="text-center text-slate-600">
                      <div className="w-24 h-24 mx-auto bg-white/5 rounded-full flex items-center justify-center mb-6">
                        <ImageIcon className="w-10 h-10 opacity-30" />
                      </div>
                      <p className="text-lg">上传图片后在此处预览效果</p>
                    </div>
                  )}
                </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 text-slate-600 text-sm text-center">
          <p>© {new Date().getFullYear()} p2ico. 安全承诺：所有图片处理均在您的浏览器本地完成，不会上传至服务器。</p>
        </footer>

      </div>
    </div>
  );
};

export default App;