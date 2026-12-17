import React from 'react';
import {
  X,
  HelpCircle,
  FileAudio,
  Smartphone,
  Car,
  Settings,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SetupGuideModal: React.FC<SetupGuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-3xl w-full p-6 shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Android & Android Auto Setup Guide
              </h2>
              <p className="text-xs text-neutral-400">
                Step-by-step instructions for Android Studio, audio assets, and car head units
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content sections */}
        <div className="space-y-6 mt-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Step 1: Audio Assets */}
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
              <FileAudio className="w-4 h-4 text-amber-400" />
              1. Where to Place the .WAV Audio Files
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed mb-3">
              In Android Studio, navigate to <code className="text-amber-300 bg-neutral-900 px-1.5 py-0.5 rounded">app/src/main/res/raw/</code>.
              (If the <code className="text-neutral-300">raw</code> folder does not exist, right-click <code className="text-neutral-300">res</code> &rarr; <strong>New &rarr; Android Resource Directory</strong> &rarr; Resource Type: <strong>raw</strong>).
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-400">
                    <th className="py-2">File Name</th>
                    <th className="py-2">Type</th>
                    <th className="py-2">Format</th>
                    <th className="py-2">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">v8_loop.wav</td>
                    <td>Continuous Loop</td>
                    <td>16-bit 44.1kHz PCM</td>
                    <td>Base V8 crossplane rumble (~2500 RPM)</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">v10_loop.wav</td>
                    <td>Continuous Loop</td>
                    <td>16-bit 44.1kHz PCM</td>
                    <td>Screaming exotic V10 howl</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">turbo_loop.wav</td>
                    <td>Continuous Loop</td>
                    <td>16-bit 44.1kHz PCM</td>
                    <td>4-cyl boxer engine with spool tone</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-emerald-400">scifi_loop.wav</td>
                    <td>Continuous Loop</td>
                    <td>16-bit 44.1kHz PCM</td>
                    <td>Cyber ionic podracer / hyperdrive drone</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-cyan-400">bov_pssh.wav</td>
                    <td>One-Shot FX (~0.8s)</td>
                    <td>16-bit 44.1kHz PCM</td>
                    <td>Atmospheric turbo blow-off valve hiss</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono text-amber-400">pop_bang.wav</td>
                    <td>One-Shot FX (~0.6s)</td>
                    <td>16-bit 44.1kHz PCM</td>
                    <td>Exhaust overrun backfire crackle</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Step 2: Android Auto Unknown Sources */}
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
              <Car className="w-4 h-4 text-blue-400" />
              2. Enabling Android Auto Developer Mode (Unknown Sources)
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed mb-3">
              By default, Android Auto only renders apps installed from Google Play. To run your sideloaded debug APK on your car or Desktop Head Unit (DHU):
            </p>
            <ol className="list-decimal list-inside space-y-2 text-xs text-neutral-300">
              <li>
                On your phone, open <strong>Settings</strong> &rarr; search for <strong>Android Auto</strong> (or open Android Auto settings).
              </li>
              <li>
                Scroll down to the bottom to the <strong>Version and permission info</strong> item.
              </li>
              <li>
                <strong>Tap the Version line 10 times consecutively</strong> until a dialog prompts: <em>&quot;Allow development settings?&quot;</em> &rarr; Tap <strong>OK</strong>.
              </li>
              <li>
                Tap the three-dot menu (<span className="font-bold">⋮</span>) in the top-right corner &rarr; select <strong>Developer settings</strong>.
              </li>
              <li>
                Scroll down and enable the checkbox for <strong className="text-blue-400">&quot;Unknown sources&quot;</strong>.
              </li>
              <li>
                Under <strong>Application Mode</strong>, select <strong>Developer</strong> (or Release).
              </li>
            </ol>
          </div>

          {/* Step 3: Pairing with ELM327 OBD2 */}
          <div className="bg-neutral-950 p-5 rounded-2xl border border-neutral-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-2">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              3. Pairing with Bluetooth ELM327 OBD2 Adapter
            </h3>
            <ul className="space-y-2 text-xs text-neutral-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Plug your Bluetooth ELM327 scanner into your car&apos;s OBD2 port (typically located under the dashboard on the driver&apos;s side).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Turn vehicle ignition to ON (engine running or accessory mode).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  In Android Bluetooth settings, pair with <strong>OBDII</strong> (pairing PIN is usually <code className="text-emerald-400 bg-neutral-900 px-1 rounded">1234</code> or <code className="text-emerald-400 bg-neutral-900 px-1 rounded">0000</code>).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Open AutoThrottle on your phone, click the Bluetooth icon, and choose your adapter. The app will immediately send <code className="text-amber-400">ATZ</code>, <code className="text-amber-400">ATE0</code>, <code className="text-amber-400">ATSP0</code> and start querying <code className="text-blue-400">010C</code> (RPM) and <code className="text-blue-400">0111</code> (Throttle)!
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-neutral-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow"
          >
            Got It! Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
