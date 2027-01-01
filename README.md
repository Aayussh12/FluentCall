<p align="center">
  <img src="icon-192.png" alt="" width="76" height="76">
</p>

<h1 align="center">FluentCall</h1>

<p align="center">Speak or type in English. Compare your original words with a smoother version and hear either one read aloud.</p>

<p align="center">
  <strong><a href="https://aayussh12.github.io/FluentCall/">Open FluentCall</a></strong>
  &nbsp; · &nbsp;
  <a href="docs/USER_MANUAL.md">Read the user manual</a>
  &nbsp; · &nbsp;
  <a href="https://aayussh12.github.io/FluentCall/docs/FluentCall-User-Manual.pdf">Printable PDF</a>
</p>

## Start in under a minute

Open **[aayussh12.github.io/FluentCall/](https://aayussh12.github.io/FluentCall/)** in Chrome. No account, installation, or API key is needed. You can also use the [backup site](https://fluentcall.netlify.app/).

1. Select **Try a sample** to compare two versions without using your microphone. Select **Exit sample** when you finish.
2. Type in **Original**, or choose your English variant and select **Start speaking**. Allow microphone access only if you want to dictate.
3. Compare **Original** and **Smoothed**. Stop the session to edit the original. Select **Listen** to hear either panel or use its copy button to keep the text.

| Original | Smoothed |
| --- | --- |
| Um, can we can we meet at three? | Can we meet at three? |
| I-I-I need to, to, um, uh, go to the, the pharmacy before it closes. | I need to go to the pharmacy before it closes. |

**For continuous captions**, switch off **Auto-play** before starting. With it on, the app pauses the mic while reading each finished phrase, then resumes listening. Wait for **Listening** before continuing.

## What you can control

- Choose a spoken English variant, an available output voice, and a playback speed.
- In **Settings**, switch **Remove fillers** and **Smooth repetitions** on or off independently.
- On supported browsers, use **On-device recognition** in Settings. A speech pack may need to be downloaded first.
- For meetings, see the [virtual audio setup guide](docs/USER_MANUAL.md#use-fluentcall-in-a-meeting). The website plays sound through your audio output. Connecting that sound to a meeting microphone requires separate routing.

## Privacy and limitations

FluentCall keeps the transcript in the current tab. It has no application server, account system, transcript database, or recording history. Your browser may send audio to a recognition service, and some playback voices process text online. See [speech and privacy](docs/USER_MANUAL.md#privacy-and-troubleshooting) before using sensitive material.

The browser transcribes speech. Local text rules handle common fillers, repeated starts, and repeated phrases of up to four words. Those rules can change emphasis or meaning. Check names, numbers, and intentional repetition before sharing. Playback uses a synthetic voice. The app does not clone your voice or connect directly to phone calls.

If recognition is unavailable, enter text in **Original**. If a voice is unavailable, you can still read and copy the result. [Troubleshooting and support](docs/USER_MANUAL.md#privacy-and-troubleshooting) covers permissions, network issues, voice selection, and feedback.

## Run locally

The repository root contains the complete static app. No build or API credentials are required. With Python 3 installed, run these commands in a terminal.

```sh
git clone https://github.com/Aayussh12/FluentCall.git
cd FluentCall
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/) in Chrome. On Windows, use `py` if that is your Python launcher. Use HTTPS for a public deployment.

## Test and publish

From the repository root, use Node.js 24 or later to run the built-in test runner.

```sh
node --test tests/smooth.test.cjs tests/sessions.test.cjs
```

The tests cover cleanup examples, user preferences, and simulated speech sessions. A real-device check still matters. Try the sample, type a repeated phrase, dictate with Auto-play on and off, then stop, review, and clear.

The [public Netlify app](https://fluentcall.netlify.app/) is a separate deployment. For a manual static release, upload the web files listed below at the root of the publish folder. A commit to this repository does not update that separate deployment.

The included [GitHub Pages workflow](.github/workflows/pages.yml) runs on pushes to `main` or by manual dispatch. To publish on a fork, choose **Settings → Pages → Build and deployment → Source → GitHub Actions** and run the workflow. Check the deployment result in Actions before sharing its URL.

| Files | Purpose |
| --- | --- |
| `index.html`, `studio.css` | Voice studio interface and responsive layout |
| `studio.js`, `smooth.js`, `wave.js` | Speech sessions, cleanup rules, and waveform |
| `manifest.webmanifest`, `icon-192.png`, `icon-512.png` | Browser metadata and app icons |
| `dm-sans.woff2`, `OFL.txt` | Bundled DM Sans typeface and license |
| `tests/`, `tools/`, `docs/` | Tests, icon generator, and user guides. Optional for manual hosting. |

## Feedback and license

[Report a problem](https://github.com/Aayussh12/FluentCall/issues) with the browser, operating system, and a made-up sentence that demonstrates it. Leave out private recordings and transcripts.

Project code is covered by the [MIT license](LICENSE). DM Sans is distributed under the [SIL Open Font License](OFL.txt).
