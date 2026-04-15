/**
 * Desktop Piano - Electron Renderer Process
 * This file implements a virtual piano with keyboard, mouse, and MIDI support
 */

import "./index.css";
import * as Tone from "tone";

console.log("🎹 Desktop Piano is starting...");

window.addEventListener("DOMContentLoaded", () => {
  // Window controls functionality
  const closeBtn = document.getElementById("close-btn");
  const minimizeBtn = document.getElementById("minimize-btn");
  const maximizeBtn = document.getElementById("maximize-btn");

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      window.close();
    });
  }

  if (minimizeBtn) {
    minimizeBtn.addEventListener("click", () => {
      (window as any).electronAPI?.minimize();
    });
  }

  if (maximizeBtn) {
    maximizeBtn.addEventListener("click", () => {
      (window as any).electronAPI?.toggleMaximize();
    });
  }

  // Create a gain node to controlga overall volume and prevent clipping
  const masterGain = new Tone.Gain(1.1).toDestination(); // Moderate volume with clipping protection

  // Add a compressor to further prevent clipping and smooth dynamics
  const compressor = new Tone.Compressor({
    threshold: -24,
    ratio: 12,
    attack: 0.003,
    release: 0.1,
  });

  // Chain: synth -> compressor -> masterGain -> destination
  const effectChain = compressor.connect(masterGain);

  let synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: {
      type: "sine",
    },
    volume: -4, // Balanced volume at synth level
  }).connect(effectChain);

  // Initialize audio context on first user interaction
  document.body.addEventListener(
    "mousedown",
    async () => {
      await Tone.start();
    },
    { once: true }
  );

  function activateButton(note: string) {
    const entry = Object.entries(notes).find(([, val]) => val === note);
    if (!entry) return; // Note not in UI, which is fine for extended MIDI range
    const [id] = entry;
    const el = document.getElementById(id);
    if (el) {
      el.classList.add("active");
      setTimeout(() => el.classList.remove("active"), 150); // short flash
    }
  }

  // Waveform control - Updated for radio buttons
  const waveformRadios = document.querySelectorAll(
    'input[name="waveform"]'
  ) as NodeListOf<HTMLInputElement>;

  function setWaveform(type: string) {
    console.log("Setting waveform to:", type);
    // Release all currently playing notes
    synth.releaseAll();
    // Dispose and recreate synth with new waveform
    synth.dispose();
    // Create new synth instance and reassign the variable
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: type as any,
      },
      volume: -4, // Maintain balanced volume level
    }).connect(effectChain);
    console.log("New synth created with waveform:", type);
  }

  waveformRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      const target = e.target as HTMLInputElement;
      if (target.checked) {
        setWaveform(target.value);
      }
    });
  });

  // ADSR Controls
  const attackControl = document.getElementById("attack") as HTMLInputElement;
  const decayControl = document.getElementById("decay") as HTMLInputElement;
  const sustainControl = document.getElementById("sustain") as HTMLInputElement;
  const releaseControl = document.getElementById("release") as HTMLInputElement;

  const attackValue = document.getElementById(
    "attack-value"
  ) as HTMLSpanElement;
  const decayValue = document.getElementById("decay-value") as HTMLSpanElement;
  const sustainValue = document.getElementById(
    "sustain-value"
  ) as HTMLSpanElement;
  const releaseValue = document.getElementById(
    "release-value"
  ) as HTMLSpanElement;

  function updateEnvelope() {
    const envelope = {
      attack: parseFloat(attackControl.value),
      decay: parseFloat(decayControl.value),
      sustain: parseFloat(sustainControl.value),
      release: parseFloat(releaseControl.value),
    };

    synth.set({
      envelope: envelope,
    });

    console.log("Envelope updated:", envelope);
  }

  if (attackControl && attackValue) {
    attackControl.addEventListener("input", (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      attackValue.textContent = `${value}s`;
      updateEnvelope();
    });
  }

  if (decayControl && decayValue) {
    decayControl.addEventListener("input", (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      decayValue.textContent = `${value}s`;
      updateEnvelope();
    });
  }

  if (sustainControl && sustainValue) {
    sustainControl.addEventListener("input", (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      sustainValue.textContent = value.toString();
      updateEnvelope();
    });
  }

  if (releaseControl && releaseValue) {
    releaseControl.addEventListener("input", (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      releaseValue.textContent = `${value}s`;
      updateEnvelope();
    });
  }

  // Pitch control
  const pitchControl = document.getElementById("pitch") as HTMLInputElement;
  const pitchValue = document.getElementById("pitch-value") as HTMLSpanElement;

  if (pitchControl && pitchValue) {
    pitchControl.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement;
      const val = parseInt(target.value);
      synth.set({ detune: val });
      pitchValue.textContent = val.toString();
    });
  }

  // Master Volume control
  const masterVolumeControl = document.getElementById(
    "master-volume"
  ) as HTMLInputElement;

  if (masterVolumeControl) {
    masterVolumeControl.addEventListener("input", (e) => {
      const target = e.target as HTMLInputElement;
      const val = parseFloat(target.value);
      masterGain.gain.value = val;
    });
  }

  // Velocity toggle control
  let velocityEnabled = true;
  const velocityToggle = document.getElementById(
    "velocity-toggle"
  ) as HTMLInputElement;
  const velocityLabel = document.querySelector(
    ".velocity-control .toggle-label"
  ) as HTMLSpanElement;

  if (velocityToggle && velocityLabel) {
    velocityToggle.addEventListener("change", (e) => {
      const target = e.target as HTMLInputElement;
      velocityEnabled = target.checked;
      velocityLabel.textContent = velocityEnabled ? "ON" : "OFF";
    });
  }

  // Note mappings
  const notes: Record<string, string> = {
    "play do": "C4",
    "play do#": "C#4",
    "play re": "D4",
    "play re#": "D#4",
    "play mi": "E4",
    "play fa": "F4",
    "play fa#": "F#4",
    "play sol": "G4",
    "play sol#": "G#4",
    "play la": "A4",
    "play la#": "A#4",
    "play ti": "B4",
    "play do2": "C5",
  };

  // Keyboard mappings
  const keys = [
    "a",
    "w",
    "s",
    "e",
    "d",
    "f",
    "t",
    "g",
    "y",
    "h",
    "u",
    "j",
    "k",
  ];
  const keyNoteMap = Object.fromEntries(
    keys.map((key, i) => [key, Object.values(notes)[i]])
  );

  // Mouse controls for piano keys
  for (const [id, note] of Object.entries(notes)) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("mousedown", () => {
        synth.triggerAttackRelease(note, "8n");
        activateButton(note);
        updateNoteDisplay(note);
      });
    }
  }

  // Note display function
  function updateNoteDisplay(note: string) {
    const noteDisplay = document.getElementById("current-note");
    if (noteDisplay) {
      // Format note to show just the note name (e.g., "C4" -> "C4")
      noteDisplay.textContent = note;
    }
  }

  const activeKeys = new Set<string>();

  // Keyboard controls
  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const note = keyNoteMap[key];

    if (note && !activeKeys.has(key)) {
      activeKeys.add(key);
      synth.triggerAttack(note);
      activateButton(note);
      updateNoteDisplay(note);
    }
  });

  document.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    const note = keyNoteMap[key];

    if (note && activeKeys.has(key)) {
      activeKeys.delete(key);
      synth.triggerRelease(note);
    }
  });

  // MIDI LED status functions
  function updateMIDIStatus(connected: boolean, deviceCount = 0) {
    const ledIndicator = document.getElementById("midi-led-indicator");
    const ledStandalone = document.getElementById(
      "midi-led-indicator-standalone"
    );

    if (ledIndicator) {
      if (connected) {
        ledIndicator.classList.add("connected");
      } else {
        ledIndicator.classList.remove("connected");
      }
    }

    if (ledStandalone) {
      if (connected) {
        ledStandalone.classList.add("connected");
      } else {
        ledStandalone.classList.remove("connected");
      }
    }

    console.log(
      `MIDI Status: ${connected ? "Connected" : "Disconnected"} - ${deviceCount} device(s)`
    );
  }

  // MIDI support
  if ((navigator as any).requestMIDIAccess) {
    (navigator as any).requestMIDIAccess().then(onMIDISuccess, onMIDIFailure);
  } else {
    console.warn("Web MIDI API is not supported in this browser.");
    updateMIDIStatus(false);
  }

  function onMIDISuccess(midiAccess: any) {
    let deviceCount = 0;
    for (const input of midiAccess.inputs.values()) {
      input.onmidimessage = handleMIDIMessage;
      deviceCount++;
    }
    updateMIDIStatus(deviceCount > 0, deviceCount);

    // Listen for MIDI device connections/disconnections
    midiAccess.onstatechange = function (event: any) {
      let connectedDevices = 0;
      for (const input of midiAccess.inputs.values()) {
        if (input.state === "connected") {
          connectedDevices++;
        }
      }
      updateMIDIStatus(connectedDevices > 0, connectedDevices);
    };
  }

  function onMIDIFailure() {
    console.warn("Failed to get MIDI access.");
    updateMIDIStatus(false);
  }

  // MIDI stream display function
  function updateMIDIStream(
    status: number,
    noteNumber: number,
    velocity: number
  ) {
    const midiStreamText = document.getElementById("midi-stream-text");
    if (midiStreamText) {
      const statusType =
        (status & 0xf0) === 0x90
          ? "Note On"
          : (status & 0xf0) === 0x80
            ? "Note Off"
            : "Unknown";
      const channel = (status & 0x0f) + 1;
      midiStreamText.textContent = `MIDI: ${statusType} | Note: ${noteNumber} | Vel: ${velocity} | Ch: ${channel}`;
    }
  }

  function handleMIDIMessage(event: any) {
    const [status, noteNumber, velocity] = event.data;
    const NOTE_ON = 0x90;
    const NOTE_OFF = 0x80;

    // Update MIDI stream display
    updateMIDIStream(status, noteNumber, velocity);

    const note = midiNoteToNoteName(noteNumber);
    if (!note) return;

    if ((status & 0xf0) === NOTE_ON && velocity > 0) {
      // Convert MIDI velocity (0-127) to Tone.js velocity (0-1), or use default if velocity disabled
      const toneVelocity = velocityEnabled ? velocity / 127 : 0.8;
      synth.triggerAttack(note, undefined, toneVelocity);
      activateButton(note); // This will only activate if the note has a UI button
      updateNoteDisplay(note); // Always update note display for full range
    } else if (
      (status & 0xf0) === NOTE_OFF ||
      ((status & 0xf0) === NOTE_ON && velocity === 0)
    ) {
      synth.triggerRelease(note);
    }
  }

  function midiNoteToNoteName(midiNoteNumber: number): string | null {
    // Support full piano range (MIDI notes 21-108, A0 to C8)
    if (midiNoteNumber < 21 || midiNoteNumber > 108) {
      return null; // Outside standard piano range
    }

    const noteNames = [
      "C",
      "C#",
      "D",
      "D#",
      "E",
      "F",
      "F#",
      "G",
      "G#",
      "A",
      "A#",
      "B",
    ];
    const octave = Math.floor(midiNoteNumber / 12) - 1;
    const note = noteNames[midiNoteNumber % 12] + octave;

    return note;
  }
});
