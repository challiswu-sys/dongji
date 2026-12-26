'use strict';

// A microphone tap starts one utterance. Only a final result followed by a
// normal end may submit it. Keyboard dictation goes through the regular form.
function setupVoice({input, mic, onSubmit, onHint, onListening, getLanguage = () => 'zh-CN'}) {
  let active = null;
  const fallback = 'Tap the mic on your keyboard to dictate, then tap Send.';
  const errors = {
    'not-allowed': 'Allow microphone and speech recognition access to use voice input.',
    'service-not-allowed': 'Voice input is unavailable on this page.',
    'no-speech': 'No speech detected.',
    'audio-capture': 'The microphone is unavailable.',
    'network': 'Couldn’t connect to the speech service.',
    'aborted': 'Recording was interrupted.',
    'language-not-supported': 'This browser doesn’t support the selected language.'
  };

  function hint(reason) {
    input.focus();
    onHint(reason + ' ' + fallback);
  }

  function finish(session, abort) {
    // Detach before abort(): some implementations report an error and end
    // synchronously. A late event must never act on a newer recording.
    active = null;
    clearTimeout(session.timer);
    input.removeEventListener('input', cancel);
    window.removeEventListener('pagehide', cancel);
    const rec = session.rec;
    rec.onresult = rec.onend = rec.onnomatch = rec.onerror = null;
    if (abort) {
      if (input.value === session.preview) input.value = session.draft;
      try { rec.abort(); } catch { /* Already stopped. */ }
    }
    onListening(false);
  }

  function cancel() {
    if (active) finish(active, true);
  }

  function fail(session, reason) {
    if (session !== active) return;
    finish(session, true);
    hint(reason);
  }

  function timeout(session, ms) {
    clearTimeout(session.timer);
    session.timer = setTimeout(() => fail(session, 'Voice input timed out.'), ms);
  }

  mic.onclick = () => {
    if (active) {
      const session = active;
      if (session.stopping) return;
      session.stopping = true;
      timeout(session, 6000);
      try { session.rec.stop(); }
      catch { fail(session, 'Couldn’t finish recording.'); }
      return;
    }
    if (input.value.trim()) {
      input.focus();
      onHint('Send or clear your message before recording.');
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return hint('Voice input is unavailable in this browser.');
    let rec;
    try {
      rec = new Recognition();
      rec.lang = getLanguage() === 'en-US' ? 'en-US' : 'zh-CN';
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
    } catch { return hint('Couldn’t start voice input.'); }

    const session = {rec, draft:input.value, preview:input.value, final:false};
    active = session;
    rec.onresult = event => {
      if (active !== session) return;
      if (input.value !== session.preview) return cancel();
      // Each event contains the updated result list, not a text delta.
      const results = Array.from(event.results);
      session.preview = results.map(r => (r[0]?.transcript || '').trim())
        .join(rec.lang === 'en-US' ? ' ' : '').trim();
      session.final = results.length > 0 && results.every(r => r.isFinal);
      // Some browsers leave confidence at zero when no estimate is available.
      session.uncertain = results.some(r => r[0]?.confidence > 0 && r[0].confidence < 0.45);
      input.value = session.preview;
      input.scrollLeft = input.scrollWidth;
    };
    rec.onnomatch = () => fail(session, 'Couldn’t understand that.');
    rec.onerror = event => fail(session, errors[event.error] || 'Voice input failed.');
    rec.onend = () => {
      if (active !== session) return;
      if (input.value !== session.preview) return cancel();
      finish(session, false);
      if (!session.preview) return hint(errors['no-speech']);
      if (!session.final || session.uncertain) {
        input.focus();
        onHint('Please check what I heard before sending.');
        return;
      }
      onSubmit();
    };
    input.addEventListener('input', cancel);
    window.addEventListener('pagehide', cancel);
    onListening(true);
    timeout(session, 30000);
    try { rec.start(); }
    catch { fail(session, 'Couldn’t start recording.'); }
  };
  return {cancel};
}
