import React, { useCallback, useState } from 'react';
import { Upload } from 'lucide-react';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
}

const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    }
  }, [onFileSelect]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  }, [onFileSelect]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative w-full h-80 rounded-3xl border-3 border-dashed transition-all duration-300 ease-in-out cursor-pointer
        flex flex-col items-center justify-center group overflow-hidden
        ${isDragging 
          ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]' 
          : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'
        }
      `}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      
      <div className={`
        flex flex-col items-center justify-center text-center p-8 transition-transform duration-300
        ${isDragging ? 'scale-110' : 'group-hover:scale-105'}
      `}>
        <div className="mb-6 p-5 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-xl shadow-cyan-500/30">
          <Upload className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-3">
          {isDragging ? '释放以上传' : '点击或拖拽上传图片'}
        </h3>
        <p className="text-slate-400 text-base max-w-[280px]">
          支持 PNG, JPG, WEBP 格式<br/>建议上传 256x256 以上的高清图
        </p>
      </div>
      
      {/* Decorative background blurs */}
      <div className="absolute -top-12 -left-12 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
};

export default UploadZone;