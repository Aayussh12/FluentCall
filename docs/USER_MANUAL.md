# FluentCall user manual

**[Open the voice studio](https://fluentcall.netlify.app/)**  ·  [Download the printable PDF](https://github.com/Aayussh12/FluentCall/raw/refs/heads/main/docs/FluentCall-User-Manual.pdf)  ·  [Project overview](../README.md)

Use the sample to try playback without a mic, or skip straight to the section you need.

1. [Try your first sentence](#try-your-first-sentence)
2. [Speak and listen](#speak-and-listen)
3. [Use FluentCall in a meeting](#use-fluentcall-in-a-meeting)
4. [Privacy and troubleshooting](#privacy-and-troubleshooting)

## Try your first sentence

FluentCall removes common fillers and repetitions from English text, then lets you hear the result in a synthetic voice. Open it in Chrome. You can type without a microphone, account or API key.

**[https://fluentcall.netlify.app/](https://fluentcall.netlify.app/)**

### Try the built-in sample

1. Select **Try a sample**. The studio fills both panels. If speech playback is available, it reads the original first and the smoothed version second.

2. Compare the two versions. Use **Stop playback** to interrupt the audio. Select **Exit sample** to return to your previous text.

### Type your own message

Select **Original** and type or paste a short English sentence. As you edit, the result changes in **Smoothed**. Try this example.

| Original | Smoothed |
| --- | --- |
| Um, can we can we meet at three? | Can we meet at three? |

Each panel shows a word count. Select **Listen** to hear that version. Use the copy icon at the top right of a panel, then paste into a message or document. Check the wording before sending.

> **Keep a copy**  
> Copy what you need before selecting **Clear** or leaving the page. Clearing erases both panels. If you are in the sample, exit it first.

## Speak and listen

For live speech, open the link directly in desktop Chrome. Choose how you want to listen before turning on the mic.

### Start a session

1. Choose the English variant closest to the way you speak, such as **English (India)**. This sets the recognition language. It does not translate text.

2. Select **Start speaking** and allow microphone access. Wait for **Listening**, then say a short phrase. The first words you see can change as recognition finishes.

3. Select **Stop session** when finished. Wait for **Finishing** to disappear, then edit **Original** if needed. New sessions append to existing text. Use **Clear** to start fresh.

### Choose a listening mode

- **Auto-play on**  
  Pause at the end of a phrase. During **Playing**, the mic pauses so it will not pick up its own voice. Wait for **Listening** before speaking again.

- **Auto-play off**  
  Speak continuously and review the text first. Stop the session and select **Listen** to play either version when you are ready.

- **Voice and speed**  
  Choose **Default voice** or a listed voice. Try **0.9× speed** for slower speech. Start playback again after changing the voice or speed.

### Keep the words you meant

Open **Settings** using the gear. **Remove fillers** skips sounds such as “um” and “uh”. **Smooth repetitions** combines repeated starts, words and short phrases. Turn either off to keep those parts of your message. Select **Done**.

> **Review before sharing**  
> Opening Settings, Call setup or Privacy details stops an active session. Check names, numbers and deliberate emphasis before playing or copying text.

## Use FluentCall in a meeting

The studio normally plays through your speakers. To let other people hear the generated voice in Meet, Zoom or Teams, send that sound to a virtual audio cable.

**Audio path**  
Your microphone → FluentCall → Virtual cable → Meeting mic

### Select the devices

1. Use headphones for the meeting. Keep your physical microphone selected as Chrome’s input. Open **Call setup** in FluentCall for links to the audio drivers.

2. Install the driver for your system. In your computer’s sound settings, set the audio output for Chrome or the speech service to the cable. Device names may vary.

| System | Driver | Route playback to | Meeting microphone |
| --- | --- | --- | --- |
| Windows | [VB-CABLE](https://vb-audio.com/Cable/) | CABLE Input | CABLE Output |
| macOS | [BlackHole](https://existential.audio/blackhole/) | BlackHole | BlackHole |

3. In the meeting app, choose the cable as the microphone and your headphones as the speaker. If the browser shares audio across tabs, run the meeting in a separate desktop app.

### Test before joining

In a private test meeting, type “Can you hear this test?” and select **Listen** under **Smoothed**. Watch the meeting microphone meter. It should move during playback. If you cannot hear yourself, check the meter or use the meeting app’s test recording.

For phrases played automatically, turn **Auto-play** on and wait for **Listening** between phrases. For control over what others hear, leave it off and review each message before playback.

> **Prevent feedback and unintended sharing**  
> Other sounds routed to the same cable can reach the call. Mute notifications. When finished, stop the session and restore your usual audio output and meeting mic.

## Privacy and troubleshooting

FluentCall smooths text in the current tab. The app does not save a recording or transcript history. Your browser and voice provider may process audio or text online.

### Choose how speech is processed

When available, open **Settings** and select **Use on-device recognition** or **Download and use speech pack**. Wait for confirmation, choose **Done**, then start speaking. Local recognition applies to this tab. If a pack fails, it stops instead of switching to online recognition.

To return to the normal service, select **Use browser default**. A playback voice can still use an online service. To avoid both speech services, type with the mic off and skip playback.

### If something goes wrong

- **Mic blocked**  
  In Chrome’s site controls, allow the microphone for this address. Check system mic permissions and the selected input. Reload after copying any text you want to keep.

- **No speech or connection**  
  Open in desktop Chrome, check your connection and try another English variant. After several silent attempts, press **Start speaking** again. You can always type in **Original**.

- **No sound**  
  Check volume, muted tabs and output routing. Select **Default voice** and try **Listen**. If no voice works, copy the text instead.

- **Unexpected edits**  
  Stop the session, correct **Original** and turn off one or both cleanup switches. Speech recognition and text rules can misinterpret words.

- **Full transcript**  
  At 20,000 characters, copy the text, select **Clear** and start a new session. Copying only the smoothed version will omit the original wording.

> **Get help**  
> Use **GitHub Issues** to report your browser, operating system, steps and a made-up example. Leave out personal audio, names and private conversations.

### Support and further reading

- [Chrome microphone help](https://support.google.com/chrome/answer/2693767?hl=en)
- [VB-CABLE](https://vb-audio.com/Cable/)
- [BlackHole](https://existential.audio/blackhole/)
- [GitHub Issues](https://github.com/Aayussh12/FluentCall/issues)
