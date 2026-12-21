// 내 사진 → 색칠 일러스트 프롬프트(난이도별). 새 그림 프롬프트(2026-12-17~19 재미나이로 쓴 것)를 사진용으로 바꾼 것.
// 2026-12-21 사용자: 처음 일러스트(반실사) 느낌이 좋다 → 이 그림체 그대로. 앱이 칠한 칸에 일러스트를 그대로 보여 주므로(art.webp) 완성 그림 = 일러스트
//   (같은 날 잠깐 색칠책 만화풍으로 바꿨으나 '큰애 느낌이 안 든다'로 되돌림)
// 사진용 규칙(2026-12-18~19): 사진처럼이 아니라 굵은 선 동화책 그림체, 검은 옷·머리도 검게 칠하지 않음(검정은 선과 섞여 큰 칸 하나로 뭉침), 옷 글자·로고 빼기
const KEEP = 'Keep the same people, animals and objects with the same pose and composition as the photo; leave out strangers and passers-by in the background. ' +
  'Faces must look like the same people, friendly and natural. Plain clothes without any text, letters or logos. ' +
  'Faces have soft, light, gentle shading: smooth bright even skin tone, no deep dark shadows or dark patches on the cheeks, nose, mouth, eyes or chin. ';   // 2026-12-21 사용자 "얼굴 명암이 너무 깊다" → 얼굴만 부드럽게(사용자 통과). 검은 옷은 원래 색대로(칠한 칸에 일러스트가 그대로 보여서 검은 칸이 뭉쳐도 완성 그림은 일러스트 그대로)
const STYLE3D = 'in a storybook cartoon illustration with bold clean black outlines around every shape, not photorealistic';
const NOFILL = 'Use only light and medium tones for every facet: no black or near-black fills, no very dark navy; shadows are medium tones. ';
const T = {
  easy: 'Redraw the attached photo as a square 1:1 high-quality color-by-number artwork for young children (age 6-7), adorable and premium like a top-selling kids\' coloring book. ' + KEEP +
    'Style: cute cartoon with simple FACETED SHADING: each big shape has a light side and a shadow side as separate facets (2 tones of the same hue), ' + STYLE3D + '. EVERY facet is a closed shape enclosed by a thick uniform pure black outline (about 8px). ' +
    'Each facet is ONE solid flat color. NO gradients, NO soft blending, NO texture, NO speckles. Light and medium cheerful colors, no black fills. Big simple shapes only: about 40 areas in total, 12 distinct colors. Plain simple background. No text, no numbers, no letters.',
  normal: 'Redraw the attached photo as a square 1:1 high-quality color-by-number artwork for kids age 10-12, charming and premium like a top-selling coloring book. ' + KEEP +
    'Style: cute stained-glass illustration with FACETED 3D SHADING: every object, including people, is divided into separate facets for highlight, midtone and shadow (2 to 3 tones of the same hue), ' + STYLE3D + '. ' +
    'EVERY facet, even the smallest shading facet, is a closed shape fully enclosed by a crisp clean uniform pure black outline (about 4px). Each facet is ONE solid flat color. NO gradients, NO soft blending, NO texture, NO stippling, NO speckles, NO grain. ' + NOFILL +
    'Bright cheerful harmonious palette with about 30 distinct shades. Medium detail but simple: only about 160 separate areas in total, every shape large and easy to color. Background made of a few big pieces only. No text, no numbers, no letters.',
  adv: 'Redraw the attached photo as a square 1:1 premium color-by-number artwork for teenagers (age 13+), beautiful and charming, like the cover of a best-selling coloring book. ' + KEEP +
    'Style: stained-glass illustration with FACETED 3D SHADING: every object is divided into separate facets for highlight, midtone and shadow (2 to 4 tones of the same hue), ' + STYLE3D + '. ' +
    'EVERY facet, even the smallest shading facet, is a closed shape fully enclosed by a crisp clean uniform pure black outline (about 3px). Each facet is ONE solid flat color. NO gradients, NO soft blending, NO texture, NO stippling, NO speckles, NO grain. ' + NOFILL +
    'Rich harmonious palette with about 45 distinct shades. Detailed but tidy: about 650 separate areas, all shapes clean and readable. No text, no numbers, no letters.',
  hard: 'Redraw the attached photo as a square 1:1 premium adult color-by-number artwork, beautiful and charming, like the cover of a best-selling coloring book. ' + KEEP +
    'Style: stained-glass illustration with FACETED 3D SHADING: every object is divided into separate facets for highlight, midtone and shadow (2 to 4 tones of the same hue), ' + STYLE3D + '. ' +
    'EVERY facet, even the smallest shading facet, is a closed shape fully enclosed by a crisp clean uniform pure black outline (about 2px). Each facet is ONE solid flat color. NO gradients, NO soft blending, NO texture, NO stippling, NO speckles, NO grain. ' + NOFILL +
    'Rich harmonious palette with about 60 distinct shades. Dense but tidy: about 2000 separate areas, all shapes clean and readable. No text, no numbers, no letters.',
};
export const photoPrompt = (lv) => T[lv] || T.normal;
