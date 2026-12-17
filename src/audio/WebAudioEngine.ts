import { SoundProfileId, SoundTuningParams } from '../types';

/**
 * Advanced Procedural Real-Time Web Audio Engine Synthesizer
 * Synthesizes 9 authentic car engine sounds:
 * - V8 Crossplane Muscle
 * - V10 Screaming Exotic
 * - JDM 2JZ Twin-Turbo Inline-6
 * - Porsche Flat-6 GT3 RS
 * - Italian V12 Hypercar
 * - WRC Turbo Rally with "stututu" wastegate flutter
 * - Mazda Rotary 13B Brap
 * - Sci-Fi Cyberpunk Hyperdrive
 * - Formula E High-Voltage EV
 */
export class WebAudioEngine {
  private ctx: AudioContext | null = null;
  private isRunning: boolean = false;
  private currentProfile: SoundProfileId = 'v8';

  // Gain and Filter nodes
  private masterGain: GainNode | null = null;
  private bassGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private turboWhistleGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private bassBoostFilter: BiquadFilterNode | null = null;
  private shaperNode: WaveShaperNode | null = null;
  public analyser: AnalyserNode | null = null;

  // Active oscillators
  private oscillators: OscillatorNode[] = [];
  private subOsc: OscillatorNode | null = null;
  private turboOsc: OscillatorNode | null = null;
  private lfoNode: OscillatorNode | null = null;

  // Telemetry tracking for backfire / blow-off detection
  private previousThrottle: number = 0;
  private lastThrottleChangeTime: number = Date.now();

  // Tuning options
  private tuningParams: SoundTuningParams = {
    masterVolume: 0.8,
    bassBoost: 1.2,
    popsAggressiveness: 'track',
    turboWhistleVolume: 0.7,
    bovVolume: 0.9,
  };

  // Callbacks for UI telemetry triggers
  public onPopBangTriggered?: () => void;
  public onBovTriggered?: (type: 'pssh' | 'stututu') => void;

  public init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();

    // Master bus
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.tuningParams.masterVolume, this.ctx.currentTime);

    // Audio Visualizer Analyser Node
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Sub-bass thump chain
    this.bassGain = this.ctx.createGain();
    this.bassGain.gain.setValueAtTime(this.tuningParams.bassBoost, this.ctx.currentTime);
    this.bassBoostFilter = this.ctx.createBiquadFilter();
    this.bassBoostFilter.type = 'lowshelf';
    this.bassBoostFilter.frequency.setValueAtTime(110, this.ctx.currentTime);
    this.bassBoostFilter.gain.setValueAtTime(6.0, this.ctx.currentTime);

    // Engine mid/treble tone chain
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.55, this.ctx.currentTime);

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(1200, this.ctx.currentTime);
    this.filter.Q.setValueAtTime(2.2, this.ctx.currentTime);

    this.shaperNode = this.ctx.createWaveShaper();
    this.shaperNode.curve = this.makeDistortionCurve(22);
    this.shaperNode.oversample = '4x';

    // Wiring
    this.engineGain.connect(this.shaperNode);
    this.shaperNode.connect(this.filter);
    this.filter.connect(this.bassBoostFilter);
    this.bassBoostFilter.connect(this.masterGain);

    this.setupProfileOscillators(this.currentProfile);
    this.isRunning = true;
  }

  private makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
    const k = typeof amount === 'number' ? amount : 50;
    const nSamples = 44100;
    const curve = new Float32Array(nSamples);
    const deg = Math.PI / 180;
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  public setTuningParams(params: Partial<SoundTuningParams>) {
    this.tuningParams = { ...this.tuningParams, ...params };
    if (!this.ctx) return;

    if (this.masterGain && this.currentProfile !== 'mute') {
      this.masterGain.gain.setTargetAtTime(this.tuningParams.masterVolume, this.ctx.currentTime, 0.05);
    }
    if (this.bassBoostFilter) {
      const db = (this.tuningParams.bassBoost - 1.0) * 8.0;
      this.bassBoostFilter.gain.setTargetAtTime(Math.max(-6, Math.min(12, db)), this.ctx.currentTime, 0.05);
    }
  }

  public setProfile(profile: SoundProfileId) {
    this.currentProfile = profile;
    if (!this.ctx) return;

    if (profile === 'mute') {
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    } else {
      if (this.masterGain) {
        this.masterGain.gain.setTargetAtTime(this.tuningParams.masterVolume, this.ctx.currentTime, 0.05);
      }
    }

    this.stopOscillators();
    this.setupProfileOscillators(profile);
  }

  private stopOscillators() {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (ignored) {}
    });
    this.oscillators = [];

    if (this.subOsc) {
      try {
        this.subOsc.stop();
        this.subOsc.disconnect();
      } catch (ignored) {}
      this.subOsc = null;
    }

    if (this.turboOsc) {
      try {
        this.turboOsc.stop();
        this.turboOsc.disconnect();
      } catch (ignored) {}
      this.turboOsc = null;
    }

    if (this.lfoNode) {
      try {
        this.lfoNode.stop();
        this.lfoNode.disconnect();
      } catch (ignored) {}
      this.lfoNode = null;
    }
  }

  private setupProfileOscillators(profile: SoundProfileId) {
    if (!this.ctx || !this.engineGain || profile === 'mute') return;

    const now = this.ctx.currentTime;

    // Sub-bass chest thump oscillator for all internal combustion engines
    if (profile !== 'scifi' && profile !== 'formula_e') {
      this.subOsc = this.ctx.createOscillator();
      this.subOsc.type = 'sine';
      this.subOsc.frequency.setValueAtTime(32, now);
      if (this.bassGain) {
        this.subOsc.connect(this.bassGain);
        if (this.masterGain) this.bassGain.connect(this.masterGain);
      }
      this.subOsc.start(now);
    }

    if (profile === 'v8') {
      // Crossplane V8: Deep lumpy rumble, heavy 2nd & 4th order harmonics
      const sub = this.ctx.createOscillator();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(42, now);

      const mid = this.ctx.createOscillator();
      mid.type = 'triangle';
      mid.frequency.setValueAtTime(84, now);

      const high = this.ctx.createOscillator();
      high.type = 'sawtooth';
      high.frequency.setValueAtTime(126, now);

      sub.connect(this.engineGain);
      mid.connect(this.engineGain);
      high.connect(this.engineGain);

      sub.start(now);
      mid.start(now);
      high.start(now);

      this.oscillators = [sub, mid, high];
    } else if (profile === 'v10') {
      // Screaming exotic V10: High fundamental, screaming 5th & 10th harmonics
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(75, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(150, now);

      const osc3 = this.ctx.createOscillator();
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(300, now);

      osc1.connect(this.engineGain);
      osc2.connect(this.engineGain);
      osc3.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      this.oscillators = [osc1, osc2, osc3];
    } else if (profile === 'jdm_2jz') {
      // Twin-Turbo 2JZ Straight-6: Metallic rasp + spool
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(52, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(104, now);

      const squareGain = this.ctx.createGain();
      squareGain.gain.setValueAtTime(0.35, now);
      osc2.connect(squareGain);
      squareGain.connect(this.engineGain);
      osc1.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);

      // Turbo Spool Whistle
      this.setupTurboWhistle(now, 1400);
      this.oscillators = [osc1, osc2];
    } else if (profile === 'flat6_gt3') {
      // Porsche Flat-6 GT3: High metallic rasp, dry mechanical induction
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(65, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(130, now);

      const osc3 = this.ctx.createOscillator();
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(195, now);

      osc1.connect(this.engineGain);
      osc2.connect(this.engineGain);
      osc3.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      this.oscillators = [osc1, osc2, osc3];
    } else if (profile === 'v12') {
      // Italian 6.5L V12: Operatic, multi-layered silky symphony
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(90, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(180, now);

      const osc3 = this.ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(360, now);

      osc1.connect(this.engineGain);
      osc2.connect(this.engineGain);
      osc3.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      this.oscillators = [osc1, osc2, osc3];
    } else if (profile === 'turbo_rally') {
      // WRC Group B Turbo: Gritty 4-cyl boxer + loud turbo whistle & flutter
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(48, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(96, now);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.4, now);
      osc2.connect(g2);
      g2.connect(this.engineGain);
      osc1.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);

      this.setupTurboWhistle(now, 1600);
      this.oscillators = [osc1, osc2];
    } else if (profile === 'rotary_13b') {
      // Mazda Rotary 13B: Fast lumpy brap-brap idle and high-pitched triangular buzz
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(60, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(120, now);

      // Brap idle modulation
      this.lfoNode = this.ctx.createOscillator();
      this.lfoNode.type = 'sine';
      this.lfoNode.frequency.setValueAtTime(8, now); // 8 Hz brap
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(18, now);
      this.lfoNode.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      osc1.connect(this.engineGain);
      osc2.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);
      this.lfoNode.start(now);

      this.oscillators = [osc1, osc2];
    } else if (profile === 'scifi') {
      // Cyberpunk Ionic Thruster / Podracer
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(45, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(140, now);

      this.lfoNode = this.ctx.createOscillator();
      this.lfoNode.type = 'sine';
      this.lfoNode.frequency.setValueAtTime(14, now);
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(22, now);
      this.lfoNode.connect(lfoGain);
      lfoGain.connect(osc1.frequency);

      osc1.connect(this.engineGain);
      osc2.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);
      this.lfoNode.start(now);

      this.oscillators = [osc1, osc2];
    } else if (profile === 'formula_e') {
      // High-voltage electric motor inverter whine
      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(600, now);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1200, now);

      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.25, now);
      osc2.connect(g2);
      g2.connect(this.engineGain);
      osc1.connect(this.engineGain);

      osc1.start(now);
      osc2.start(now);

      this.oscillators = [osc1, osc2];
    }
  }

  private setupTurboWhistle(now: number, baseFreq: number) {
    if (!this.ctx) return;
    this.turboWhistleGain = this.ctx.createGain();
    this.turboWhistleGain.gain.setValueAtTime(0.02, now);

    this.turboOsc = this.ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboOsc.frequency.setValueAtTime(baseFreq, now);

    this.turboOsc.connect(this.turboWhistleGain);
    if (this.masterGain) {
      this.turboWhistleGain.connect(this.masterGain);
    }
    this.turboOsc.start(now);
  }

  public updateTelemetry(rpm: number, throttle: number) {
    if (!this.ctx || !this.isRunning || this.currentProfile === 'mute') {
      this.detectThrottleDrop(throttle);
      return;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const clampedRpm = Math.max(600, Math.min(10000, rpm));
    const clampedThrottle = Math.max(0, Math.min(100, throttle));

    const rpmFactor = clampedRpm / 800;

    // Sub-bass frequency updates with RPM
    if (this.subOsc) {
      this.subOsc.frequency.setTargetAtTime(28 * Math.sqrt(rpmFactor), now, 0.04);
    }

    if (this.currentProfile === 'v8') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(32 * rpmFactor, now, 0.04);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(64 * rpmFactor, now, 0.04);
      if (this.oscillators[2]) this.oscillators[2].frequency.setTargetAtTime(128 * rpmFactor, now, 0.04);

      if (this.filter) {
        const cutoff = 450 + (clampedThrottle / 100) * 2400 + rpmFactor * 320;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.05);
      }
    } else if (this.currentProfile === 'v10') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(55 * rpmFactor, now, 0.03);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(110 * rpmFactor, now, 0.03);
      if (this.oscillators[2]) this.oscillators[2].frequency.setTargetAtTime(220 * rpmFactor, now, 0.03);

      if (this.filter) {
        const cutoff = 800 + (clampedThrottle / 100) * 3800 + rpmFactor * 500;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    } else if (this.currentProfile === 'jdm_2jz') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(42 * rpmFactor, now, 0.04);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(84 * rpmFactor, now, 0.04);

      if (this.turboOsc && this.turboWhistleGain) {
        const whistleFreq = 1350 + rpmFactor * 420 + clampedThrottle * 14;
        this.turboOsc.frequency.setTargetAtTime(whistleFreq, now, 0.05);
        const vol = (0.01 + (clampedThrottle / 100) * 0.22) * this.tuningParams.turboWhistleVolume;
        this.turboWhistleGain.gain.setTargetAtTime(vol, now, 0.07);
      }

      if (this.filter) {
        const cutoff = 600 + (clampedThrottle / 100) * 2800 + rpmFactor * 350;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    } else if (this.currentProfile === 'flat6_gt3') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(48 * rpmFactor, now, 0.03);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(96 * rpmFactor, now, 0.03);
      if (this.oscillators[2]) this.oscillators[2].frequency.setTargetAtTime(192 * rpmFactor, now, 0.03);

      if (this.filter) {
        const cutoff = 750 + (clampedThrottle / 100) * 3200 + rpmFactor * 420;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    } else if (this.currentProfile === 'v12') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(65 * rpmFactor, now, 0.03);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(130 * rpmFactor, now, 0.03);
      if (this.oscillators[2]) this.oscillators[2].frequency.setTargetAtTime(260 * rpmFactor, now, 0.03);

      if (this.filter) {
        const cutoff = 900 + (clampedThrottle / 100) * 3600 + rpmFactor * 480;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    } else if (this.currentProfile === 'turbo_rally') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(36 * rpmFactor, now, 0.04);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(72 * rpmFactor, now, 0.04);

      if (this.turboOsc && this.turboWhistleGain) {
        const whistleFreq = 1500 + rpmFactor * 480 + clampedThrottle * 16;
        this.turboOsc.frequency.setTargetAtTime(whistleFreq, now, 0.05);
        const vol = (0.01 + (clampedThrottle / 100) * 0.28) * this.tuningParams.turboWhistleVolume;
        this.turboWhistleGain.gain.setTargetAtTime(vol, now, 0.06);
      }

      if (this.filter) {
        const cutoff = 550 + (clampedThrottle / 100) * 2900 + rpmFactor * 360;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    } else if (this.currentProfile === 'rotary_13b') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(50 * rpmFactor, now, 0.04);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(100 * rpmFactor, now, 0.04);

      // Reduce brap LFO speed at high revs (rotary braps mainly at idle)
      if (this.lfoNode) {
        const brapSpeed = Math.max(2, 12 - (rpmFactor - 1) * 3);
        this.lfoNode.frequency.setTargetAtTime(brapSpeed, now, 0.05);
      }

      if (this.filter) {
        const cutoff = 650 + (clampedThrottle / 100) * 3100 + rpmFactor * 380;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    } else if (this.currentProfile === 'scifi') {
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(45 * Math.pow(rpmFactor, 1.3), now, 0.04);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(180 * Math.pow(rpmFactor, 1.2), now, 0.04);

      if (this.filter) {
        const cutoff = 400 + Math.pow(clampedThrottle / 100, 1.5) * 4800;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.05);
      }
    } else if (this.currentProfile === 'formula_e') {
      // Inverter whine scales linearly with RPM / speed
      const evPitch = 500 + rpmFactor * 350;
      if (this.oscillators[0]) this.oscillators[0].frequency.setTargetAtTime(evPitch, now, 0.03);
      if (this.oscillators[1]) this.oscillators[1].frequency.setTargetAtTime(evPitch * 2.2, now, 0.03);

      if (this.filter) {
        const cutoff = 1200 + (clampedThrottle / 100) * 4000;
        this.filter.frequency.setTargetAtTime(cutoff, now, 0.04);
      }
    }

    // Engine volume: higher under throttle load
    if (this.engineGain) {
      const volume = 0.38 + (clampedThrottle / 100) * 0.48;
      this.engineGain.gain.setTargetAtTime(volume, now, 0.04);
    }

    this.detectThrottleDrop(clampedThrottle);
  }

  private detectThrottleDrop(throttle: number) {
    const now = Date.now();
    const timeDelta = now - this.lastThrottleChangeTime;

    // Detect fast throttle release
    if (this.previousThrottle > 55 && throttle < 20 && timeDelta < 380) {
      this.triggerOverrunEffect();
    }

    this.previousThrottle = throttle;
    this.lastThrottleChangeTime = now;
  }

  public triggerOverrunEffect() {
    if (!this.ctx || this.currentProfile === 'mute') return;

    if (this.currentProfile === 'turbo_rally') {
      // Group B famous wastegate flutter "stututu"
      this.playCompressorSurge();
      this.onBovTriggered?.('stututu');
      if (this.tuningParams.popsAggressiveness !== 'off') {
        setTimeout(() => this.playPopsAndBangs(), 300);
      }
    } else if (this.currentProfile === 'jdm_2jz') {
      // Loud atmospheric blow-off valve "pssshh"
      this.playBlowOffValve();
      this.onBovTriggered?.('pssh');
      if (this.tuningParams.popsAggressiveness !== 'off') {
        setTimeout(() => this.playPopsAndBangs(), 180);
      }
    } else if (
      this.currentProfile === 'v8' ||
      this.currentProfile === 'v10' ||
      this.currentProfile === 'flat6_gt3' ||
      this.currentProfile === 'rotary_13b' ||
      this.currentProfile === 'v12'
    ) {
      if (this.tuningParams.popsAggressiveness !== 'off') {
        this.playPopsAndBangs();
        this.onPopBangTriggered?.();
      }
    }
  }

  // Gear Shift DSG "Fart" Crackle
  public playUpshiftPop() {
    if (!this.ctx || !this.masterGain || this.currentProfile === 'mute') return;
    const now = this.ctx.currentTime;

    const thud = this.ctx.createOscillator();
    thud.type = 'sawtooth';
    thud.frequency.setValueAtTime(110, now);
    thud.frequency.exponentialRampToValueAtTime(30, now + 0.12);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.85, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.13);

    thud.connect(gain);
    gain.connect(this.masterGain);

    thud.start(now);
    thud.stop(now + 0.14);

    this.onPopBangTriggered?.();
  }

  // Downshift Rev-Match Throttle Blip
  public playDownshiftBlip() {
    if (!this.ctx || !this.masterGain || this.currentProfile === 'mute') return;
    const now = this.ctx.currentTime;

    const blip = this.ctx.createOscillator();
    blip.type = 'triangle';
    blip.frequency.setValueAtTime(140, now);
    blip.frequency.linearRampToValueAtTime(280, now + 0.08);
    blip.frequency.exponentialRampToValueAtTime(90, now + 0.22);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.23);

    blip.connect(gain);
    gain.connect(this.masterGain);

    blip.start(now);
    blip.stop(now + 0.24);
  }

  // Atmospheric Blow-Off Valve (Hiss)
  private playBlowOffValve() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const hpFilter = this.ctx.createBiquadFilter();
    hpFilter.type = 'bandpass';
    hpFilter.frequency.setValueAtTime(3200, now);
    hpFilter.Q.setValueAtTime(2.0, now);

    const bovGain = this.ctx.createGain();
    bovGain.gain.setValueAtTime(0.45 * this.tuningParams.bovVolume, now);
    bovGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    noise.connect(hpFilter);
    hpFilter.connect(bovGain);
    bovGain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + 0.6);
  }

  // Group B Wastegate Flutter / Compressor Surge ("Stututu")
  private playCompressorSurge() {
    if (!this.ctx || !this.masterGain) return;
    const flutters = 5;

    for (let i = 0; i < flutters; i++) {
      const delay = i * 0.065;
      const t = this.ctx.currentTime + delay;

      const bufferSize = Math.floor(this.ctx.sampleRate * 0.08);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200 - i * 180, t);
      filter.Q.setValueAtTime(4.0, t);

      const gain = this.ctx.createGain();
      const amplitude = Math.max(0.05, (1.0 - i * 0.18) * 0.4 * this.tuningParams.bovVolume);
      gain.gain.setValueAtTime(amplitude, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      noise.start(t);
      noise.stop(t + 0.08);
    }
  }

  // Overrun Pops & Bangs Crackles
  public playPopsAndBangs() {
    if (!this.ctx || !this.masterGain) return;

    let popCount = 2;
    if (this.tuningParams.popsAggressiveness === 'mild') popCount = Math.floor(Math.random() * 2) + 1;
    if (this.tuningParams.popsAggressiveness === 'track') popCount = Math.floor(Math.random() * 3) + 3;
    if (this.tuningParams.popsAggressiveness === 'insane') popCount = Math.floor(Math.random() * 5) + 4;

    for (let i = 0; i < popCount; i++) {
      const delay = i * (0.07 + Math.random() * 0.08);
      const popTime = this.ctx.currentTime + delay;

      // Deep combustion thud
      const thud = this.ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(140 + Math.random() * 30, popTime);
      thud.frequency.exponentialRampToValueAtTime(32, popTime + 0.13);

      const thudGain = this.ctx.createGain();
      thudGain.gain.setValueAtTime(0.85, popTime);
      thudGain.gain.exponentialRampToValueAtTime(0.01, popTime + 0.14);

      thud.connect(thudGain);
      thudGain.connect(this.masterGain);

      thud.start(popTime);
      thud.stop(popTime + 0.15);

      // Sharp supersonic snap
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.09);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let j = 0; j < bufferSize; j++) {
        data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.25));
      }

      const crackle = this.ctx.createBufferSource();
      crackle.buffer = buffer;

      const crackFilter = this.ctx.createBiquadFilter();
      crackFilter.type = 'bandpass';
      crackFilter.frequency.setValueAtTime(1900 + Math.random() * 800, popTime);
      crackFilter.Q.setValueAtTime(2.2, popTime);

      const crackGain = this.ctx.createGain();
      crackGain.gain.setValueAtTime(0.7, popTime);
      crackGain.gain.exponentialRampToValueAtTime(0.01, popTime + 0.09);

      crackle.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(this.masterGain);

      crackle.start(popTime);
      crackle.stop(popTime + 0.1);
    }
  }

  public destroy() {
    this.stopOscillators();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
    this.isRunning = false;
  }
}
