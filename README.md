# Desktop Synth - Web Version

A virtual piano synthesizer that runs in your web browser with full functionality including MIDI support, ADSR controls, and multiple waveforms.

## Features

- 🎹 **Virtual Piano**: Click or use keyboard to play notes (A-K keys map to piano keys)
- 🎵 **Multiple Waveforms**: Sine, Square, Sawtooth, and Triangle waves
- 🎛️ **ADSR Envelope**: Full Attack, Decay, Sustain, Release control
- 🎚️ **Audio Controls**: Master volume, pitch control, velocity sensitivity
- 🎼 **MIDI Support**: Connect external MIDI devices for professional control
- 🎧 **Audio Processing**: Built-in compressor and gain control to prevent clipping

## Quick Start

### Option 1: Using Node.js (Recommended)

```bash
npm run web
```

### Option 2: Using Python

```bash
npm run web-python
```

Then open your browser and navigate to `http://localhost:8080`

## Controls

### Keyboard Mapping

- **A** → C4 (Do)
- **W** → C#4 (Do#)
- **S** → D4 (Re)
- **E** → D#4 (Re#)
- **D** → E4 (Mi)
- **F** → F4 (Fa)
- **T** → F#4 (Fa#)
- **G** → G4 (Sol)
- **Y** → G#4 (Sol#)
- **H** → A4 (La)
- **U** → A#4 (La#)
- **J** → B4 (Ti)
- **K** → C5 (Do)

### ADSR Envelope

- **Attack**: How quickly the sound reaches peak volume
- **Decay**: How quickly the sound falls from peak to sustain level
- **Sustain**: The volume level while holding a note
- **Release**: How quickly the sound fades when releasing a note

### Audio Controls

- **Master Volume**: Overall output volume
- **Pitch**: Fine-tune the pitch (+/- cents)
- **Velocity**: Toggle velocity sensitivity for MIDI input

## MIDI Support

The app supports Web MIDI API for external MIDI controllers:

1. Connect your MIDI device before opening the app
2. Grant MIDI access when prompted by your browser
3. The MIDI LED indicator will show green when connected
4. Full piano range supported (A0 to C8)

## Browser Compatibility

- **Chrome**: Full support including MIDI
- **Firefox**: Audio works, limited MIDI support
- **Safari**: Audio works, limited MIDI support
- **Edge**: Full support including MIDI

## Troubleshooting

### No Sound

1. Make sure your browser allows audio autoplay
2. Click anywhere on the page first to activate audio context
3. Check your system volume and browser tab volume

### MIDI Not Working

1. Ensure your browser supports Web MIDI API (Chrome/Edge recommended)
2. Connect MIDI device before opening the app
3. Refresh the page after connecting/reconnecting MIDI devices

### Audio Distortion

- Reduce the master volume if you hear clipping
- The built-in compressor should prevent most audio issues

## Technical Details

- **Audio Engine**: Tone.js
- **Supported Formats**: Polyphonic synthesis
- **Audio Processing**: Compressor → Master Gain → Output
- **MIDI Range**: Full 88-key piano support
- **Latency**: Optimized for real-time performance

## Development

The app is structured for easy development:

- `index.html`: Main HTML structure
- `app.js`: Complete synthesizer logic
- `styles.css`: UI styling
- `server.js`: Development server

## License

MIT License - Feel free to modify and distribute!
