export type SoundProfileId =
  | 'v8'
  | 'v10'
  | 'jdm_2jz'
  | 'flat6_gt3'
  | 'v12'
  | 'turbo_rally'
  | 'rotary_13b'
  | 'scifi'
  | 'formula_e'
  | 'mute';

export interface SoundProfile {
  id: SoundProfileId;
  name: string;
  category: 'Muscle' | 'Supercar' | 'JDM' | 'Track' | 'Hypercar' | 'Rally' | 'Rotary' | 'EV / Future' | 'Special';
  tagline: string;
  description: string;
  idleRpm: number;
  maxRpm: number;
  icon: string;
  accentColor: string;
  glowColor: string;
  carModelExample: string;
  cylinderCount: number | string;
  hasTurbo: boolean;
  hasBov: boolean;
  hasPops: boolean;
  bovType?: 'pssh' | 'flutter_stututu';
}

export type TransmissionMode = 'AUTO' | 'MANUAL';

export type CarConnectionMode =
  | 'android_auto_native'    // ZERO hardware needed: reads car speed & chassis acceleration directly via Android Auto USB/Wireless
  | 'car_chassis_telemetry'  // Direct Head Unit car bus telemetry
  | 'headunit_demo';         // Interactive simulator with throttle pedal

export interface NativeCarTelemetry {
  // Direct vehicle data from Android Auto CarHardwareManager
  vehicleSpeedKmh: number;
  wheelSpeedMps: number;
  longitudinalAccelG: number; // Real vehicle forward G-force
  calculatedThrottle: number; // 0% to 100% computed from acceleration & load
  engineRpm: number;          // 800 to 8500 RPM derived from speed & gear
  currentGear: number | string;
  boostPsi: number;
  carModelName: string;
  headUnitConnected: boolean;
  connectionType: 'USB Cable' | 'Wireless Android Auto' | 'Car Head Unit';
  connectionMode: CarConnectionMode;
  statusMessage: string;
}

export interface SoundTuningParams {
  masterVolume: number;
  bassBoost: number;
  popsAggressiveness: 'off' | 'mild' | 'track' | 'insane';
  turboWhistleVolume: number;
  bovVolume: number;
}

export interface AndroidProjectFile {
  path: string;
  category: 'manifest' | 'gradle' | 'obd' | 'audio' | 'auto' | 'compose' | 'res' | 'docs' | 'ci';
  language: 'kotlin' | 'xml' | 'groovy' | 'markdown' | 'yaml';
  description: string;
  content: string;
}
