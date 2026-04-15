/**
 * Desktop Piano - Web Version
 * This file implements a virtual piano with keyboard, mouse, and MIDI support
 */

console.log("🎹 Desktop Piano is starting...");

window.addEventListener("DOMContentLoaded", () => {
  // Create a gain node to control overall volume and prevent clipping
  const masterGain = new Tone.Gain(0.3).toDestination(); // Start with moderate volume

  // Add a compressor to further prevent clipping and smooth dynamics
  const compressor = new Tone.Compressor({
    threshold: -24,
    ratio: 12,
    attack: 0.003,
    release: 0.1,
  });

  // Add vibrato effect
  const vibrato = new Tone.Vibrato({
    frequency: 2, // Slower vibrato for more musical expression
    depth: 0.4, // Much more noticeable vibrato (was 0.1)
    wet: 0,
  });

  // Chain: synth -> vibrato -> compressor -> masterGain -> destination
  const effectChain = vibrato.connect(compressor.connect(masterGain));

  let synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: {
      type: "sine",
    },
    envelope: {
      attack: 0.1,
      decay: 0.2,
      sustain: 0.5,
      release: 0.5,
    },
    volume: -4, // Balanced volume at synth level
  }).connect(effectChain);

  // Initialize audio context on first user interaction
  document.body.addEventListener(
    "mousedown",
    async () => {
      try {
        await Tone.start();
        console.log("🎵 Audio context started successfully");
      } catch (error) {
        console.error("❌ Failed to start audio context:", error);
      }
    },
    { once: true }
  );

  // Also try to start on keydown for keyboard users
  document.addEventListener(
    "keydown",
    async () => {
      try {
        if (Tone.context.state !== "running") {
          await Tone.start();
          console.log("🎵 Audio context started via keyboard");
        }
      } catch (error) {
        console.error("❌ Failed to start audio context via keyboard:", error);
      }
    },
    { once: true }
  );

  function activateButton(note) {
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
  const waveformRadios = document.querySelectorAll('input[name="waveform"]');

  function setWaveform(type) {
    console.log("Setting waveform to:", type);

    // Get current settings before disposing
    const currentSettings = synth.get();
    const currentEnvelope = currentSettings.envelope;
    const currentDetune = currentSettings.detune;

    // Release all currently playing notes
    synth.releaseAll();
    // Dispose and recreate synth with new waveform
    synth.dispose();

    // Create new synth instance and reassign the variable
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: type,
      },
      envelope: {
        attack: currentEnvelope.attack,
        decay: currentEnvelope.decay,
        sustain: currentEnvelope.sustain,
        release: currentEnvelope.release,
      },
      detune: currentDetune,
      volume: -4, // Maintain balanced volume level
    }).connect(effectChain);

    console.log("New synth created with waveform:", type);
    console.log("Preserved envelope:", currentEnvelope);
  }

  waveformRadios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      if (e.target.checked) {
        setWaveform(e.target.value);
      }
    });
  });

  // Initialize waveform from checked radio button
  const checkedWaveform = document.querySelector(
    'input[name="waveform"]:checked'
  );
  if (checkedWaveform) {
    console.log("Initializing with waveform:", checkedWaveform.value);
    // Set the initial synth to use the selected waveform
    setTimeout(() => {
      setWaveform(checkedWaveform.value);
    }, 50);
  }

  // Global initialization function to sync all controls
  function initializeAllControls() {
    console.log("🎛️ Initializing all controls...");

    // Initialize envelope values and update synth
    initializeEnvelopeValues();

    // Initialize pitch control
    if (pitchControl && pitchValue) {
      pitchValue.textContent = pitchControl.value;
      try {
        synth.set({ detune: parseInt(pitchControl.value) });
      } catch (error) {
        console.error("Error setting initial pitch:", error);
      }
    }

    // Initialize master volume
    if (masterVolumeControl) {
      try {
        masterGain.gain.value = parseFloat(masterVolumeControl.value);
        console.log("Master volume initialized to:", masterGain.gain.value);
      } catch (error) {
        console.error("Error setting initial master volume:", error);
      }
    }

    // Initialize velocity toggle
    if (velocityToggle && velocityLabel) {
      velocityEnabled = velocityToggle.checked;
      velocityLabel.textContent = velocityEnabled ? "ON" : "OFF";
      console.log("Velocity sensitivity initialized:", velocityEnabled);
    }

    console.log("✅ All controls initialized successfully");
  }

  // Call initialization after a brief delay to ensure DOM is ready
  setTimeout(() => {
    initializeAllControls();
  }, 200);

  // ADSR Controls
  const attackControl = document.getElementById("attack");
  const decayControl = document.getElementById("decay");
  const sustainControl = document.getElementById("sustain");
  const releaseControl = document.getElementById("release");

  const attackValue = document.getElementById("attack-value");
  const decayValue = document.getElementById("decay-value");
  const sustainValue = document.getElementById("sustain-value");
  const releaseValue = document.getElementById("release-value");

  function updateEnvelope() {
    if (!attackControl || !decayControl || !sustainControl || !releaseControl) {
      console.warn("Some envelope controls not found");
      return;
    }

    const envelope = {
      attack: parseFloat(attackControl.value) || 0.01,
      decay: parseFloat(decayControl.value) || 0.2,
      sustain: parseFloat(sustainControl.value) || 0.5,
      release: parseFloat(releaseControl.value) || 0.5,
    };

    try {
      // For PolySynth, we need to update each voice's envelope
      synth.set({
        envelope: {
          attack: envelope.attack,
          decay: envelope.decay,
          sustain: envelope.sustain,
          release: envelope.release,
        },
      });
      console.log("Envelope updated:", envelope);
    } catch (error) {
      console.error("Error updating envelope:", error);
    }
  }

  // Initialize envelope values on load
  function initializeEnvelopeValues() {
    if (attackControl && attackValue) {
      attackValue.textContent = `${attackControl.value}s`;
    }
    if (decayControl && decayValue) {
      decayValue.textContent = `${decayControl.value}s`;
    }
    if (sustainControl && sustainValue) {
      sustainValue.textContent = sustainControl.value;
    }
    if (releaseControl && releaseValue) {
      releaseValue.textContent = `${releaseControl.value}s`;
    }
    updateEnvelope();
  }

  if (attackControl && attackValue) {
    attackControl.addEventListener("input", (e) => {
      const value = parseFloat(e.target.value);
      attackValue.textContent = `${value}s`;
      updateEnvelope();
    });
    // Set initial value
    attackValue.textContent = `${attackControl.value}s`;
  }

  if (decayControl && decayValue) {
    decayControl.addEventListener("input", (e) => {
      const value = parseFloat(e.target.value);
      decayValue.textContent = `${value}s`;
      updateEnvelope();
    });
    // Set initial value
    decayValue.textContent = `${decayControl.value}s`;
  }

  if (sustainControl && sustainValue) {
    sustainControl.addEventListener("input", (e) => {
      const value = parseFloat(e.target.value);
      sustainValue.textContent = value.toString();
      updateEnvelope();
    });
    // Set initial value
    sustainValue.textContent = sustainControl.value;
  }

  if (releaseControl && releaseValue) {
    releaseControl.addEventListener("input", (e) => {
      const value = parseFloat(e.target.value);
      releaseValue.textContent = `${value}s`;
      updateEnvelope();
    });
    // Set initial value
    releaseValue.textContent = `${releaseControl.value}s`;
  }

  // Initialize envelope after all controls are set up
  setTimeout(() => {
    initializeEnvelopeValues();
  }, 100);

  // Pitch control
  const pitchControl = document.getElementById("pitch");
  const pitchValue = document.getElementById("pitch-value");

  if (pitchControl && pitchValue) {
    pitchControl.addEventListener("input", (e) => {
      const val = parseInt(e.target.value);
      try {
        synth.set({ detune: val });
        pitchValue.textContent = val.toString();
        console.log("Pitch updated to:", val);
      } catch (error) {
        console.error("Error updating pitch:", error);
      }
    });
    // Set initial value
    pitchValue.textContent = pitchControl.value;
  }

  // Master Volume control
  const masterVolumeControl = document.getElementById("master-volume");

  if (masterVolumeControl) {
    masterVolumeControl.addEventListener("input", (e) => {
      const val = parseFloat(e.target.value);
      try {
        masterGain.gain.value = val;
        console.log("Master volume updated to:", val);
      } catch (error) {
        console.error("Error updating master volume:", error);
      }
    });
    // Set initial volume
    try {
      masterGain.gain.value = parseFloat(masterVolumeControl.value);
    } catch (error) {
      console.error("Error setting initial master volume:", error);
    }
  }

  // Velocity toggle control
  let velocityEnabled = true;
  const velocityToggle = document.getElementById("velocity-toggle");
  const velocityLabel = document.querySelector(
    ".velocity-control .toggle-label"
  );

  if (velocityToggle && velocityLabel) {
    velocityToggle.addEventListener("change", (e) => {
      velocityEnabled = e.target.checked;
      velocityLabel.textContent = velocityEnabled ? "ON" : "OFF";
      console.log(
        "Velocity sensitivity:",
        velocityEnabled ? "enabled" : "disabled"
      );
    });
    // Set initial state
    velocityEnabled = velocityToggle.checked;
    velocityLabel.textContent = velocityEnabled ? "ON" : "OFF";
  }

  // Vibrato toggle control
  let vibratoEnabled = false;
  const vibratoToggle = document.getElementById("vibrato-toggle");
  const vibratoLabel = document.querySelector(".vibrato-control .toggle-label");

  if (vibratoToggle && vibratoLabel) {
    vibratoToggle.addEventListener("change", (e) => {
      vibratoEnabled = e.target.checked;
      vibratoLabel.textContent = vibratoEnabled ? "ON" : "OFF";

      // Enable/disable vibrato effect
      if (vibratoEnabled) {
        vibrato.wet.value = 1; // Full wet signal (100% vibrato)
      } else {
        vibrato.wet.value = 0; // Dry signal (no vibrato)
      }

      console.log("Vibrato:", vibratoEnabled ? "enabled" : "disabled");
    });
    // Set initial state
    vibratoEnabled = vibratoToggle.checked;
    vibratoLabel.textContent = vibratoEnabled ? "ON" : "OFF";
  }

  // Note mappings
  const notes = {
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

  // Note display function
  function updateNoteDisplay(note) {
    const noteDisplay = document.getElementById("current-note");
    if (noteDisplay) {
      // Format note to show just the note name (e.g., "C4" -> "C4")
      noteDisplay.textContent = note;
    }
  }

  // Mouse controls for piano keys
  for (const [id, note] of Object.entries(notes)) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("mousedown", () => {
        // For mouse clicks, use a default velocity or fixed value
        const velocity = velocityEnabled ? 0.8 : 1.0;
        synth.triggerAttack(note, undefined, velocity);
        activateButton(note);
        updateNoteDisplay(note);
      });
      el.addEventListener("mouseup", () => {
        synth.triggerRelease(note);
      });
      el.addEventListener("mouseleave", () => {
        synth.triggerRelease(note);
      });
    }
  }

  const activeKeys = new Set();

  // Keyboard controls
  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const note = keyNoteMap[key];

    if (note && !activeKeys.has(key)) {
      activeKeys.add(key);
      // For keyboard, use a default velocity
      const velocity = velocityEnabled ? 0.7 : 1.0;
      synth.triggerAttack(note, undefined, velocity);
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
  function updateMIDIStatus(connected, deviceCount = 0) {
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
  if (navigator.requestMIDIAccess) {
    navigator.requestMIDIAccess().then(onMIDISuccess, onMIDIFailure);
  } else {
    console.warn("Web MIDI API is not supported in this browser.");
    updateMIDIStatus(false);
  }

  function onMIDISuccess(midiAccess) {
    let deviceCount = 0;
    for (const input of midiAccess.inputs.values()) {
      input.onmidimessage = handleMIDIMessage;
      deviceCount++;
    }
    updateMIDIStatus(deviceCount > 0, deviceCount);

    // Listen for MIDI device connections/disconnections
    midiAccess.onstatechange = function (event) {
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
  function updateMIDIStream(status, noteNumber, velocity) {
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

  function handleMIDIMessage(event) {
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

  function midiNoteToNoteName(midiNoteNumber) {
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
