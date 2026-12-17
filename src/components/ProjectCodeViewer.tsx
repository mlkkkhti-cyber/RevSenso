import React, { useState } from 'react';
import {
  FileCode,
  Folder,
  Copy,
  Check,
  Download,
  Terminal,
  ExternalLink,
  BookOpen,
} from 'lucide-react';
import JSZip from 'jszip';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectCode';
import { AndroidProjectFile } from '../types';

export const ProjectCodeViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<AndroidProjectFile>(ANDROID_PROJECT_FILES[4]); // default ObdManager.kt
  const [copied, setCopied] = useState(false);
  const [isZipping, setIsZipping] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();

      // Add all project code files
      ANDROID_PROJECT_FILES.forEach((file) => {
        zip.file(file.path, file.content);
      });

      // Add dummy placeholder sound info in res/raw
      zip.file(
        'app/src/main/res/raw/AUDIO_FILES_README.txt',
        `Drop your 6 audio files here:\n1. v8_loop.wav\n2. v10_loop.wav\n3. turbo_loop.wav\n4. scifi_loop.wav\n5. bov_pssh.wav\n6. pop_bang.wav\n\nAll .wav files should be 16-bit 44.1kHz PCM.`
      );

      // Generate zip and trigger browser download
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AutoThrottle-Android-Studio-Project.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error creating ZIP:', e);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-neutral-950 rounded-2xl border border-neutral-800 shadow-2xl overflow-hidden">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between px-6 py-4 bg-neutral-900 border-b border-neutral-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <FileCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Android Studio Project Files
              <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
                Kotlin & Android Auto
              </span>
            </h2>
            <p className="text-xs text-neutral-400">
              Ready to copy-paste or download directly into Android Studio Hedgehog / Iguana / Ladybug
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition border border-neutral-700 shadow"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Current File</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isZipping}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white transition shadow-[0_0_15px_rgba(59,130,246,0.4)]"
          >
            <Download className="w-4 h-4" />
            <span>{isZipping ? 'Packaging ZIP...' : 'Download Project (.ZIP)'}</span>
          </button>
        </div>
      </div>

      {/* Main Body: File Sidebar + Code Editor */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-[500px]">
        {/* Sidebar File Tree */}
        <div className="w-full md:w-80 bg-neutral-900/60 border-r border-neutral-800 p-3 overflow-y-auto space-y-1">
          <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider px-3 py-2 flex items-center gap-2">
            <Folder className="w-3.5 h-3.5 text-neutral-500" />
            Project Structure
          </div>

          {ANDROID_PROJECT_FILES.map((file) => {
            const isSelected = file.path === selectedFile.path;
            const filename = file.path.split('/').pop();
            const folder = file.path.substring(0, file.path.lastIndexOf('/'));

            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFile(file)}
                className={`w-full text-left p-2.5 rounded-xl transition flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-blue-600/20 border border-blue-500 text-white shadow'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/60 border border-transparent'
                }`}
              >
                <FileCode
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isSelected ? 'text-blue-400' : 'text-neutral-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold truncate text-white">{filename}</div>
                  <div className="text-[10px] text-neutral-500 truncate">{folder}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Code Display Pane */}
        <div className="flex-1 flex flex-col bg-neutral-950 overflow-hidden">
          {/* File Description Bar */}
          <div className="px-5 py-3 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-neutral-300 font-bold truncate">
                {selectedFile.path}
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-neutral-800 text-neutral-400 border border-neutral-700">
              {selectedFile.language}
            </span>
          </div>

          {/* Description banner */}
          <div className="px-5 py-2.5 bg-blue-950/20 border-b border-blue-900/30 text-xs text-blue-200 flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>{selectedFile.description}</span>
          </div>

          {/* Code Viewer with Line Numbers */}
          <div className="flex-1 overflow-auto p-4 font-mono text-xs text-neutral-200 leading-relaxed bg-[#0d0f14]">
            <pre className="select-text whitespace-pre overflow-x-auto">
              {selectedFile.content.split('\n').map((line, idx) => (
                <div key={idx} className="flex hover:bg-neutral-800/40 px-2 py-0.5 rounded">
                  <span className="w-10 select-none text-neutral-600 text-right pr-4 shrink-0 font-mono text-[11px]">
                    {idx + 1}
                  </span>
                  <span className="text-neutral-200">{line}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
