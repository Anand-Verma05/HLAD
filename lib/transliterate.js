// Writes a name in the other script: "Priya Sharma" <-> "प्रिया शर्मा".
// This is transliteration (same sound, other letters), not translation of meaning.

/**
 * Roman -> Devanagari through Google Input Tools (free, no key, but not an official API, so it
 * may be unavailable). Only the text itself is sent. Throws when it can't answer.
 */
export async function englishToHindi(text) {
  const url = new URL("https://inputtools.google.com/request");
  // Apostrophes come back as stray quotes ("डी'सौज़ा"), so leave them out.
  url.search = new URLSearchParams({
    text: text.replace(/['’]/g, ""), itc: "hi-t-i0-und", num: "1", cp: "0", cs: "1", ie: "utf-8", oe: "utf-8",
  });
  const res = await fetch(url, { signal: AbortSignal.timeout(5000), cache: "no-store" });
  const data = await res.json();
  const hindi = data?.[0] === "SUCCESS" ? data[1]?.map((part) => part[1]?.[0] ?? part[0]).join("") : "";
  if (!hindi) throw new Error("Transliteration service gave no result");
  return hindi;
}

const CONSONANTS = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", ळ: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
};
const NUKTA = { क: "q", ख: "kh", ग: "g", ज: "z", ड: "d", ढ: "dh", फ: "f" };
const VOWELS = {
  अ: "a", आ: "a", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e",
};
const SIGNS = {
  "ा": "a", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e",
};
const NASALS = "ंँ";
// Everyday spellings the letter rules can't produce.
const USUAL_SPELLING = {
  सिंह: "Singh", वर्मा: "Verma", अग्रवाल: "Agrawal", जायसवाल: "Jaiswal", यादव: "Yadav", पांडेय: "Pandey",
  पाण्डेय: "Pandey", दुबे: "Dubey", चौबे: "Chaubey", चौधरी: "Chaudhary", दीपक: "Deepak", पूजा: "Pooja", नीरज: "Neeraj", श्री: "Shri",
};

function wordToEnglish(word) {
  if (USUAL_SPELLING[word]) return USUAL_SPELLING[word];

  // One unit per consonant (with its vowel) or independent vowel. `vowel: null` = the unwritten "a".
  const units = [];
  const chars = [...word.normalize("NFD")]; // NFD splits ज़ into ज + nukta
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const last = units[units.length - 1];
    if (CONSONANTS[c]) {
      let sound = CONSONANTS[c];
      if (chars[i + 1] === "़") {
        sound = NUKTA[c] ?? sound;
        i++;
      }
      units.push({ letter: c, sound, vowel: null, nasal: false });
    } else if (VOWELS[c]) units.push({ sound: "", vowel: VOWELS[c], nasal: false });
    else if (SIGNS[c] && last) last.vowel = SIGNS[c];
    else if (c === "्" && last) last.vowel = "";
    else if (NASALS.includes(c) && last) last.nasal = true;
    else if (c === "ः" && last) last.vowel = `${last.vowel ?? "a"}h`;
    else units.push({ sound: c, vowel: "", nasal: false }); // anything else passes through
  }

  // The unwritten "a" is silent at the end of a word (राम = Ram) and between two spoken
  // syllables (कमला = Kamla), but stays after clusters like न्द्र (Narendra) and श्व.
  for (let i = units.length - 1; i > 0; i--) {
    const u = units[i];
    if (u.vowel !== null) continue;
    const afterCluster = units[i - 1].vowel === "";
    const isLast = i === units.length - 1;
    const silent = isLast
      ? !u.nasal && !(afterCluster && "रयवण".includes(u.letter))
      : !u.nasal && !afterCluster && units[i + 1].sound !== "" && !!units[i + 1].vowel;
    u.vowel = silent ? "" : "a";
  }

  let out = "";
  units.forEach((u, i) => {
    let { sound } = u;
    const prev = units[i - 1];
    const joined = prev?.letter && prev.vowel === "";
    if (u.letter === "व" && joined && "सश".includes(prev.letter)) sound = "w"; // स्वाति = Swati
    if (u.letter === "ञ" && joined && prev.letter === "ज") sound = "y"; // ज्ञान = Gyan
    if (u.letter === "ज" && u.vowel === "" && units[i + 1]?.letter === "ञ") sound = "g";
    out += sound + (u.vowel ?? "a");
    if (u.nasal) out += /^[pbm]/.test(units[i + 1]?.sound ?? "") ? "m" : "n";
  });
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Devanagari -> Roman, by letter rules (no network). */
export const hindiToEnglish = (text) => text.trim().split(/\s+/).map(wordToEnglish).join(" ");
