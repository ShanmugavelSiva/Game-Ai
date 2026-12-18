let audioContext = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function playTone({ freq, endFreq = freq, duration = 0.11, type = 'sine', gain = 0.08, delay = 0 }) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startTime = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== freq) {
      oscillator.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(gain, startTime + 0.012);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  } catch {
    // Ignore audio playback errors when blocked by autoplay policies.
  }
}

export const soundEffects = {
  playMove(player, enabled = true) {
    if (!enabled) return;
    if (player === 'X') {
      playTone({ freq: 520, endFreq: 760, duration: 0.09, type: 'triangle', gain: 0.075 });
    } else {
      playTone({ freq: 390, endFreq: 310, duration: 0.11, type: 'sine', gain: 0.08 });
    }
  },

  playWin(enabled = true) {
    if (!enabled) return;
    playTone({ freq: 440, duration: 0.14, type: 'triangle', gain: 0.08, delay: 0 });
    playTone({ freq: 554.37, duration: 0.14, type: 'triangle', gain: 0.08, delay: 0.09 });
    playTone({ freq: 659.25, duration: 0.24, type: 'triangle', gain: 0.09, delay: 0.18 });
  },

  playDraw(enabled = true) {
    if (!enabled) return;
    playTone({ freq: 330, duration: 0.12, type: 'sine', gain: 0.065, delay: 0 });
    playTone({ freq: 293.66, duration: 0.18, type: 'sine', gain: 0.065, delay: 0.11 });
  },

  playAction(enabled = true) {
    if (!enabled) return;
    playTone({ freq: 620, endFreq: 480, duration: 0.055, type: 'sine', gain: 0.045 });
  },
};
