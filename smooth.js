// The same cleanup is used for typed text, interim captions and finished utterances.
function smoothSpeech(input, {fillers = true, repeats = true} = {}) {
  const cleanLine = (line) => {
    let s = line.trim().replace(/\s+/g,' ');
    if (!s) return '';
    if (fillers) {
      s = s.replace(/(^|[,;:]? |[,;:…–—-])(?:u+m+|u+h+|e+rm+|h+mm+|a+h+)(?=$|[\s,;:!?.…–—-])[,;:]?/gi, ' ')
           .replace(/^[\s,;:!?.…–—-]+/,'').replace(/\s+/g,' ');
    }
    if (repeats) {
      // Reduce broken starts such as "w-w-we" or "th-th-thanks".
      s = s.replace(/\b([a-z]{1,3})(?:[-–—]\s*\1)+([a-z]*)\b/gi, (_,a,b) => a+b)
           .replace(/\b([b-hj-z])(?:\s+\1)+([a-z]+)\b/gi, (_,a,b)=>a+b)
           .replace(/([aeiou])\1{2,}/gi, '$1$1');
      // Retain the punctuation of the last occurrence and avoid crossing sentences.
      for (let n = 4; n >= 1; n--) {
        const phrase = "[a-z’']+" + "(?: [a-z’']+)".repeat(n - 1);
        const pattern = new RegExp("\\b("+phrase+")(?:[ ,;…–—-]+\\1\\b)+","gi");
        s = s.replace(pattern, (all, part) =>
          /^(had|that|very|really|so|too|bye|no|never|more|less|only|far|ago|long)$/i.test(part) &&
          all.toLowerCase() === part.toLowerCase()+' '+part.toLowerCase() ? all : part);
      }
    }
    s = s.replace(/(?:\.{3,}|…+)/g,' ').replace(/\s+([,.!?;:])/g,'$1')
         .replace(/[,;:]+([,.?!;:])/g,'$1').replace(/\s+/g,' ').trim()
         .replace(/^[,;: ]+|[,;: ]+$/g,'');
    if (!s || !/[\p{L}\p{N}]/u.test(s)) return '';
    s = s.replace(/^[a-z]/, c=>c.toUpperCase()).replace(/\bi\b/g, 'I');
    return /[.?!…"'”’]$/.test(s) ? s : s+'.';
  };
  if (!fillers && !repeats) return input.trim();
  return input.split(/\r?\n/).map(cleanLine).join('\n').trim();
}
if (typeof module === 'object') module.exports = smoothSpeech;
