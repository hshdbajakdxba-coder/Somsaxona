// O'zbek kirill matnini lotin yozuviga o'giradi (AI ba'zan "uz" maydonini kirillda yozib yuboradi).
// Brauzerda ham, /api funksiyalarida ham ishlatiladi.

const MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', ғ: "g'", д: 'd', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y',
  к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: "o'", п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'x', ҳ: 'h', ч: 'ch', ш: 'sh', ъ: "'", ь: '', э: 'e', ю: 'yu', я: 'ya',
  ы: 'i', щ: 'sh',
};
const VOWELS = 'аеёиоуўэюяaeiou';
const CYR = /[Ѐ-ӿ]/;

export const hasCyrillic = (s) => typeof s === 'string' && CYR.test(s);

export function toLatin(text) {
  if (!hasCyrillic(text)) return text;
  const chars = [...text];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const lo = ch.toLowerCase();
    const upper = ch !== lo;
    const prev = (chars[i - 1] || '').toLowerCase();
    let lat;
    if (lo === 'е') {
      // so'z boshida yoki unlidan / ъ dan keyin "ye"
      const start = !prev || !/[\p{L}]/u.test(prev);
      lat = start || VOWELS.includes(prev) || prev === 'ъ' ? 'ye' : 'e';
    } else if (lo === 'ц') {
      const start = !prev || !/[\p{L}]/u.test(prev);
      lat = start ? 's' : 'ts';
    } else {
      lat = MAP[lo];
    }
    if (lat === undefined) { out += ch; continue; }
    if (upper && lat) {
      const next = chars[i + 1];
      const wordUpper = next && next !== next.toLowerCase(); // butun so'z katta harfda
      lat = wordUpper ? lat.toUpperCase() : lat[0].toUpperCase() + lat.slice(1);
    }
    out += lat;
  }
  return out;
}
