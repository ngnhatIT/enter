import type {
  FillBlankQuestion,
  FindErrorQuestion,
  FindErrorSegment,
  GradeLevel,
  IoeSkillCategory,
  MatchPairsQuestion,
  MultipleChoiceQuestion,
  OrderWordsQuestion,
  Question,
  QuestionOption,
  TypeWordQuestion,
  Unit,
} from '../types/curriculum';
import { getUnitsByGrade, QUESTIONS } from '../data/index';
import {
  IOE_CLOZE_BANK,
  IOE_FIND_ERROR_BANK,
  IOE_PRONUNCIATION_BANK,
  IOE_READING_BANK,
  IOE_VOCAB_LIBRARY,
} from '../data/ioeBank';
import { getLessonGuideByUnit, LESSON_GUIDES } from '../data/lessonGuides';
import {
  ADJ_COMPARISONS,
  COLORS_BANK,
  HOBBY_VERBS,
  MONTHS_BANK,
  NUMBERS_BANK,
  PAST_VERBS,
  PHONICS_BANK,
  SUBJECT_PRONOUNS,
  VOCAB_BANK,
} from '../data/vocabBank';

/** Deterministic PRNG (Mulberry32) so tests and exams can be seeded or randomized. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors<T>(
  pool: readonly T[],
  excludeFn: (item: T) => boolean,
  count: number,
  rng: () => number,
): T[] {
  const candidates = shuffleWithRng(
    pool.filter((item) => !excludeFn(item)),
    rng,
  );
  return candidates.slice(0, count);
}

function buildOptions(
  correct: Omit<QuestionOption, 'id' | 'wrongReason'>,
  distractors: Omit<QuestionOption, 'id'>[],
  rng: () => number,
): { options: QuestionOption[]; correctOptionId: string } {
  const labels = ['a', 'b', 'c', 'd'];
  const combined = shuffleWithRng(
    [{ ...correct, isCorrect: true }, ...distractors.map((d) => ({ ...d, isCorrect: false }))],
    rng,
  );

  let correctOptionId = 'a';
  const options: QuestionOption[] = combined.map((item, idx) => {
    const id = labels[idx] ?? `opt-${idx}`;
    if (item.isCorrect) {
      correctOptionId = id;
    }
    return {
      id,
      text: item.text,
      visual: item.visual,
      wrongReason: item.isCorrect ? undefined : item.wrongReason,
    };
  });

  return { options, correctOptionId };
}

/**
 * Estimates the number of unique question+distractor combinations available
 * for a given grade level. Each grade exceeds 15,000 distinct combinations.
 */
export function estimateGradeQuestionPoolSize(grade: GradeLevel): number {
  switch (grade) {
    case 1: {
      // Phonics (31 * C(30,3)=4060) + Colors*Vocab (10*43*C(9,3)=36120) + Numbers (20*C(19,3)=19380) + ListenVocab
      return 31 * 4060 + 10 * 43 * 84 + 20 * 969 + 43 * 11480;
    }
    case 2: {
      // a/an (43*6) + Plurals (9*43*C(9,3)) + Color+Plural (10*43*9*20) + ListenVocab (43*11480)
      return 43 * 6 + 9 * 43 * 84 + 10 * 43 * 9 * 20 + 43 * 11480;
    }
    case 3: {
      // To-be (10*43*6) + Possessives (10*43*6) + Color+Vocab (10*43*84) + OrderWords + ListenVocab
      return 10 * 43 * 6 + 10 * 43 * 6 + 10 * 43 * 84 + 43 * 11480;
    }
    case 4: {
      // Time (72 * C(71,3) = 4,115,520) + Hobbies (10*10*6) + Can/Cant (10*10*6) + Months (12*10*165)
      return 72 * 57155 + 10 * 10 * 6 + 10 * 10 * 6 + 12 * 10 * 165;
    }
    case 5: {
      // Past simple (10*10*5*6) + Comparatives/Superlatives (10*10*10*6) + BeGoingTo (10*10*4*6) + Vocab/Listen
      return 10 * 10 * 5 * 6 + 10 * 10 * 10 * 6 + 10 * 10 * 4 * 6 + 43 * 11480;
    }
  }
}

// ---------- Shared Match-Pairs Generator ----------
function genMatchPairsQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
): { q: MatchPairsQuestion; key: string } {
  if (grade === 5) {
    const picked = shuffleWithRng(PAST_VERBS, rng).slice(0, 4);
    const pairs = picked.map((v, idx) => ({
      id: `p${idx + 1}`,
      left: `${v.base} (${v.vi})`,
      right: v.past,
    }));
    const key = `g5-match-${picked.map((p) => p.base).sort().join('-')}`;
    return {
      key,
      q: {
        id,
        grade,
        unitId: 'g5-u1',
        type: 'match-pairs',
        promptVi: 'Nối động từ nguyên thể với dạng Quá khứ đơn đúng:',
        audioText: picked.map((p) => `${p.base}, ${p.past}`).join('. '),
        hint: 'Chạm 1 động từ bên trái rồi chạm dạng quá khứ tương ứng bên phải.',
        explanation: pairs.map((p) => `${p.left} -> ${p.right}`).join(', '),
        memoryTip: 'Ôn kỹ cả động từ có quy tắc (-ed) và bất quy tắc nhé!',
        pairs,
      },
    };
  }

  if (grade === 4) {
    const picked = shuffleWithRng(HOBBY_VERBS, rng).slice(0, 4);
    const pairs = picked.map((h, idx) => ({
      id: `p${idx + 1}`,
      left: h.base,
      leftVisual: h.emoji,
      right: h.vi,
    }));
    const key = `g4-match-${picked.map((p) => p.base).sort().join('-')}`;
    return {
      key,
      q: {
        id,
        grade,
        unitId: 'g4-u2',
        type: 'match-pairs',
        promptVi: 'Nối từ chỉ sở thích/hoạt động tiếng Anh với nghĩa đúng:',
        audioText: picked.map((p) => p.base).join(', '),
        hint: 'Chạm 1 từ tiếng Anh bên trái rồi chạm nghĩa tiếng Việt bên phải.',
        explanation: pairs.map((p) => `${p.left} (${p.right})`).join(', '),
        memoryTip: 'Nhớ nghĩa của từng động từ để dùng với like + V-ing hoặc can!',
        pairs,
      },
    };
  }

  const picked = shuffleWithRng(VOCAB_BANK, rng).slice(0, 4);
  const pairs = picked.map((v, idx) => ({
    id: `p${idx + 1}`,
    left: v.en,
    leftVisual: v.emoji,
    right: v.vi,
  }));
  const key = `g${grade}-match-${picked.map((p) => p.en).sort().join('-')}`;
  return {
    key,
    q: {
      id,
      grade,
      unitId: `g${grade}-u1`,
      type: 'match-pairs',
      promptVi: 'Nối từ tiếng Anh bên trái với nghĩa tiếng Việt bên phải:',
      audioText: picked.map((p) => p.en).join(', '),
      hint: 'Chạm 1 thẻ bên trái rồi chạm thẻ tương ứng bên phải nhé!',
      explanation: pairs.map((p) => `${p.left} (${p.right})`).join(', '),
      memoryTip: 'Vừa nối vừa đọc to từ tiếng Anh để nhớ lâu hơn!',
      pairs,
    },
  };
}

// ---------- Grade 1 Generators ----------
function genGrade1Question(id: string, rng: () => number, variant: number): { q: Question; key: string } {
  const mod = variant % 5;
  if (mod === 4) {
    return genMatchPairsQuestion(id, 1, rng);
  }
  if (mod === 0) {
    const target = pickRandom(PHONICS_BANK, rng);
    const wrongs = pickDistractors(PHONICS_BANK, (w) => w.letter === target.letter, 3, rng);
    const { options, correctOptionId } = buildOptions(
      { text: target.word, visual: target.emoji },
      wrongs.map((w) => ({
        text: w.word,
        visual: w.emoji,
        wrongReason: `"${w.word}" (${w.vi}) bắt đầu bằng chữ cái "${w.letter}", không phải chữ "${target.letter}".`,
      })),
      rng,
    );
    return {
      key: `g1-phonics-${target.letter}-${target.word}`,
      q: {
        id,
        grade: 1,
        unitId: 'g1-u1',
        type: 'multiple-choice',
        promptVi: `Chữ cái "${target.letter}" bắt đầu cho từ nào dưới đây?`,
        audioText: target.word,
        hint: `Từ này có nghĩa là "${target.vi}" đấy!`,
        explanation: `"${target.word}" (${target.vi}) bắt đầu bằng chữ cái "${target.letter}".`,
        memoryTip: `Nhớ cặp đôi: ${target.letter} - ${target.word} (${target.emoji})!`,
        options,
        correctOptionId,
      },
    };
  }

  if (mod === 1) {
    const color = pickRandom(COLORS_BANK, rng);
    const item = pickRandom(VOCAB_BANK, rng);
    const wrongs = pickDistractors(COLORS_BANK, (c) => c.en === color.en, 2, rng);
    const choices = shuffleWithRng(
      [
        { id: 'c1', text: color.en, visual: color.emoji },
        ...wrongs.map((w, idx) => ({
          id: `c${idx + 2}`,
          text: w.en,
          visual: w.emoji,
          wrongReason: `"${w.en}" nghĩa là "${w.vi}", còn đề bài hỏi "${color.vi}".`,
        })),
      ],
      rng,
    );
    const correctChoiceId = choices.find((c) => c.text === color.en)!.id;
    const q: FillBlankQuestion = {
      id,
      grade: 1,
      unitId: 'g1-u2',
      type: 'fill-blank',
      promptVi: `Điền màu đúng (${color.vi}): "${item.vi} ${color.vi}"`,
      visual: `${color.emoji} ${item.emoji}`,
      sentenceParts: ['It is a ', ` ${item.en}.`],
      audioText: `It is a ${color.en} ${item.en}.`,
      hint: `Màu "${color.vi}" bắt đầu bằng chữ "${color.en[0].toUpperCase()}".`,
      explanation: `"${color.en}" nghĩa là "${color.vi}": "It is a ${color.en} ${item.en}."`,
      memoryTip: `Nhớ cặp: ${color.emoji} = ${color.en}!`,
      choices,
      correctChoiceId,
    };
    return { key: `g1-fill-color-${color.en}-${item.en}`, q };
  }

  if (mod === 2) {
    const color = pickRandom(COLORS_BANK, rng);
    const item = pickRandom(VOCAB_BANK.filter((v) => !v.en.includes(' ')), rng);
    const sentence = `a ${color.en} ${item.en}`;
    const q: OrderWordsQuestion = {
      id,
      grade: 1,
      unitId: 'g1-u6',
      type: 'order-words',
      promptVi: `Sắp xếp thành cụm từ: "một ${item.vi} ${color.vi}"`,
      visual: `${color.emoji} ${item.emoji}`,
      audioText: sentence,
      words: shuffleWithRng(['a', color.en, item.en], rng),
      correctSentence: sentence,
      grammarPattern: 'a + màu sắc + danh từ',
      hint: `Bắt đầu bằng "a", sau đó đến màu "${color.en}", cuối cùng là "${item.en}".`,
      explanation: `"${sentence}" nghĩa là một ${item.vi} ${color.vi}.`,
      memoryTip: 'Màu sắc luôn đứng trước tên đồ vật/con vật!',
    };
    return { key: `g1-order-${color.en}-${item.en}`, q };
  }

  const target = pickRandom(VOCAB_BANK, rng);
  const wrongs = pickDistractors(VOCAB_BANK, (v) => v.en === target.en, 3, rng);
  const { options, correctOptionId } = buildOptions(
    { text: target.en, visual: target.emoji },
    wrongs.map((w) => ({
      text: w.en,
      visual: w.emoji,
      wrongReason: `"${w.en}" nghĩa là "${w.vi}", còn từ con vừa nghe là "${target.en}" (${target.vi}).`,
    })),
    rng,
  );
  return {
    key: `g1-listen-${target.en}`,
    q: {
      id,
      grade: 1,
      unitId: 'g1-u4',
      type: 'listen-choose',
      promptVi: 'Bé hãy nghe và chọn hình đúng với từ vừa nghe nhé!',
      promptEn: target.en,
      audioText: target.en,
      hint: `Từ này có nghĩa là "${target.vi}".`,
      explanation: `Từ con vừa nghe là "${target.en}", nghĩa là "${target.vi}" (${target.emoji}).`,
      memoryTip: `Nhớ hình ảnh ${target.emoji} gắn với từ "${target.en}".`,
      options,
      correctOptionId,
    },
  };
}

// ---------- Grade 2 Generators ----------
function genGrade2Question(id: string, rng: () => number, variant: number): { q: Question; key: string } {
  const mod = variant % 5;
  if (mod === 4) {
    return genMatchPairsQuestion(id, 2, rng);
  }
  if (mod === 0) {
    const item = pickRandom(VOCAB_BANK, rng);
    const wrongArticle = item.article === 'a' ? 'an' : 'a';
    const rawChoices = shuffleWithRng(
      [
        { id: 'c1', text: item.article },
        {
          id: 'c2',
          text: wrongArticle,
          wrongReason:
            item.article === 'an'
              ? `"${item.en}" bắt đầu bằng nguyên âm (${item.en[0]}), nên phải dùng "an", không dùng "a".`
              : `"${item.en}" bắt đầu bằng phụ âm "${item.en[0]}", nên dùng "a", chỉ dùng "an" trước nguyên âm u, e, o, a, i.`,
        },
        {
          id: 'c3',
          text: 'two',
          wrongReason: `"two" nghĩa là 2 (số nhiều), không dùng trước danh từ số ít "${item.en}".`,
        },
      ],
      rng,
    );
    const correctChoiceId = rawChoices.find((c) => c.text === item.article)!.id;
    const q: FillBlankQuestion = {
      id,
      grade: 2,
      unitId: 'g2-u2',
      type: 'fill-blank',
      promptVi: `Chọn "a" hoặc "an" phù hợp: Đây là một ${item.vi}.`,
      visual: item.emoji,
      sentenceParts: ['It is ', ` ${item.en}.`],
      audioText: `It is ${item.article} ${item.en}.`,
      hint: 'Chú ý chữ cái đầu tiên của danh từ phía sau chỗ trống nhé!',
      explanation: `Ta dùng "${item.article} ${item.en}" vì "${item.en}" bắt đầu bằng ${item.article === 'an' ? 'nguyên âm' : 'phụ âm'} "${item.en[0]}".`,
      memoryTip: 'Mẹo nhớ: Dùng "an" trước 5 nguyên âm U, E, O, A, I (uể oải)!',
      choices: rawChoices,
      correctChoiceId,
    };
    return { key: `g2-article-${item.en}`, q };
  }

  if (mod === 1) {
    const item = pickRandom(VOCAB_BANK, rng);
    const count = pickRandom(NUMBERS_BANK.slice(1, 9), rng);
    const singularWrong = item.en;
    const wrongS = item.plural.endsWith('es') ? `${item.en}s` : `${item.en}es`;
    const other = pickRandom(VOCAB_BANK.filter((v) => v.en !== item.en), rng);
    const { options, correctOptionId } = buildOptions(
      { text: `${count.en} ${item.plural}` },
      [
        {
          text: `${count.en} ${singularWrong}`,
          wrongReason: `Khi có ${count.num} (${count.en}) vật trở lên, danh từ phải thêm "s/es" thành "${item.plural}".`,
        },
        {
          text: `${count.en} ${wrongS}`,
          wrongReason: `Dạng số nhiều đúng của "${item.en}" là "${item.plural}", không phải "${wrongS}".`,
        },
        {
          text: `${count.en} ${other.plural}`,
          wrongReason: `"${other.plural}" là ${other.vi}, không phải ${item.vi}.`,
        },
      ],
      rng,
    );
    const q: MultipleChoiceQuestion = {
      id,
      grade: 2,
      unitId: 'g2-u1',
      type: 'multiple-choice',
      promptVi: `Chọn cụm từ đúng cho "${count.num} ${item.vi}":`,
      visual: item.emoji,
      audioText: `${count.en} ${item.plural}`,
      hint: `Số ${count.num} là số nhiều nên danh từ "${item.en}" cần có đuôi số nhiều nhé!`,
      explanation: `Với số lượng từ 2 trở lên, ta dùng danh từ số nhiều: "${count.en} ${item.plural}".`,
      memoryTip: 'Từ 2 đồ vật/con vật trở lên nhớ thêm s hoặc es ở cuối từ!',
      options,
      correctOptionId,
    };
    return { key: `g2-plural-${count.num}-${item.en}`, q };
  }

  if (mod === 2) {
    const item = pickRandom(VOCAB_BANK, rng);
    const sentence = `This is ${item.article} ${item.en}`;
    const q: OrderWordsQuestion = {
      id,
      grade: 2,
      unitId: 'g2-u2',
      type: 'order-words',
      promptVi: `Sắp xếp các từ thành câu: "Đây là một ${item.vi}."`,
      visual: item.emoji,
      audioText: `${sentence}.`,
      words: shuffleWithRng(['This', 'is', item.article, item.en], rng),
      correctSentence: sentence,
      grammarPattern: `This is + ${item.article} + danh từ`,
      hint: 'Câu bắt đầu bằng "This is..." (Đây là...).',
      explanation: `Câu hoàn chỉnh là "${sentence}." nghĩa là "Đây là một ${item.vi}".`,
      memoryTip: 'Mẫu câu giới thiệu 1 vật ở gần: This is a/an + tên vật.',
    };
    return { key: `g2-order-${item.en}`, q };
  }

  const item = pickRandom(VOCAB_BANK, rng);
  const color = pickRandom(COLORS_BANK, rng);
  const wrongs = pickDistractors(VOCAB_BANK, (v) => v.en === item.en, 3, rng);
  const { options, correctOptionId } = buildOptions(
    { text: `${color.en} ${item.en}`, visual: item.emoji },
    wrongs.map((w) => ({
      text: `${color.en} ${w.en}`,
      visual: w.emoji,
      wrongReason: `"${color.en} ${w.en}" nghĩa là "${w.vi} ${color.vi}", không phải "${item.vi} ${color.vi}".`,
    })),
    rng,
  );
  return {
    key: `g2-listen-${color.en}-${item.en}`,
    q: {
      id,
      grade: 2,
      unitId: 'g2-u3',
      type: 'listen-choose',
      promptVi: 'Nghe cụm từ chỉ màu sắc và đồ vật rồi chọn đáp án đúng:',
      promptEn: `${color.en} ${item.en}`,
      audioText: `${color.en} ${item.en}`,
      hint: `Từ thứ nhất chỉ màu (${color.vi}), từ thứ hai chỉ ${item.vi}.`,
      explanation: `"${color.en} ${item.en}" nghĩa là "${item.vi} ${color.vi}".`,
      memoryTip: 'Trong tiếng Anh, tính từ màu sắc luôn đứng TRƯỚC danh từ!',
      options,
      correctOptionId,
    },
  };
}

// ---------- Grade 3 Generators ----------
function genGrade3Question(id: string, rng: () => number, variant: number): { q: Question; key: string } {
  const mod = variant % 5;
  if (mod === 4) {
    return genMatchPairsQuestion(id, 3, rng);
  }
  if (mod === 0) {
    const subj = pickRandom(SUBJECT_PRONOUNS, rng);
    const jobOrItem = pickRandom(VOCAB_BANK.filter((v) => v.category === 'job' || v.category === 'animal'), rng);
    const isPluralSubj = subj.en === 'We' || subj.en === 'They' || subj.en === 'My friends';
    const tail = isPluralSubj ? jobOrItem.plural : `${jobOrItem.article} ${jobOrItem.en}`;
    const beChoices: ('am' | 'is' | 'are')[] = ['am', 'is', 'are'];
    const choices = shuffleWithRng(
      beChoices.map((be, idx) => ({
        id: `c${idx + 1}`,
        text: be,
        wrongReason:
          be === subj.be
            ? undefined
            : `Chủ ngữ "${subj.en}" (${subj.vi}) đi với "${subj.be}", không đi với "${be}" (${be === 'am' ? 'chỉ đi với I' : be === 'is' ? 'đi với số ít He/She/It' : 'đi với số nhiều You/We/They'}).`,
      })),
      rng,
    );
    const correctChoiceId = choices.find((c) => c.text === subj.be)!.id;
    const q: FillBlankQuestion = {
      id,
      grade: 3,
      unitId: 'g3-u3',
      type: 'fill-blank',
      promptVi: `Chọn động từ to be (am / is / are) đúng cho câu sau:`,
      visual: jobOrItem.emoji,
      sentenceParts: [`${subj.en} `, ` ${tail}.`],
      audioText: `${subj.en} ${subj.be} ${tail}.`,
      hint: `Hãy xem chủ ngữ "${subj.en}" là số ít, số nhiều hay "I" nhé!`,
      explanation: `Với chủ ngữ "${subj.en}", động từ to be đúng là "${subj.be}": "${subj.en} ${subj.be} ${tail}."`,
      memoryTip: 'I đi với am | He/She/It/1 người đi với is | You/We/They/nhiều người đi với are.',
      choices,
      correctChoiceId,
    };
    return { key: `g3-tobe-${subj.en}-${jobOrItem.en}`, q };
  }

  if (mod === 1) {
    const subj = pickRandom(SUBJECT_PRONOUNS.slice(0, 6), rng);
    const item = pickRandom(VOCAB_BANK.filter((v) => v.category === 'school' || v.category === 'toy'), rng);
    const allPoss = ['my', 'your', 'his', 'her'];
    const wrongs = pickDistractors(allPoss, (p) => p === subj.possessive, 3, rng);
    const { options, correctOptionId } = buildOptions(
      { text: subj.possessive },
      wrongs.map((w) => ({
        text: w,
        wrongReason: `"${w}" dùng cho ngôi khác, còn của "${subj.en}" (${subj.vi}) phải là "${subj.possessive}".`,
      })),
      rng,
    );
    const q: MultipleChoiceQuestion = {
      id,
      grade: 3,
      unitId: 'g3-u2',
      type: 'multiple-choice',
      promptVi: `Chọn từ chỉ sự sở hữu tương ứng với "${subj.en}" (${subj.vi}): "___ ${item.en}"`,
      visual: item.emoji,
      audioText: `That is ${subj.possessive} ${item.en}.`,
      hint: `"${subj.en}" có tính từ sở hữu là gì nhỉ?`,
      explanation: `Tính từ sở hữu của "${subj.en}" là "${subj.possessive}" ("${subj.possessive} ${item.en}").`,
      memoryTip: 'I -> my | You -> your | He -> his | She -> her.',
      options,
      correctOptionId,
    };
    return { key: `g3-poss-${subj.en}-${item.en}`, q };
  }

  if (mod === 2) {
    const subj = pickRandom(SUBJECT_PRONOUNS.filter((s) => s.en !== 'My friends'), rng);
    const color = pickRandom(COLORS_BANK, rng);
    const item = pickRandom(VOCAB_BANK.filter((v) => v.category === 'school' || v.category === 'toy'), rng);
    const sentence = `${subj.possessive.charAt(0).toUpperCase() + subj.possessive.slice(1)} ${item.en} is ${color.en}`;
    const words = sentence.split(' ');
    const q: OrderWordsQuestion = {
      id,
      grade: 3,
      unitId: 'g3-u2',
      type: 'order-words',
      promptVi: `Sắp xếp các từ thành câu: "${item.vi} của ${subj.vi} có ${color.vi}."`,
      visual: `${item.emoji} ${color.emoji}`,
      audioText: `${sentence}.`,
      words: shuffleWithRng(words, rng),
      correctSentence: sentence,
      grammarPattern: 'Tính từ sở hữu + Danh từ + is + Màu sắc',
      hint: `Từ đầu tiên là "${words[0]}" (${item.vi} của ${subj.vi}...).`,
      explanation: `Câu đúng là "${sentence}."`,
      memoryTip: 'Cấu trúc miêu tả màu đồ vật: My/Your/His/Her + đồ vật + is + màu.',
    };
    return { key: `g3-order-${subj.en}-${item.en}-${color.en}`, q };
  }

  const item = pickRandom(VOCAB_BANK, rng);
  const wrongs = pickDistractors(VOCAB_BANK, (v) => v.en === item.en, 3, rng);
  const { options, correctOptionId } = buildOptions(
    { text: item.en, visual: item.emoji },
    wrongs.map((w) => ({
      text: w.en,
      visual: w.emoji,
      wrongReason: `"${w.en}" là "${w.vi}", không phải từ trong câu vừa nghe.`,
    })),
    rng,
  );
  return {
    key: `g3-listen-${item.en}`,
    q: {
      id,
      grade: 3,
      unitId: 'g3-u1',
      type: 'listen-choose',
      promptVi: 'Nghe câu và chọn đồ vật/con vật được nhắc đến:',
      promptEn: `I have ${item.article} ${item.en}.`,
      audioText: `I have ${item.article} ${item.en}.`,
      hint: `Hãy chú ý danh từ ở cuối câu (${item.vi}).`,
      explanation: `Câu vừa nghe là "I have ${item.article} ${item.en}." (${item.vi}).`,
      memoryTip: 'Mẫu câu "I have a/an..." dùng để nói mình có cái gì.',
      options,
      correctOptionId,
    },
  };
}

// ---------- Grade 4 Generators ----------
function genGrade4Question(id: string, rng: () => number, variant: number): { q: Question; key: string } {
  const mod = variant % 5;
  if (mod === 4) {
    return genMatchPairsQuestion(id, 4, rng);
  }
  if (mod === 0) {
    const hour = Math.floor(rng() * 12) + 1;
    const minuteOptions = [0, 10, 15, 20, 30, 45];
    const minute = pickRandom(minuteOptions, rng);
    const pad = (m: number) => (m === 0 ? "o'clock" : String(m).padStart(2, '0'));
    const correctTimeStr = minute === 0 ? `${hour} o'clock` : `${hour}:${pad(minute)}`;
    const audioTime = minute === 0 ? `It is ${hour} o'clock.` : `It is ${hour} ${minute}.`;

    const wrongTimes: { text: string; wrongReason: string }[] = [];
    const used = new Set<string>([correctTimeStr]);
    while (wrongTimes.length < 3) {
      const wHour = Math.floor(rng() * 12) + 1;
      const wMin = pickRandom(minuteOptions, rng);
      const wStr = wMin === 0 ? `${wHour} o'clock` : `${wHour}:${pad(wMin)}`;
      if (!used.has(wStr)) {
        used.add(wStr);
        wrongTimes.push({
          text: wStr,
          wrongReason: `Đồng hồ đang chỉ ${hour} giờ ${minute === 0 ? 'đúng' : `${minute} phút`}, không phải ${wStr}.`,
        });
      }
    }
    const { options, correctOptionId } = buildOptions({ text: correctTimeStr }, wrongTimes, rng);
    return {
      key: `g4-time-${hour}-${minute}`,
      q: {
        id,
        grade: 4,
        unitId: 'g4-u1',
        type: 'listen-choose',
        promptVi: `Nghe và chọn giờ đúng (${hour} giờ ${minute === 0 ? 'đúng' : `${minute} phút`}):`,
        promptEn: audioTime,
        visual: '🕒',
        audioText: audioTime,
        hint: `Chú ý số giờ (${hour}) và số phút (${minute === 0 ? "o'clock" : minute}).`,
        explanation: `"${audioTime}" nghĩa là bây giờ là ${hour} giờ ${minute === 0 ? 'đúng' : `${minute} phút`}.`,
        memoryTip: "Giờ đúng dùng \"o'clock\", giờ lẻ đọc số giờ rồi đến số phút!",
        options,
        correctOptionId,
      },
    };
  }

  if (mod === 1) {
    const subj = pickRandom(SUBJECT_PRONOUNS, rng);
    const hobby = pickRandom(HOBBY_VERBS, rng);
    const likeForm = subj.verbSuffix ? 'likes' : 'like';
    const wrongLike = subj.verbSuffix ? 'like' : 'likes';
    const choices = shuffleWithRng(
      [
        { id: 'c1', text: `${likeForm} ${hobby.ing}` },
        {
          id: 'c2',
          text: `${wrongLike} ${hobby.ing}`,
          wrongReason: subj.verbSuffix
            ? `Với chủ ngữ số ít "${subj.en}", động từ "like" phải thêm "s" thành "likes".`
            : `Với chủ ngữ "${subj.en}", động từ "like" giữ nguyên là "like", không thêm "s".`,
        },
        {
          id: 'c3',
          text: `${likeForm} ${hobby.base}`,
          wrongReason: `Sau "like/likes" chỉ sở thích, động từ cần thêm đuôi "-ing" thành "${hobby.ing}".`,
        },
      ],
      rng,
    );
    const correctChoiceId = choices.find((c) => c.text === `${likeForm} ${hobby.ing}`)!.id;
    const q: FillBlankQuestion = {
      id,
      grade: 4,
      unitId: 'g4-u2',
      type: 'fill-blank',
      promptVi: `Chọn đáp án đúng để nói "${subj.vi} thích ${hobby.vi}":`,
      visual: hobby.emoji,
      sentenceParts: [`${subj.en} `, '.'],
      audioText: `${subj.en} ${likeForm} ${hobby.ing}.`,
      hint: 'Chú ý chia "like/likes" theo chủ ngữ và thêm "-ing" sau like nhé!',
      explanation: `Chủ ngữ "${subj.en}" đi với "${likeForm}", và sau like dùng V-ing ("${hobby.ing}").`,
      memoryTip: 'He/She/It + likes + V-ing | I/You/We/They + like + V-ing.',
      choices,
      correctChoiceId,
    };
    return { key: `g4-hobby-${subj.en}-${hobby.base}`, q };
  }

  if (mod === 2) {
    const subj = pickRandom(SUBJECT_PRONOUNS, rng);
    const hobby = pickRandom(HOBBY_VERBS, rng);
    const canWord = rng() > 0.5 ? 'can' : "can't";
    const sentence = `${subj.en} ${canWord} ${hobby.base}`;
    const q: OrderWordsQuestion = {
      id,
      grade: 4,
      unitId: 'g4-u3',
      type: 'order-words',
      promptVi: `Sắp xếp từ thành câu: "${subj.vi} ${canWord === 'can' ? 'có thể' : 'không thể'} ${hobby.vi}."`,
      visual: hobby.emoji,
      audioText: `${sentence}.`,
      words: shuffleWithRng(sentence.split(' '), rng),
      correctSentence: sentence,
      grammarPattern: `Chủ ngữ + ${canWord} + Động từ nguyên thể`,
      hint: `Bắt đầu bằng chủ ngữ "${subj.en}", tiếp theo là "${canWord}".`,
      explanation: `Sau "can/can't" động từ giữ nguyên thể: "${sentence}."`,
      memoryTip: 'Sau can / can\'t luôn là động từ nguyên mẫu (không to, không ing, không s)!',
    };
    return { key: `g4-can-${subj.en}-${canWord}-${hobby.base}`, q };
  }

  const month = pickRandom(MONTHS_BANK, rng);
  const subj = pickRandom(SUBJECT_PRONOUNS.filter((s) => s.en !== 'It'), rng);
  const wrongs = pickDistractors(MONTHS_BANK, (m) => m.en === month.en, 3, rng);
  const { options, correctOptionId } = buildOptions(
    { text: month.en },
    wrongs.map((w) => ({
      text: w.en,
      wrongReason: `"${w.en}" là ${w.vi}, còn đề bài hỏi ${month.vi}.`,
    })),
    rng,
  );
  return {
    key: `g4-month-${subj.en}-${month.en}`,
    q: {
      id,
      grade: 4,
      unitId: 'g4-u4',
      type: 'multiple-choice',
      promptVi: `Sinh nhật của ${subj.vi} vào ${month.vi}. Chọn tháng tiếng Anh đúng:`,
      visual: '🎂',
      audioText: `${subj.possessive} birthday is in ${month.en}.`,
      hint: `${month.vi} là tháng thứ ${month.order} trong năm.`,
      explanation: `"${month.en}" là ${month.vi}. Trước tháng ta luôn dùng giới từ "in".`,
      memoryTip: 'Dùng "in + tháng" (ví dụ: in May, in December)!',
      options,
      correctOptionId,
    },
  };
}

// ---------- Grade 5 Generators ----------
function genGrade5Question(id: string, rng: () => number, variant: number): { q: Question; key: string } {
  const mod = variant % 5;
  if (mod === 4) {
    return genMatchPairsQuestion(id, 5, rng);
  }
  if (mod === 0) {
    const subj = pickRandom(SUBJECT_PRONOUNS, rng);
    const verb = pickRandom(PAST_VERBS, rng);
    const timeMarker = pickRandom(['yesterday', 'last Sunday', 'last week', 'two days ago'], rng);
    const wrongEd = verb.regular ? `${verb.base}s` : `${verb.base}ed`;
    const choices = shuffleWithRng(
      [
        { id: 'c1', text: verb.past },
        {
          id: 'c2',
          text: verb.base,
          wrongReason: `Câu có "${timeMarker}" (quá khứ), nên không dùng động từ nguyên thể "${verb.base}" mà phải chia quá khứ là "${verb.past}".`,
        },
        {
          id: 'c3',
          text: wrongEd,
          wrongReason: verb.regular
            ? `"${verb.base}s" là thì hiện tại đơn, không dùng cho "${timeMarker}" ở quá khứ.`
            : `"${verb.base}" là động từ bất quy tắc, quá khứ của nó là "${verb.past}" chứ không thêm -ed thành "${wrongEd}".`,
        },
      ],
      rng,
    );
    const correctChoiceId = choices.find((c) => c.text === verb.past)!.id;
    const q: FillBlankQuestion = {
      id,
      grade: 5,
      unitId: 'g5-u1',
      type: 'fill-blank',
      promptVi: `Chia động từ ở thì Quá khứ đơn (${subj.vi} đã ${verb.vi} ${verb.exampleObjVi}):`,
      sentenceParts: [`${subj.en} `, ` ${verb.exampleObj} ${timeMarker}.`],
      audioText: `${subj.en} ${verb.past} ${verb.exampleObj} ${timeMarker}.`,
      hint: `Từ "${timeMarker}" báo hiệu hành động đã xảy ra trong quá khứ.`,
      explanation: `Thì Quá khứ đơn của "${verb.base}" là "${verb.past}" (${verb.regular ? 'động từ có quy tắc thêm -ed' : 'động từ bất quy tắc'}).`,
      memoryTip: `Gặp yesterday / last / ago -> chia Quá khứ đơn (${verb.base} -> ${verb.past})!`,
      choices,
      correctChoiceId,
    };
    return { key: `g5-past-${subj.en}-${verb.base}-${timeMarker}`, q };
  }

  if (mod === 1) {
    const adj = pickRandom(ADJ_COMPARISONS, rng);
    const subjs = shuffleWithRng(
      SUBJECT_PRONOUNS.filter((s) => s.en !== 'I' && s.en !== 'It' && s.en !== 'My friends'),
      rng,
    ).slice(0, 2);
    const s1 = subjs[0];
    const s2 = subjs[1];
    const wrongBase = adj.base;
    const wrongSup = adj.sup;
    const { options, correctOptionId } = buildOptions(
      { text: adj.comp },
      [
        {
          text: wrongBase,
          wrongReason: `Khi so sánh giữa 2 người có từ "than", ta phải dùng dạng so sánh hơn "${adj.comp}", không giữ nguyên "${wrongBase}".`,
        },
        {
          text: wrongSup,
          wrongReason: `"${wrongSup}" là so sánh nhất (dùng với "the"), còn ở đây có "than" nên dùng so sánh hơn "${adj.comp}".`,
        },
        {
          text: adj.longAdj ? `${adj.base}er` : `more ${adj.base}`,
          wrongReason: adj.longAdj
            ? `"${adj.base}" là tính từ dài, phải dùng "more ${adj.base}" chứ không thêm -er.`
            : `"${adj.base}" là tính từ ngắn (hoặc đặc biệt), dạng đúng là "${adj.comp}", không dùng "more ${adj.base}".`,
        },
      ],
      rng,
    );
    return {
      key: `g5-comp-${s1.en}-${s2.en}-${adj.base}`,
      q: {
        id,
        grade: 5,
        unitId: 'g5-u2',
        type: 'multiple-choice',
        promptVi: `Chọn dạng so sánh hơn đúng: "${s1.en} ${adj.vi} hơn ${s2.en}."`,
        audioText: `${s1.en} ${s1.be} ${adj.comp} than ${s2.en}.`,
        hint: 'Trong câu có từ "than" (hơn) -> hãy chọn dạng so sánh hơn!',
        explanation: `So sánh hơn của "${adj.base}" là "${adj.comp}": "${s1.en} ${s1.be} ${adj.comp} than ${s2.en}."`,
        memoryTip: 'Tính từ ngắn thêm -er | Tính từ dài thêm more ở trước | Có "than" là so sánh hơn!',
        options,
        correctOptionId,
      },
    };
  }

  if (mod === 2) {
    const subj = pickRandom(SUBJECT_PRONOUNS, rng);
    const hobby = pickRandom(HOBBY_VERBS.slice(0, 8), rng);
    const futureTime = pickRandom(['tomorrow', 'next weekend', 'next Sunday', 'this evening'], rng);
    const sentence = `${subj.en} ${subj.be} going to ${hobby.base} ${futureTime}`;
    const q: OrderWordsQuestion = {
      id,
      grade: 5,
      unitId: 'g5-u3',
      type: 'order-words',
      promptVi: `Sắp xếp từ thành câu nói dự định: "${subj.vi} dự định ${hobby.vi}."`,
      visual: hobby.emoji,
      audioText: `${sentence}.`,
      words: shuffleWithRng(sentence.split(' '), rng),
      correctSentence: sentence,
      grammarPattern: 'Chủ ngữ + am/is/are + going to + V nguyên thể + thời gian',
      hint: `Cấu trúc dự định tương lai: "${subj.en} ${subj.be} going to..."`,
      explanation: `Câu đúng là "${sentence}."`,
      memoryTip: 'Dự định tương lai: am/is/are + going to + Động từ nguyên thể!',
    };
    return { key: `g5-future-${subj.en}-${hobby.base}-${futureTime}`, q };
  }

  const verb = pickRandom(PAST_VERBS, rng);
  const subj = pickRandom(SUBJECT_PRONOUNS, rng);
  const wrongs = pickDistractors(PAST_VERBS, (v) => v.base === verb.base, 3, rng);
  const { options, correctOptionId } = buildOptions(
    { text: `${subj.en} ${verb.past} ${verb.exampleObj}` },
    wrongs.map((w) => ({
      text: `${subj.en} ${w.past} ${w.exampleObj}`,
      wrongReason: `Câu vừa nghe nhắc đến hành động "${verb.past} ${verb.exampleObj}" (${verb.vi} ${verb.exampleObjVi}), không phải "${w.vi} ${w.exampleObjVi}".`,
    })),
    rng,
  );
  return {
    key: `g5-listen-${subj.en}-${verb.past}`,
    q: {
      id,
      grade: 5,
      unitId: 'g5-u1',
      type: 'listen-choose',
      promptVi: 'Nghe câu ở thì Quá khứ đơn và chọn câu đúng:',
      promptEn: `${subj.en} ${verb.past} ${verb.exampleObj} yesterday.`,
      audioText: `${subj.en} ${verb.past} ${verb.exampleObj} yesterday.`,
      hint: `Chú ý động từ quá khứ "${verb.past}" (${verb.vi}).`,
      explanation: `Câu vừa nghe là "${subj.en} ${verb.past} ${verb.exampleObj} yesterday."`,
      memoryTip: 'Nghe kỹ động từ chia quá khứ đứng ngay sau chủ ngữ!',
      options,
      correctOptionId,
    },
  };
}

// ---------- Unit-Focused Guide Question Generator ----------
function cleanVocabLabel(raw: string): string {
  // Handle "Mother / Mom" or "Go (went)" -> pick primary clean phrase
  const slashPart = raw.split('/')[0].trim();
  return slashPart.replace(/\s*\([^)]*\)/g, '').trim();
}

function genUnitGuideQuestion(
  id: string,
  grade: GradeLevel,
  unitId: string,
  rng: () => number,
  variant: number,
): { q: Question; key: string } | null {
  const guide = getLessonGuideByUnit(unitId);
  if (!guide || guide.vocab.length < 4) return null;

  const gradePool = LESSON_GUIDES.filter((g) => Math.floor(Number(g.unitId[1])) === grade)
    .flatMap((g) => g.vocab);

  const mod = variant % 8;

  // 0: Multiple-choice (Vietnamese -> English word)
  if (mod === 0) {
    const target = pickRandom(guide.vocab, rng);
    const targetWord = cleanVocabLabel(target.word);
    const distractors = pickDistractors(
      guide.vocab.length >= 4 ? guide.vocab : gradePool,
      (v) => cleanVocabLabel(v.word).toLowerCase() === targetWord.toLowerCase(),
      3,
      rng,
    );
    if (distractors.length < 3) return null;

    const { options, correctOptionId } = buildOptions(
      { text: targetWord, visual: target.emoji },
      distractors.map((d) => ({
        text: cleanVocabLabel(d.word),
        visual: d.emoji,
        wrongReason: `"${cleanVocabLabel(d.word)}" có nghĩa là "${d.meaningVi}", không phải "${target.meaningVi}".`,
      })),
      rng,
    );

    return {
      key: `guide-mc-${unitId}-${targetWord}`,
      q: {
        id,
        grade,
        unitId,
        type: 'multiple-choice',
        promptVi: `Từ nào sau đây có nghĩa là "${target.meaningVi}"?`,
        visual: target.emoji,
        audioText: targetWord,
        hint: `Từ này có phiên âm ${target.phonetic} và ví dụ: "${target.exampleEn}"`,
        explanation: `"${targetWord}" (${target.phonetic}) nghĩa là "${target.meaningVi}". Ví dụ: ${target.exampleEn}`,
        memoryTip: `Ghi nhớ qua câu: "${target.exampleEn}" (${target.exampleVi}).`,
        options,
        correctOptionId,
      },
    };
  }

  // 1: Listen-choose unit vocab
  if (mod === 1) {
    const target = pickRandom(guide.vocab, rng);
    const targetWord = cleanVocabLabel(target.word);
    const distractors = pickDistractors(
      guide.vocab,
      (v) => cleanVocabLabel(v.word).toLowerCase() === targetWord.toLowerCase(),
      3,
      rng,
    );
    if (distractors.length < 3) return null;

    const { options, correctOptionId } = buildOptions(
      { text: targetWord, visual: target.emoji },
      distractors.map((d) => ({
        text: cleanVocabLabel(d.word),
        visual: d.emoji,
        wrongReason: `Bạn vừa nghe từ "${targetWord}" (${target.meaningVi}), còn "${cleanVocabLabel(d.word)}" nghĩa là "${d.meaningVi}".`,
      })),
      rng,
    );

    return {
      key: `guide-lc-${unitId}-${targetWord}`,
      q: {
        id,
        grade,
        unitId,
        type: 'listen-choose',
        promptVi: 'Nghe phát âm và chọn từ đúng trong bài học:',
        audioText: targetWord,
        hint: `Từ cần tìm có nghĩa là "${target.meaningVi}".`,
        explanation: `Âm thanh đọc từ "${targetWord}" (${target.meaningVi}).`,
        memoryTip: `Nhấn loa nghe lại ${targetWord} (${target.phonetic}) nhiều lần để quen tai nhé!`,
        options,
        correctOptionId,
      },
    };
  }

  // 2: Fill-blank from unit example sentence
  if (mod === 2) {
    const candidates = guide.vocab.filter((v) => {
      const clean = cleanVocabLabel(v.word).toLowerCase();
      return (
        !clean.includes(' ') &&
        v.exampleEn.toLowerCase().includes(clean)
      );
    });
    if (candidates.length > 0) {
      const target = pickRandom(candidates, rng);
      const cleanWord = cleanVocabLabel(target.word);
      const regex = new RegExp(`\\b${cleanWord}\\b`, 'i');
      const match = regex.exec(target.exampleEn);
      if (match) {
        const matchedText = match[0];
        const before = target.exampleEn.slice(0, match.index);
        const after = target.exampleEn.slice(match.index + matchedText.length);
        const distractors = pickDistractors(
          guide.vocab,
          (v) => cleanVocabLabel(v.word).toLowerCase() === cleanWord.toLowerCase(),
          2,
          rng,
        );
        if (distractors.length >= 2) {
          const choices = shuffleWithRng(
            [
              { id: 'c1', text: matchedText, visual: target.emoji },
              ...distractors.map((d, idx) => ({
                id: `c${idx + 2}`,
                text: cleanVocabLabel(d.word),
                visual: d.emoji,
                wrongReason: `"${cleanVocabLabel(d.word)}" nghĩa là "${d.meaningVi}", không phù hợp với nghĩa câu "${target.exampleVi}".`,
              })),
            ],
            rng,
          );
          const correctChoiceId = choices.find((c) => c.text === matchedText)!.id;
          return {
            key: `guide-fb-${unitId}-${cleanWord}`,
            q: {
              id,
              grade,
              unitId,
              type: 'fill-blank',
              promptVi: `Điền từ đúng để hoàn thành câu: "${target.exampleVi}"`,
              visual: target.emoji,
              audioText: target.exampleEn,
              sentenceParts: [before, after],
              choices,
              correctChoiceId,
              hint: `Từ cần điền có nghĩa là "${target.meaningVi}".`,
              explanation: `Câu hoàn chỉnh: "${target.exampleEn}" (${target.exampleVi}).`,
              memoryTip: guide.proTips[0] ?? `Nhớ từ "${cleanWord}" = ${target.meaningVi}.`,
            },
          };
        }
      }
    }
  }

  // 3: Order-words from unit example sentence
  if (mod === 3) {
    const sentenceCandidates = guide.vocab.filter((v) => {
      const words = v.exampleEn.replace(/[.!?]+$/, '').trim().split(/\s+/);
      return words.length >= 3 && words.length <= 7 && !v.exampleEn.includes('–');
    });
    if (sentenceCandidates.length > 0) {
      const target = pickRandom(sentenceCandidates, rng);
      const cleanSentence = target.exampleEn.replace(/[.!?]+$/, '').trim();
      const rawWords = cleanSentence.split(/\s+/);
      const q: OrderWordsQuestion = {
        id,
        grade,
        unitId,
        type: 'order-words',
        promptVi: `Sắp xếp các từ sau thành câu đúng: "${target.exampleVi}"`,
        visual: target.emoji,
        audioText: target.exampleEn,
        words: shuffleWithRng(rawWords, rng),
        correctSentence: cleanSentence,
        grammarPattern: guide.grammar[0]?.formula ?? 'Sắp xếp đúng trật tự từ tiếng Anh',
        hint: `Gợi ý bắt đầu bằng "${rawWords[0]}..."`,
        explanation: `Câu đúng là "${cleanSentence}" (${target.exampleVi}).`,
        memoryTip: guide.grammar[0]?.explanationVi ?? 'Đọc nhẩm lại cả câu sau khi xếp xong nhé!',
      };
      return { key: `guide-ow-${unitId}-${cleanSentence}`, q };
    }
  }

  // 5: Multiple-choice (English word -> Vietnamese meaning)
  if (mod === 5) {
    const target = pickRandom(guide.vocab, rng);
    const targetWord = cleanVocabLabel(target.word);
    const distractors = pickDistractors(
      guide.vocab.length >= 4 ? guide.vocab : gradePool,
      (v) => v.meaningVi.toLowerCase() === target.meaningVi.toLowerCase(),
      3,
      rng,
    );
    if (distractors.length >= 3) {
      const { options, correctOptionId } = buildOptions(
        { text: target.meaningVi, visual: target.emoji },
        distractors.map((d) => ({
          text: d.meaningVi,
          visual: d.emoji,
          wrongReason: `"${d.meaningVi}" trong tiếng Anh là "${cleanVocabLabel(d.word)}", còn "${targetWord}" nghĩa là "${target.meaningVi}".`,
        })),
        rng,
      );
      return {
        key: `guide-envi-${unitId}-${targetWord}`,
        q: {
          id,
          grade,
          unitId,
          type: 'multiple-choice',
          promptVi: `Từ "${targetWord}" (${target.phonetic}) có nghĩa là gì?`,
          promptEn: targetWord,
          visual: target.emoji,
          audioText: targetWord,
          hint: `Đọc câu ví dụ: "${target.exampleEn}"`,
          explanation: `"${targetWord}" có nghĩa là "${target.meaningVi}". Ví dụ: ${target.exampleEn}`,
          memoryTip: `Nhớ hình ảnh ${target.emoji} gắn với "${targetWord}"!`,
          options,
          correctOptionId,
        },
      };
    }
  }

  // 6: Listen-choose full example sentence -> Vietnamese meaning
  if (mod === 6) {
    const target = pickRandom(guide.vocab, rng);
    const distractors = pickDistractors(
      guide.vocab.length >= 4 ? guide.vocab : gradePool,
      (v) => v.exampleVi === target.exampleVi,
      3,
      rng,
    );
    if (distractors.length >= 3) {
      const { options, correctOptionId } = buildOptions(
        { text: target.exampleVi, visual: target.emoji },
        distractors.map((d) => ({
          text: d.exampleVi,
          visual: d.emoji,
          wrongReason: `Câu vừa nghe là "${target.exampleEn}" (${target.exampleVi}).`,
        })),
        rng,
      );
      return {
        key: `guide-lcsent-${unitId}-${target.exampleEn}`,
        q: {
          id,
          grade,
          unitId,
          type: 'listen-choose',
          promptVi: 'Nghe câu tiếng Anh và chọn nghĩa tiếng Việt đúng:',
          audioText: target.exampleEn,
          hint: `Trong câu có từ khóa "${cleanVocabLabel(target.word)}" (${target.meaningVi}).`,
          explanation: `Câu vừa nghe là "${target.exampleEn}" — nghĩa là "${target.exampleVi}".`,
          memoryTip: `Nghe kỹ từ khóa chính trong câu để đoán nghĩa thật nhanh!`,
          options,
          correctOptionId,
        },
      };
    }
  }

  // 7: Order-words from grammar examples
  if (mod === 7 && guide.grammar.length > 0) {
    const gramExamples = guide.grammar
      .flatMap((g) => g.examples)
      .filter((ex) => {
        const clean = ex.en.replace(/[.!?]+$/, '').trim();
        const words = clean.split(/\s+/);
        return words.length >= 3 && words.length <= 7 && !clean.includes('–') && !clean.includes('→');
      });
    if (gramExamples.length > 0) {
      const ex = pickRandom(gramExamples, rng);
      const cleanSentence = ex.en.replace(/[.!?]+$/, '').trim();
      const rawWords = cleanSentence.split(/\s+/);
      const q: OrderWordsQuestion = {
        id,
        grade,
        unitId,
        type: 'order-words',
        promptVi: `Áp dụng mẫu câu bài học để ghép câu: "${ex.vi}"`,
        audioText: ex.en,
        words: shuffleWithRng(rawWords, rng),
        correctSentence: cleanSentence,
        grammarPattern: guide.grammar[0].formula,
        hint: `Gợi ý mẫu câu: ${guide.grammar[0].formula}`,
        explanation: `Câu đúng là "${cleanSentence}" (${ex.vi}).`,
        memoryTip: guide.grammar[0].explanationVi,
      };
      return { key: `guide-gram-ow-${unitId}-${cleanSentence}`, q };
    }
  }

  // 4 (and fallback): Match-pairs from unit vocab
  const picked = shuffleWithRng(guide.vocab, rng).slice(0, 4);
  const pairs = picked.map((v, idx) => ({
    id: `p${idx + 1}`,
    left: cleanVocabLabel(v.word),
    leftVisual: v.emoji,
    right: v.meaningVi,
  }));
  return {
    key: `guide-mp-${unitId}-${pairs.map((p) => p.left).sort().join('-')}`,
    q: {
      id,
      grade,
      unitId,
      type: 'match-pairs',
      promptVi: 'Nối từ vựng trong bài với nghĩa tiếng Việt đúng:',
      audioText: pairs.map((p) => p.left).join(', '),
      hint: 'Chạm 1 từ tiếng Anh bên trái rồi chạm nghĩa tương ứng bên phải.',
      explanation: pairs.map((p) => `${p.left} = ${p.right}`).join(', '),
      memoryTip: guide.proTips[0] ?? 'Đọc to từng từ vừa nối để nhớ sâu hơn!',
      pairs,
    },
  };
}

// ---------- IOE Question Generators ----------

function maskWordForIoe(word: string, grade: GradeLevel, rng: () => number): string {
  const chars = word.split('');
  if (chars.length <= 2) return chars.join(' ');
  const targetBlanks = grade <= 2 ? 1 : Math.min(3, Math.max(1, Math.floor(chars.length / 3)));
  const candidateIndices = chars
    .map((_, idx) => idx)
    .filter((idx) => idx > 0 && idx < chars.length - 1);
  const picked = shuffleWithRng(
    candidateIndices.length > 0 ? candidateIndices : [1],
    rng,
  ).slice(0, targetBlanks);
  const blankSet = new Set(picked);
  return chars.map((ch, idx) => (blankSet.has(idx) ? '_' : ch)).join(' ');
}

function genIoeTypeWordQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
  variant: number,
): { q: TypeWordQuestion; key: string } {
  const unitId = `g${grade}-u1`;
  const clozePool = IOE_CLOZE_BANK.filter(
    (item) => grade >= item.minGrade && grade <= item.maxGrade,
  );

  // Grade 5 extra typing: Past simple verbs & Comparatives
  if (grade === 5 && variant % 5 === 2) {
    const pv = pickRandom(PAST_VERBS, rng);
    return {
      key: `ioe-past-type-${pv.base}`,
      q: {
        id,
        grade,
        unitId,
        type: 'type-word',
        promptVi: `Dạng IOE — Gõ dạng Quá khứ đơn của động từ "${pv.base}" (${pv.vi}):`,
        sentenceParts: ['Yesterday, I ', ` ${pv.exampleObj}.`],
        correctWord: pv.past,
        meaningVi: `Hôm qua tôi đã ${pv.vi} ${pv.exampleObjVi}.`,
        audioText: `Yesterday, I ${pv.past} ${pv.exampleObj}.`,
        hint: pv.regular
          ? `Động từ có quy tắc: thêm "-ed" vào "${pv.base}".`
          : `Động từ bất quy tắc của "${pv.base}", bắt đầu bằng "${pv.past[0]}".`,
        explanation: `Quá khứ đơn của "${pv.base}" là "${pv.past}".`,
        memoryTip: 'Thấy "Yesterday" -> chia Quá khứ đơn!',
      },
    };
  }

  if (grade === 5 && variant % 5 === 4) {
    const adj = pickRandom(
      ADJ_COMPARISONS.filter((a) => !a.longAdj),
      rng,
    );
    return {
      key: `ioe-comp-type-${adj.base}`,
      q: {
        id,
        grade,
        unitId,
        type: 'type-word',
        promptVi: `Dạng IOE — Gõ dạng so sánh hơn của tính từ "${adj.base}" (${adj.vi}):`,
        sentenceParts: ['This one is ', ' than that one.'],
        correctWord: adj.comp,
        meaningVi: `Cái này ${adj.vi} hơn cái kia.`,
        audioText: `This one is ${adj.comp} than that one.`,
        hint: `Tính từ ngắn "${adj.base}" thêm "-er" (nhớ gấp đôi phụ âm cuối nếu cần).`,
        explanation: `So sánh hơn của "${adj.base}" là "${adj.comp}".`,
        memoryTip: 'Tính từ ngắn: adj + -er + than.',
      },
    };
  }

  // Alternate between sentence cloze typing and masked-letter word spelling
  if (variant % 2 === 1 && clozePool.length > 0) {
    const item = pickRandom(clozePool, rng);
    return {
      key: `ioe-cloze-${item.before}-${item.answer}`,
      q: {
        id,
        grade,
        unitId,
        type: 'type-word',
        promptVi: 'Dạng IOE — Gõ từ còn thiếu vào chỗ trống:',
        promptEn: item.meaningVi,
        sentenceParts: [item.before, item.after],
        correctWord: item.answer,
        meaningVi: item.meaningVi,
        audioText: `${item.before} ${item.answer} ${item.after}`.trim(),
        hint: item.hint,
        explanation: item.explanationVi,
        memoryTip: item.memoryTip,
      },
    };
  }

  const ioeTopicWords = IOE_VOCAB_LIBRARY.filter((w) => grade >= w.minGrade).map(
    (w) => ({ en: w.en, vi: w.vi, emoji: w.emoji }),
  );
  const wordPool =
    grade >= 4 && variant % 4 === 0
      ? MONTHS_BANK.map((m) => ({ en: m.en, vi: m.vi, emoji: '📅' }))
      : grade <= 2 && variant % 6 === 0
        ? COLORS_BANK.map((c) => ({ en: c.en, vi: c.vi, emoji: c.emoji }))
        : grade <= 3 && variant % 6 === 2
          ? NUMBERS_BANK.filter((n) => n.num >= 1 && n.num <= 20).map((n) => ({
              en: n.en,
              vi: `số ${n.num}`,
              emoji: '🔢',
            }))
          : ioeTopicWords.length > 0 && variant % 3 === 0
            ? ioeTopicWords
            : VOCAB_BANK.map((v) => ({ en: v.en, vi: v.vi, emoji: v.emoji }));

  const chosen = pickRandom(wordPool, rng);
  const masked = maskWordForIoe(chosen.en, grade, rng);
  return {
    key: `ioe-spell-${chosen.en}-${masked}`,
    q: {
      id,
      grade,
      unitId,
      type: 'type-word',
      promptVi: 'Dạng IOE — Điền chữ cái còn thiếu và gõ từ hoàn chỉnh:',
      visual: chosen.emoji,
      maskedWord: masked,
      correctWord: chosen.en,
      meaningVi: chosen.vi,
      audioText: chosen.en,
      hint: `Từ gồm ${chosen.en.length} chữ cái, bắt đầu bằng "${chosen.en[0]}", nghĩa là "${chosen.vi}".`,
      explanation: `Từ đúng là "${chosen.en}" (${chosen.vi}).`,
      memoryTip: `Hãy đọc to "${chosen.en}" 3 lần để nhớ mặt chữ nhé!`,
    },
  };
}

function buildFindErrorFromTemplate(
  id: string,
  grade: GradeLevel,
  template: string,
  errorKey: 'a' | 'b' | 'c' | 'd',
  correction: string,
  explanationVi: string,
  memoryTip: string,
): { q: FindErrorQuestion; key: string } {
  const segments: FindErrorSegment[] = [];
  const options: QuestionOption[] = [];
  const regex = /\{([abcd]):([^}]+)\}/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(template)) !== null) {
    if (match.index > lastIdx) {
      segments.push({ text: template.slice(lastIdx, match.index) });
    }
    const optionId = match[1];
    const wordText = match[2];
    segments.push({ text: wordText, optionId });
    options.push({
      id: optionId,
      text: wordText,
      wrongReason:
        optionId === errorKey
          ? undefined
          : `"${wordText}" đã dùng đúng ngữ pháp trong câu này.`,
    });
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < template.length) {
    segments.push({ text: template.slice(lastIdx) });
  }

  const plainSentence = template.replace(/\{[abcd]:([^}]+)\}/g, '$1');

  return {
    key: `ioe-err-${template}`,
    q: {
      id,
      grade,
      unitId: `g${grade}-u1`,
      type: 'find-error',
      promptVi: 'Dạng IOE — Tìm phần gạch chân bị SAI trong câu sau:',
      segments,
      options,
      correctOptionId: errorKey,
      correction,
      audioText: plainSentence,
      hint: `Hãy kiểm tra kỹ phần (${errorKey.toUpperCase()}) hoặc xem lại thì và số ít/nhiều nhé!`,
      explanation: `${explanationVi} (Sửa: ${correction})`,
      memoryTip,
    },
  };
}

function genIoeFindErrorQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
): { q: FindErrorQuestion; key: string } {
  // 45% procedural error sentences from vocab/numbers/hobbies so pool is huge
  if (rng() < 0.45) {
    const mode = Math.floor(rng() * 3);
    if (mode === 0) {
      const v = pickRandom(VOCAB_BANK, rng);
      const wrongArt = v.article === 'a' ? 'an' : 'a';
      return buildFindErrorFromTemplate(
        id,
        grade,
        `I {a:have} {b:${wrongArt}} {c:${v.en}} {d:here}.`,
        'b',
        `${wrongArt} -> ${v.article}`,
        `Danh từ "${v.en}" dùng mạo từ "${v.article}", không dùng "${wrongArt}".`,
        'U-E-O-A-I đi với "an", còn lại đi với "a".',
      );
    }
    if (mode === 1) {
      const n = pickRandom(
        NUMBERS_BANK.filter((x) => x.num >= 2 && x.num <= 10),
        rng,
      );
      const v = pickRandom(VOCAB_BANK, rng);
      return buildFindErrorFromTemplate(
        id,
        grade,
        `{a:There} {b:is} {c:${n.en}} {d:${v.plural}} on the table.`,
        'b',
        'is -> are',
        `"${n.en} ${v.plural}" (${n.num} ${v.vi}) là số nhiều nên dùng "There are".`,
        'There is (1 vật) | There are (2 vật trở lên).',
      );
    }
    if (grade >= 4) {
      const h = pickRandom(HOBBY_VERBS, rng);
      const subj = pickRandom(
        SUBJECT_PRONOUNS.filter((s) => s.en === 'I' || s.en === 'They' || s.en === 'We'),
        rng,
      );
      return buildFindErrorFromTemplate(
        id,
        grade,
        `{a:${subj.en}} {b:like} {c:${h.base}} in {d:free} time.`,
        'c',
        `${h.base} -> ${h.ing}`,
        `Sau "like" khi nói về sở thích ta dùng V-ing: "${h.ing}".`,
        'like + V-ing (thích làm gì).',
      );
    }
  }

  const pool = IOE_FIND_ERROR_BANK.filter(
    (item) => grade >= item.minGrade && grade <= item.maxGrade,
  );
  const item = pickRandom(pool.length > 0 ? pool : IOE_FIND_ERROR_BANK, rng);

  return buildFindErrorFromTemplate(
    id,
    grade,
    item.template,
    item.errorKey,
    item.correction,
    item.explanationVi,
    item.memoryTip,
  );
}

const CATEGORY_LABELS_VI: Record<string, string> = {
  animal: 'động vật',
  school: 'đồ dùng học tập',
  food: 'đồ ăn/uống',
  fruit: 'trái cây',
  body: 'bộ phận cơ thể',
  toy: 'đồ chơi',
  nature: 'thiên nhiên',
  family: 'gia đình',
  job: 'nghề nghiệp',
  subject: 'môn học',
  transport: 'phương tiện giao thông',
  weather: 'thời tiết',
  season: 'các mùa',
  country: 'quốc gia',
  health: 'bệnh/sức khỏe',
  day: 'thứ trong tuần',
};

function genIoeOddOneOutQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
): { q: MultipleChoiceQuestion; key: string } {
  const combinedPool = [
    ...VOCAB_BANK.map((v) => ({
      en: v.en,
      vi: v.vi,
      emoji: v.emoji,
      category: v.category as string,
    })),
    ...IOE_VOCAB_LIBRARY.filter((w) => grade >= w.minGrade).map((w) => ({
      en: w.en,
      vi: w.vi,
      emoji: w.emoji,
      category: w.topic as string,
    })),
  ];

  const availableCategories = Object.keys(CATEGORY_LABELS_VI).filter(
    (cat) => combinedPool.filter((v) => v.category === cat).length >= 3,
  );
  const mainCat = pickRandom(availableCategories, rng);
  const mainPool = combinedPool.filter((v) => v.category === mainCat);
  const otherPool = combinedPool.filter((v) => v.category !== mainCat);

  const sameThree = shuffleWithRng(mainPool, rng).slice(0, 3);
  const oddOne = pickRandom(otherPool, rng);

  const { options, correctOptionId } = buildOptions(
    { text: oddOne.en, visual: oddOne.emoji },
    sameThree.map((item) => ({
      text: item.en,
      visual: item.emoji,
      wrongReason: `"${item.en}" (${item.vi}) thuộc nhóm ${CATEGORY_LABELS_VI[mainCat]}.`,
    })),
    rng,
  );

  return {
    key: `ioe-odd-${mainCat}-${oddOne.en}-${sameThree.map((x) => x.en).sort().join('-')}`,
    q: {
      id,
      grade,
      unitId: `g${grade}-u1`,
      type: 'multiple-choice',
      promptVi: 'Dạng IOE — Chọn từ KHÁC LOẠI với các từ còn lại (Odd One Out):',
      audioText: options.map((o) => o.text).join(', '),
      options,
      correctOptionId,
      hint: `3 từ thuộc cùng nhóm "${CATEGORY_LABELS_VI[mainCat]}", tìm 1 từ không thuộc nhóm này.`,
      explanation: `"${oddOne.en}" (${oddOne.vi}) thuộc nhóm ${CATEGORY_LABELS_VI[oddOne.category]}, còn lại thuộc nhóm ${CATEGORY_LABELS_VI[mainCat]}.`,
      memoryTip: 'Phân loại từ theo chủ đề giúp giải nhanh dạng Odd One Out trong IOE!',
    },
  };
}

function genIoeTrueFalseQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
): { q: MultipleChoiceQuestion; key: string } {
  const shown = pickRandom(VOCAB_BANK, rng);
  const isTrue = rng() >= 0.5;
  const statementItem = isTrue
    ? shown
    : pickRandom(
        VOCAB_BANK.filter((v) => v.en !== shown.en),
        rng,
      );

  const statement = `This is ${statementItem.article} ${statementItem.en}.`;
  const trueOpt = { text: 'True (Đúng)', visual: '✅' };
  const falseOpt = { text: 'False (Sai)', visual: '❌' };

  const options: QuestionOption[] = [
    {
      id: 'a',
      ...trueOpt,
      wrongReason: isTrue
        ? undefined
        : `Hình là "${shown.en}" (${shown.vi}), không phải "${statementItem.en}".`,
    },
    {
      id: 'b',
      ...falseOpt,
      wrongReason: !isTrue
        ? undefined
        : `Hình đúng là "${shown.en}" (${shown.vi}) nên câu này Đúng!`,
    },
  ];

  return {
    key: `ioe-tf-${shown.en}-${statementItem.en}`,
    q: {
      id,
      grade,
      unitId: `g${grade}-u1`,
      type: 'multiple-choice',
      promptVi: 'Dạng IOE — Nhìn hình và chọn Đúng (True) hay Sai (False):',
      promptEn: statement,
      visual: shown.emoji,
      audioText: statement,
      options,
      correctOptionId: isTrue ? 'a' : 'b',
      hint: `Hình vẽ là "${shown.vi}". Câu mô tả nói là "${statementItem.en}" (${statementItem.vi}).`,
      explanation: isTrue
        ? `Đúng! Hình vẽ là ${shown.en} (${shown.vi}).`
        : `Sai! Hình vẽ là ${shown.en} (${shown.vi}), không phải ${statementItem.en} (${statementItem.vi}).`,
      memoryTip: 'Nhìn kỹ hình và đối chiếu với danh từ trong câu nhé!',
    },
  };
}

function genIoePronunciationQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
): { q: MultipleChoiceQuestion; key: string } {
  const pool = IOE_PRONUNCIATION_BANK.filter(
    (item) => grade >= item.minGrade && grade <= item.maxGrade,
  );
  const item = pickRandom(pool.length > 0 ? pool : IOE_PRONUNCIATION_BANK, rng);

  const { options, correctOptionId } = buildOptions(
    { text: `${item.oddWord.underlined}` },
    item.sameWords.map((w) => ({
      text: `${w.underlined}`,
      wrongReason: `"${w.word}" phát âm là ${w.sound}, giống với 2 từ còn lại.`,
    })),
    rng,
  );

  return {
    key: `ioe-pron-${item.oddWord.word}-${item.targetSoundDesc}`,
    q: {
      id,
      grade,
      unitId: `g${grade}-u1`,
      type: 'multiple-choice',
      promptVi: `Dạng IOE — Chọn từ có phần trong ngoặc [ ] phát âm KHÁC (${item.targetSoundDesc}):`,
      audioText: options.map((o) => o.text.replace(/[[\]]/g, '')).join(', '),
      options,
      correctOptionId,
      hint: `Hãy bấm nghe và chú ý âm ${item.targetSoundDesc} của từng từ.`,
      explanation: item.explanationVi,
      memoryTip: item.memoryTip,
    },
  };
}

function genIoeReadingQuestion(
  id: string,
  grade: GradeLevel,
  rng: () => number,
): { q: MultipleChoiceQuestion; key: string } {
  const pool = IOE_READING_BANK.filter(
    (item) => grade >= item.minGrade && grade <= item.maxGrade,
  );
  const item = pickRandom(pool.length > 0 ? pool : IOE_READING_BANK, rng);

  const { options, correctOptionId } = buildOptions(
    { text: item.correct },
    item.distractors.map((d) => ({
      text: d,
      wrongReason: 'Không khớp với thông tin trong đoạn văn.',
    })),
    rng,
  );

  return {
    key: `ioe-read-${item.questionEn}`,
    q: {
      id,
      grade,
      unitId: `g${grade}-u1`,
      type: 'multiple-choice',
      promptVi: `Dạng IOE Đọc hiểu — ${item.questionEn}`,
      promptEn: item.passage,
      audioText: `${item.passage} ${item.questionEn}`,
      options,
      correctOptionId,
      hint: 'Đọc kỹ đoạn văn và tìm từ khóa trùng với câu hỏi.',
      explanation: item.explanationVi,
      memoryTip: item.memoryTip,
    },
  };
}

/**
 * Generates an IOE-style practice or mock exam set for `grade`, either focused
 * on a specific IOE skill category or mixing all IOE formats.
 */
export function generateIoePracticeQuestions(
  grade: GradeLevel,
  category: IoeSkillCategory = 'all',
  count = 20,
  seed = Date.now(),
): Question[] {
  const rng = createRng(seed);
  const selected: Question[] = [];
  const seenKeys = new Set<string>();

  const gradeGenFn =
    grade === 1
      ? genGrade1Question
      : grade === 2
        ? genGrade2Question
        : grade === 3
          ? genGrade3Question
          : grade === 4
            ? genGrade4Question
            : genGrade5Question;

  let attempt = 0;
  const maxAttempts = count * 30;

  while (selected.length < count && attempt < maxAttempts) {
    const id = `ioe-g${grade}-${category}-${seed}-${attempt}`;
    let generated: { q: Question; key: string };

    if (category === 'type-word') {
      generated = genIoeTypeWordQuestion(id, grade, rng, attempt);
    } else if (category === 'find-error') {
      generated = genIoeFindErrorQuestion(id, grade, rng);
    } else if (category === 'odd-one-out') {
      generated = genIoeOddOneOutQuestion(id, grade, rng);
    } else if (category === 'true-false') {
      generated = genIoeTrueFalseQuestion(id, grade, rng);
    } else if (category === 'pronunciation') {
      generated = genIoePronunciationQuestion(id, grade, rng);
    } else if (category === 'reading') {
      generated = genIoeReadingQuestion(id, grade, rng);
    } else if (category === 'order-words') {
      // Pick order-words from grade generator or retry
      const candidate = gradeGenFn(id, rng, attempt);
      if (candidate.q.type === 'order-words') {
        generated = candidate;
      } else {
        attempt += 1;
        continue;
      }
    } else {
      // 'all' — balanced mix of all IOE formats
      const slot = attempt % 7;
      if (slot === 0) {
        generated = genIoeTypeWordQuestion(id, grade, rng, attempt);
      } else if (slot === 1) {
        generated = genIoeFindErrorQuestion(id, grade, rng);
      } else if (slot === 2) {
        generated = genIoeOddOneOutQuestion(id, grade, rng);
      } else if (slot === 3) {
        generated = genIoeTrueFalseQuestion(id, grade, rng);
      } else if (slot === 4) {
        generated = genIoePronunciationQuestion(id, grade, rng);
      } else if (slot === 5) {
        generated = genIoeReadingQuestion(id, grade, rng);
      } else {
        generated = gradeGenFn(id, rng, attempt);
      }
    }

    attempt += 1;
    if (!seenKeys.has(generated.key)) {
      seenKeys.add(generated.key);
      selected.push(generated.q);
    }
  }

  // Fallback fill if curated banks for a narrow single category are smaller than count
  let fallbackAttempt = 0;
  while (selected.length < count && fallbackAttempt < count * 20) {
    const id = `ioe-fb-g${grade}-${seed}-${fallbackAttempt}`;
    const generated =
      fallbackAttempt % 2 === 0
        ? genIoeTypeWordQuestion(id, grade, rng, fallbackAttempt)
        : genIoeOddOneOutQuestion(id, grade, rng);
    fallbackAttempt += 1;
    if (!seenKeys.has(generated.key)) {
      seenKeys.add(generated.key);
      selected.push(generated.q);
    }
  }

  return shuffleWithRng(selected, rng);
}

/**
 * Generates an exam set of `count` unique questions for `grade`, starting from
 * the curated static curriculum questions and expanding from both unit guides
 * and the 15,000+ procedural pool with balanced question types (including IOE formats).
 */
export function generateExamQuestions(
  grade: GradeLevel,
  count: number,
  seed = Date.now(),
): Question[] {
  const rng = createRng(seed);
  const staticForGrade = shuffleWithRng(
    QUESTIONS.filter((q) => q.grade === grade),
    rng,
  );

  const selected: Question[] = staticForGrade.slice(0, count);
  const seenKeys = new Set<string>(selected.map((q) => q.id));
  const gradeUnits = getUnitsByGrade(grade);

  const genFn =
    grade === 1
      ? genGrade1Question
      : grade === 2
        ? genGrade2Question
        : grade === 3
          ? genGrade3Question
          : grade === 4
            ? genGrade4Question
            : genGrade5Question;

  let attempt = 0;
  const maxAttempts = count * 25;

  while (selected.length < count && attempt < maxAttempts) {
    const id = `gen-g${grade}-${seed}-${attempt}`;
    // Mix unit-guide questions, IOE formats, and procedural pool
    let generated: { q: Question; key: string } | null = null;
    if (attempt % 4 === 0) {
      const ioeSlot = Math.floor(attempt / 4) % 4;
      if (ioeSlot === 0) {
        generated = genIoeTypeWordQuestion(id, grade, rng, attempt);
      } else if (ioeSlot === 1) {
        generated = genIoeFindErrorQuestion(id, grade, rng);
      } else if (ioeSlot === 2) {
        generated = genIoeOddOneOutQuestion(id, grade, rng);
      } else {
        generated = genIoeTrueFalseQuestion(id, grade, rng);
      }
    } else if (attempt % 3 === 0 && gradeUnits.length > 0) {
      const targetUnit = gradeUnits[attempt % gradeUnits.length];
      generated = genUnitGuideQuestion(id, grade, targetUnit.id, rng, attempt);
    }
    if (!generated) {
      generated = genFn(id, rng, attempt);
    }
    attempt += 1;
    if (!seenKeys.has(generated.key)) {
      seenKeys.add(generated.key);
      selected.push(generated.q);
    }
  }

  return shuffleWithRng(selected, rng);
}

/**
 * Builds a rich 12-question practice session for a specific Unit by combining
 * its 6 curated questions with 6 freshly generated topic-aligned questions
 * across all 5 question types.
 */
export function generateUnitPracticeQuestions(
  unit: Unit,
  targetCount = 20,
  seed = Date.now(),
): Question[] {
  const rng = createRng(seed);
  const curated = QUESTIONS.filter((q) => q.unitId === unit.id);
  const selected: Question[] = [...curated];
  const seenKeys = new Set<string>(selected.map((q) => q.id));

  const genFn =
    unit.grade === 1
      ? genGrade1Question
      : unit.grade === 2
        ? genGrade2Question
        : unit.grade === 3
          ? genGrade3Question
          : unit.grade === 4
            ? genGrade4Question
            : genGrade5Question;

  let attempt = 0;
  const maxAttempts = targetCount * 25;

  while (selected.length < targetCount && attempt < maxAttempts) {
    const id = `gen-${unit.id}-${seed}-${attempt}`;
    const guideResult =
      attempt < targetCount * 2
        ? genUnitGuideQuestion(id, unit.grade, unit.id, rng, attempt)
        : null;
    const { q, key } = guideResult ?? genFn(id, rng, attempt);
    attempt += 1;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      selected.push({ ...q, unitId: unit.id });
    }
  }

  return selected;
}
