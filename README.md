# Fluent Call

**Your words. Your voice. Your pace.**

Fluent Call is an accessibility-focused speech fluency assistant prototype. It provides a browser workspace for capturing speech, applying conservative text-cleanup rules, reviewing the result, and listening to it with a device-provided voice.

## Try the app

After GitHub Pages deployment, open:

**https://aayussh12.github.io/FluentCall/**

No account or API key is required. Use HTTPS and grant microphone permission when prompted. Chrome or Edge desktop is recommended for speech recognition support.

## Features

- Browser-based microphone transcription where the Web Speech API is supported.
- Editable speech input and transcript.
- User-selectable cleanup levels for repeated words and common fillers.
- Review-first output: the app does not silently replace what the user said.
- Text-to-speech playback using voices available on the device.
- Responsive interface; no app-specific backend required for this prototype.

## Run locally

From the repository root, run:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy with GitHub Pages

The workflow at `.github/workflows/pages.yml` deploys the repository root whenever code is pushed to `main`.

1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions**.
3. Push to `main` or run the workflow manually from **Actions**.
4. Once deployment succeeds, visit the Pages URL above.

## Important limitations

- This is an early browser prototype, not a real-time phone-call processor.
- Text cleanup uses simple deterministic rules, not a trained AI model. It may remove meaningful repetitions; review every suggestion.
- Speech recognition support and accuracy vary by browser, language, accent, device, and network.
- Speech playback uses a system/browser voice. This version does not clone or preserve a speaker's personal voice.
- No WebRTC, VoIP, phone integration, or server-side streaming pipeline is included yet.
- This is not a clinical tool and should not be used for emergencies or high-stakes communication.

## Privacy

Fluent Call does not include its own analytics or application server in this prototype. Microphone capture starts only after the user selects **Start listening**. Browser speech recognition may send audio to a browser vendor's service under that vendor's privacy policy.

## Roadmap

- [ ] More robust, user-controlled disfluency detection.
- [ ] Multilingual support and personal settings.
- [ ] Streaming speech pipeline with latency measurement.
- [ ] Consent-based voice personalization research.
- [ ] WebRTC call integration after privacy, safety, and reliability testing.

## License

MIT. See [LICENSE](LICENSE).
