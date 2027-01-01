(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const raw = $('original'), clean = $('smoothed'), mic = $('power'), sample = $('sample');
  const speaker = window.speechSynthesis;
  const Recognizer = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canSpeak = Boolean(speaker && window.SpeechSynthesisUtterance);
  const demo = "I-I-I need to, to, um, uh, go to the, the pharmacy before it closes.";
  let voices = [], demoBackup = null, playback = null, recognition = null;
  let active = false, started = 0, timer, toastTimeout, resumeTimeout, silentRuns = 0;
  const language = $('language');
  if (Array.from(language.options).some(o => o.value === navigator.language)) language.value = navigator.language;
  const localSupport = Boolean(Recognizer?.available && 'processLocally' in Recognizer.prototype);
  let useLocal = false, packState, checking = 0;
  const packOptions = () => ({langs:[language.value],processLocally:true});
  async function showPack() {
    if (!localSupport) return;
    const current = ++checking;
    const box = $('localOptions'), info = $('localInfo'), button = $('useLocal');
    box.hidden = false;
    button.hidden = true;
    info.textContent = 'Checking language pack…';
    let available;
    try { available = await Recognizer.available(packOptions()); }
    catch { available = 'unavailable'; }
    if (current !== checking) return;
    packState = available;
    const name = language.selectedOptions[0].textContent;
    button.disabled = false;
    if (useLocal) {
      info.textContent = 'Local transcription is on for this tab. If a language pack is unavailable, recognition stops. Playback may still use an online voice.';
      button.textContent = 'Use browser default';
    } else if (available === 'available') {
      info.textContent = 'Transcribe '+name+' on this device. Playback may still use an online voice.';
      button.textContent = 'Use on-device recognition';
    } else if ((available === 'downloadable' || available === 'downloading') && Recognizer.install) {
      info.textContent = 'Chrome can download the '+name+' speech pack for local transcription. Playback may still use an online voice.';
      button.textContent = available === 'downloading' ? 'Check download' : 'Download and use speech pack';
    } else {
      info.textContent = 'Local transcription is unavailable for '+name+' in this browser. Try English (US) in desktop Chrome or type in Original.';
      return;
    }
    button.hidden = false;
  }
  $('useLocal').onclick = async () => {
    if (useLocal) {useLocal=false;}
    else if (packState === 'available') {useLocal=true;}
    else if (packState === 'downloading') {showPack();return;}
    else {
      const current=++checking, lang=language.value;
      $('useLocal').disabled=true;
      $('localInfo').textContent='Downloading the speech pack…';
      let installed=false;
      try {installed=await Recognizer.install(packOptions());} catch {}
      if (current!==checking || lang!==language.value || !$('settings').open) return;
      if (!installed) {
        $('useLocal').disabled=false;
        $('localInfo').textContent='The download didn’t finish. Check your connection and try again.';
        return;
      }
      useLocal=true;
    }
    notice();
    update();
    showPack();
  };
  $('localHelp').onclick=()=>{showPack();$('settings').showModal();};

  function notify(message) {
    clearTimeout(toastTimeout);
    $('toast').textContent = message;
    $('toast').hidden = false;
    toastTimeout = setTimeout(() => { $('toast').hidden = true; },3200);
  }
  function notice(message = '', showLocal = false) {
    $('noticeText').textContent = message;
    $('localHelp').hidden = !(localSupport && showLocal);
    $('notice').hidden = !message;
  }
  const cleanup = s => smoothSpeech(s, {fillers: $('fillers').checked, repeats: $('repeats').checked});
  const words = s => {
    const n = s.trim() ? s.trim().split(/\s+/).length : 0;
    return n + (n === 1 ? ' word' : ' words');
  };
  function render(scroll = false) {
    clean.textContent = cleanup(raw.value);
    $('rawCount').textContent = words(raw.value);
    $('cleanCount').textContent = words(clean.textContent);
    $('copyRaw').disabled = !raw.value.trim();
    $('copyClean').disabled = !clean.textContent;
    if (scroll) {
      raw.scrollTop = raw.scrollHeight;
      clean.scrollTop = clean.scrollHeight;
    }
    update();
  }
  function setButton(el, label, icon) {
    el.querySelector('use').setAttribute('href','#'+icon);
    el.querySelector('span').textContent = label;
  }
  function update() {
    const speaking = Boolean(playback);
    const listening = active && recognition?.started;
    const finishing = !active && Boolean(recognition);
    const waiting = active && !listening && !speaking;
    const inSample = demoBackup !== null;
    let state = 'idle', status = 'Ready';
    if (speaking) { state = 'busy'; status = 'Playing'; }
    else if (finishing) { state = 'busy'; status = 'Finishing'; }
    else if (listening) { state = 'live'; status = 'Listening'; }
    else if (waiting) { state = 'busy'; status = 'Starting'; }
    else if (!$('notice').hidden) { state = 'issue'; status = 'Mic off'; }
    else if (inSample) status = 'Sample';
    document.body.dataset.state = state;
    window.updateWave?.();
    if ($('status').textContent !== status) $('status').textContent = status;
    const label = active ? 'Stop session' : speaking ? 'Stop playback' : finishing ? 'Cancel' : 'Start speaking';
    $('powerText').textContent = label;
    mic.querySelector('use').setAttribute('href', active || speaking || finishing ? '#stop' : '#mic');
    mic.setAttribute('aria-pressed',String(active));
    language.disabled = active || finishing;
    raw.readOnly = active || finishing;
    $('clear').disabled = active || finishing || (!raw.value && !started && !inSample);
    sample.disabled = active || finishing;
    setButton(sample, inSample ? 'Exit sample' : 'Try a sample', inSample ? 'close' : 'play');
    for (const [id, text, title] of [['playRaw', raw.value.trim(), 'original'],['playClean',clean.textContent,'smoothed text']]) {
      const playing = playback?.current === id;
      const el = $(id);
      setButton(el, playing ? 'Stop' : 'Listen',playing ? 'stop' : 'play');
      el.setAttribute('aria-label',playing ? 'Stop playback' : 'Listen to '+title);
      el.disabled = !canSpeak || !text || finishing || (active && !playing);
    }
  }
  function loadVoices() {
    if (!canSpeak) return;
    const choice = $('voice'), prior = choice.value;
    voices = speaker.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang));
    voices.sort((a,b)=>Number(b.lang === language.value)-Number(a.lang === language.value) || a.name.localeCompare(b.name));
    choice.replaceChildren(new Option('Default voice',''));
    for (const v of voices) choice.add(new Option(v.name.replace(/^Microsoft /,'').replace(/ - English.*$/,'')+' · '+v.lang, v.voiceURI));
    if (voices.some(v=>v.voiceURI===prior)) choice.value=prior;
  }
  function clock() {
    const s = started ? Math.floor((Date.now()-started)/1000) : 0;
    $('timer').textContent = [Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function cancelAudio() {
    if (!playback) return;
    clearTimeout(playback.guard);
    playback = null;
    speaker.cancel();
  }
  function scheduleMic(delay = 260) {
    clearTimeout(resumeTimeout);
    if (active) resumeTimeout = setTimeout(beginRecognition,delay);
  }
  function splitSpeech(text) {
    const parts = [];
    let remaining = text.trim();
    while (remaining.length > 155) {
      const cut = remaining.lastIndexOf(' ',155);
      const length = cut > 40 ? cut : 155;
      parts.push(remaining.slice(0,length));
      remaining=remaining.slice(length).trim();
    }
    if (remaining) parts.push(remaining);
    return parts;
  }
  function play(lines) {
    cancelAudio();
    const queue = lines.flatMap(([id,text])=>splitSpeech(text).map(chunk=>[id,chunk]));
    if (!canSpeak || !queue.length) { update(); scheduleMic(); return; }
    const run = playback = {};
    function complete(error) {
      if (playback !== run) return;
      clearTimeout(run.guard);
      playback = null;
      if (error) {
        speaker.cancel();
        notice('Playback couldn’t start. Try a different voice or use the text below.');
        if (active) $('auto').checked=false;
      }
      update();
      scheduleMic();
    }
    function next() {
      if (playback !== run) return;
      clearTimeout(run.guard);
      if (!queue.length) { complete(); return; }
      const [id, text] = queue.shift();
      run.current=id;
      update();
      const u = run.utterance = new SpeechSynthesisUtterance(text);
      const voice = voices.find(v=>v.voiceURI===$('voice').value);
      if (voice) u.voice=voice;
      u.lang=voice?.lang || language.value;
      u.rate=Number($('speed').value);
      u.onend=()=>{ if (u===run.utterance) next(); };
      u.onerror=()=>{ if (u===run.utterance) complete(true); };
      run.guard=setTimeout(()=>complete(true), Math.max(12000,text.length*200/u.rate+5000));
      try {speaker.speak(u);} catch {complete(true);}
    }
    next();
  }

  const errors = {
    'not-allowed':'Microphone access is off. Allow the microphone in Chrome’s site controls, then try again. You can also type below.',
    'service-not-allowed':'Speech recognition is unavailable here. Open the page directly in Google Chrome or type below.',
    'audio-capture':'No working microphone was found. Check your input device or type below.',
    'network':'Speech recognition couldn’t connect. Open the link directly in Google Chrome, check your connection or type below.',
    'language-not-supported':'Try a different English variant or enter text below.',
    'no-speech':'No speech detected. Check the mic and start again when ready.',
    'aborted':'Listening was interrupted. Start again when ready.'
  };
  function stopSession(flush = false) {
    active = false;
    clearInterval(timer);
    clearTimeout(resumeTimeout);
    cancelAudio();
    const r=recognition;
    if (r && flush && r.started) {
      r.stopping = true;
      r.timeout = setTimeout(()=>{if (recognition===r) stopSession();},2800);
      try { r.device.stop(); } catch { stopSession(); }
    } else if (r) {
      recognition=null;
      clearTimeout(r.timeout);
      try {r.device.abort();} catch {}
    }
    update();
  }
  function fail(reason) {
    const service = ['network','language-not-supported','service-not-allowed'].includes(reason);
    const message = service && useLocal ? 'On-device recognition is unavailable for this language. Check the speech pack or switch to the browser default in Settings.' : errors[reason];
    notice(message || 'Speech recognition couldn’t start. Try Chrome with a working mic, or type below.',service);
    stopSession();
  }
  function beginRecognition() {
    if (!active || recognition || playback) return;
    let device;
    try { device = new Recognizer(); } catch {fail();return;}
    const r = recognition = {device, started:false, prefix:raw.value.trim(), final:'', interim:'', stopping:false};
    device.lang=language.value;
    if (useLocal) {
      try {device.processLocally=true;} catch {fail('service-not-allowed');return;}
      if (!device.processLocally) {fail('service-not-allowed');return;}
    }
    device.interimResults=true;
    device.continuous=!$('auto').checked;
    device.onstart=()=>{
      if (recognition!==r) return;
      r.started=true;
      if (!started) {started=Date.now();timer=setInterval(clock,500);}
      update();
    };
    device.onresult=event=>{
      if (recognition!==r) return;
      const done=[], partial=[];
      for (let i=0;i<event.results.length;i++) {
        const result=event.results[i];
        (result.isFinal ? done : partial).push(result[0].transcript.trim());
      }
      r.final=done.join(' ');
      r.interim=partial.join(' ');
      const value=[r.prefix,r.final,r.interim].filter(Boolean).join(' ');
      raw.value=value.slice(0,raw.maxLength);
      render(true);
      if (value.length >= raw.maxLength) {
        notice('Transcript full. Copy the text and clear it to continue.');
        stopSession();
      } else if (r.final && $('auto').checked && !r.stopping) {
        r.stopping=true;
        try {device.stop();} catch {}
      }
    };
    device.onerror=event=>{
      if (recognition!==r) return;
      if (event.error==='no-speech' || (!active && event.error==='aborted')) return;
      fail(event.error);
    };
    device.onend=()=>{
      if (recognition!==r) return;
      clearTimeout(r.timeout);
      recognition=null;
      const heard=(r.final+' '+r.interim).trim();
      if (!active) {update();return;}
      if (heard) silentRuns=0;
      else if (++silentRuns>=3) {fail('no-speech');return;}
      // Wait for capture to finish before playback so the mic cannot hear the voice.
      if ($('auto').checked && heard) play([['playClean',cleanup(heard)]]);
      else {update();scheduleMic(heard?100:500);}
    };
    update();
    try {device.start();} catch {fail();}
  }
  function leaveSample() {
    if (demoBackup === null) return;
    cancelAudio();
    raw.value=demoBackup;
    demoBackup=null;
    render();
  }
  mic.onclick=()=>{
    if (active || recognition) {stopSession(active);return;}
    if (playback) {cancelAudio();update();return;}
    if (!Recognizer) {fail('service-not-allowed');raw.focus();return;}
    leaveSample();
    if(raw.value.length >= raw.maxLength) {notice('Copy and clear your full transcript first.');return;}
    notice();
    started=0;
    clock();
    active=true;
    silentRuns=0;
    beginRecognition();
  };
  sample.onclick=()=>{
    if (demoBackup!==null) {leaveSample();return;}
    notice();
    demoBackup=raw.value;
    raw.value=demo;
    render();
    play([['playRaw',demo],['playClean',clean.textContent]]);
  };
  raw.oninput=()=>{
    cancelAudio();
    demoBackup=null;
    render();
  };
  $('clear').onclick=()=>{
    cancelAudio();
    if (demoBackup!==null) leaveSample();
    else {raw.value='';started=0;clock();}
    notice();
    render();
    raw.focus();
  };
  for (const id of ['playRaw','playClean']) $(id).onclick=()=>{
    if (playback?.current===id) {cancelAudio();update();scheduleMic();}
    else play([[id,id==='playRaw' ? raw.value : clean.textContent]]);
  };
  for (const id of ['copyRaw','copyClean']) $(id).onclick=async()=>{
    const text=id==='copyRaw' ? raw.value : clean.textContent;
    try {await navigator.clipboard.writeText(text);notify('Copied to clipboard');}
    catch {
      if (id==='copyRaw') {raw.focus();raw.select();}
      else {const range=document.createRange();range.selectNodeContents(clean);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);}
      notify('Text selected. Use your device’s Copy command.');
    }
  };
  for(const id of ['fillers','repeats']) $(id).onchange=()=>{cancelAudio();render();scheduleMic();};
  $('auto').onchange=()=>{
    if (!active) return;
    if (playback) {cancelAudio();update();scheduleMic();}
    else if (recognition) {
      const current=recognition;
      // Changing mode starts a fresh phrase. Keep existing captions and do not replay them.
      recognition=null;
      try {current.device.abort();} catch {}
      update();scheduleMic();
    }
  };
  document.querySelectorAll('[data-dialog]').forEach(btn=>{
    btn.onclick=()=>{
      if(active || recognition || playback) stopSession();
      if (btn.dataset.dialog==='settings') showPack();
      $(btn.dataset.dialog).showModal();
    };
  });
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.onclick=event=>{if (event.target===dialog && !dialog.matches(':hover')) dialog.close();};
  });
  window.addEventListener('pagehide',()=>stopSession());
  language.onchange=()=>{
    loadVoices();
    if (useLocal) {showPack();$('settings').showModal();}
  };
  if (canSpeak) {
    loadVoices();
    speaker.addEventListener?.('voiceschanged',loadVoices);
  } else {
    $('auto').checked=false;
    for(const id of ['auto','voice','speed']) $(id).disabled=true;
    notice('This browser has no speech playback. You can still smooth text and copy it.');
  }
  if(!Recognizer) notice(errors['service-not-allowed']);
  render();
})();
