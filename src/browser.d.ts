/// <reference types="vite/client" />

interface Navigator {
  readonly deviceMemory?: number;
  readonly userAgentData?: { mobile: boolean };
}

interface Window {
  webkitAudioContext?: typeof AudioContext;
}
