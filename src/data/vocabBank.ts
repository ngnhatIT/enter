export interface VocabItem {
  en: string;
  vi: string;
  emoji: string;
  article: 'a' | 'an';
  plural: string;
  category:
    | 'animal'
    | 'school'
    | 'food'
    | 'fruit'
    | 'body'
    | 'toy'
    | 'nature'
    | 'family'
    | 'job';
}

export interface ColorItem {
  en: string;
  vi: string;
  emoji: string;
}

export interface PhonicsWord {
  letter: string;
  word: string;
  vi: string;
  emoji: string;
}

export interface SubjectPronoun {
  en: string;
  vi: string;
  be: 'am' | 'is' | 'are';
  doAux: 'do' | 'does';
  verbSuffix: boolean;
  possessive: string;
}

export interface HobbyVerb {
  base: string;
  ing: string;
  vi: string;
  emoji: string;
}

export interface PastVerb {
  base: string;
  past: string;
  vi: string;
  regular: boolean;
  exampleObj: string;
  exampleObjVi: string;
}

export interface AdjComparison {
  base: string;
  comp: string;
  sup: string;
  vi: string;
  longAdj: boolean;
}

export const PHONICS_BANK: PhonicsWord[] = [
  { letter: 'A', word: 'Apple', vi: 'quả táo', emoji: '🍎' },
  { letter: 'A', word: 'Ant', vi: 'con kiến', emoji: '🐜' },
  { letter: 'B', word: 'Ball', vi: 'quả bóng', emoji: '⚽' },
  { letter: 'B', word: 'Bear', vi: 'con gấu', emoji: '🐻' },
  { letter: 'C', word: 'Cat', vi: 'con mèo', emoji: '🐱' },
  { letter: 'C', word: 'Car', vi: 'xe ô tô', emoji: '🚗' },
  { letter: 'D', word: 'Dog', vi: 'con chó', emoji: '🐶' },
  { letter: 'D', word: 'Duck', vi: 'con vịt', emoji: '🦆' },
  { letter: 'E', word: 'Egg', vi: 'quả trứng', emoji: '🥚' },
  { letter: 'E', word: 'Elephant', vi: 'con voi', emoji: '🐘' },
  { letter: 'F', word: 'Fish', vi: 'con cá', emoji: '🐟' },
  { letter: 'F', word: 'Frog', vi: 'con ếch', emoji: '🐸' },
  { letter: 'G', word: 'Goat', vi: 'con dê', emoji: '🐐' },
  { letter: 'H', word: 'Hat', vi: 'cái mũ', emoji: '👒' },
  { letter: 'H', word: 'Horse', vi: 'con ngựa', emoji: '🐴' },
  { letter: 'I', word: 'Ice cream', vi: 'kem', emoji: '🍦' },
  { letter: 'J', word: 'Juice', vi: 'nước ép', emoji: '🧃' },
  { letter: 'K', word: 'Kite', vi: 'con diều', emoji: '🪁' },
  { letter: 'L', word: 'Lion', vi: 'sư tử', emoji: '🦁' },
  { letter: 'M', word: 'Monkey', vi: 'con khỉ', emoji: '🐒' },
  { letter: 'N', word: 'Nest', vi: 'tổ chim', emoji: '🪺' },
  { letter: 'O', word: 'Orange', vi: 'quả cam', emoji: '🍊' },
  { letter: 'P', word: 'Pen', vi: 'cái bút mực', emoji: '🖊️' },
  { letter: 'Q', word: 'Queen', vi: 'nữ hoàng', emoji: '👑' },
  { letter: 'R', word: 'Rabbit', vi: 'con thỏ', emoji: '🐰' },
  { letter: 'S', word: 'Sun', vi: 'mặt trời', emoji: '☀️' },
  { letter: 'T', word: 'Tiger', vi: 'con hổ', emoji: '🐯' },
  { letter: 'U', word: 'Umbrella', vi: 'cái ô', emoji: '☂️' },
  { letter: 'V', word: 'Violin', vi: 'đàn vĩ cầm', emoji: '🎻' },
  { letter: 'W', word: 'Whale', vi: 'cá voi', emoji: '🐋' },
  { letter: 'Z', word: 'Zebra', vi: 'ngựa vằn', emoji: '🦓' },
];

export const COLORS_BANK: ColorItem[] = [
  { en: 'red', vi: 'màu đỏ', emoji: '🔴' },
  { en: 'blue', vi: 'màu xanh dương', emoji: '🔵' },
  { en: 'green', vi: 'màu xanh lá', emoji: '🟢' },
  { en: 'yellow', vi: 'màu vàng', emoji: '🟡' },
  { en: 'orange', vi: 'màu cam', emoji: '🟠' },
  { en: 'purple', vi: 'màu tím', emoji: '🟣' },
  { en: 'pink', vi: 'màu hồng', emoji: '🩷' },
  { en: 'black', vi: 'màu đen', emoji: '⚫' },
  { en: 'white', vi: 'màu trắng', emoji: '⚪' },
  { en: 'brown', vi: 'màu nâu', emoji: '🟤' },
];

export const NUMBERS_BANK: { num: number; en: string; vi: string }[] = [
  { num: 1, en: 'one', vi: 'một' },
  { num: 2, en: 'two', vi: 'hai' },
  { num: 3, en: 'three', vi: 'ba' },
  { num: 4, en: 'four', vi: 'bốn' },
  { num: 5, en: 'five', vi: 'năm' },
  { num: 6, en: 'six', vi: 'sáu' },
  { num: 7, en: 'seven', vi: 'bảy' },
  { num: 8, en: 'eight', vi: 'tám' },
  { num: 9, en: 'nine', vi: 'chín' },
  { num: 10, en: 'ten', vi: 'mười' },
  { num: 11, en: 'eleven', vi: 'mười một' },
  { num: 12, en: 'twelve', vi: 'mười hai' },
  { num: 13, en: 'thirteen', vi: 'mười ba' },
  { num: 14, en: 'fourteen', vi: 'mười bốn' },
  { num: 15, en: 'fifteen', vi: 'mười lăm' },
  { num: 16, en: 'sixteen', vi: 'mười sáu' },
  { num: 17, en: 'seventeen', vi: 'mười bảy' },
  { num: 18, en: 'eighteen', vi: 'mười tám' },
  { num: 19, en: 'nineteen', vi: 'mười chín' },
  { num: 20, en: 'twenty', vi: 'hai mươi' },
];

export const VOCAB_BANK: VocabItem[] = [
  // Animals
  { en: 'cat', vi: 'con mèo', emoji: '🐱', article: 'a', plural: 'cats', category: 'animal' },
  { en: 'dog', vi: 'con chó', emoji: '🐶', article: 'a', plural: 'dogs', category: 'animal' },
  { en: 'bird', vi: 'con chim', emoji: '🐦', article: 'a', plural: 'birds', category: 'animal' },
  { en: 'duck', vi: 'con vịt', emoji: '🦆', article: 'a', plural: 'ducks', category: 'animal' },
  { en: 'elephant', vi: 'con voi', emoji: '🐘', article: 'an', plural: 'elephants', category: 'animal' },
  { en: 'monkey', vi: 'con khỉ', emoji: '🐒', article: 'a', plural: 'monkeys', category: 'animal' },
  { en: 'tiger', vi: 'con hổ', emoji: '🐯', article: 'a', plural: 'tigers', category: 'animal' },
  { en: 'rabbit', vi: 'con thỏ', emoji: '🐰', article: 'a', plural: 'rabbits', category: 'animal' },
  { en: 'frog', vi: 'con ếch', emoji: '🐸', article: 'a', plural: 'frogs', category: 'animal' },
  { en: 'bear', vi: 'con gấu', emoji: '🐻', article: 'a', plural: 'bears', category: 'animal' },
  // School
  { en: 'book', vi: 'quyển sách', emoji: '📘', article: 'a', plural: 'books', category: 'school' },
  { en: 'pen', vi: 'cái bút mực', emoji: '🖊️', article: 'a', plural: 'pens', category: 'school' },
  { en: 'pencil', vi: 'cái bút chì', emoji: '✏️', article: 'a', plural: 'pencils', category: 'school' },
  { en: 'ruler', vi: 'cái thước kẻ', emoji: '📏', article: 'a', plural: 'rulers', category: 'school' },
  { en: 'eraser', vi: 'cục tẩy', emoji: '🧽', article: 'an', plural: 'erasers', category: 'school' },
  { en: 'school bag', vi: 'cặp sách', emoji: '🎒', article: 'a', plural: 'school bags', category: 'school' },
  { en: 'notebook', vi: 'quyển vở', emoji: '📓', article: 'a', plural: 'notebooks', category: 'school' },
  { en: 'desk', vi: 'cái bàn học', emoji: '🪑', article: 'a', plural: 'desks', category: 'school' },
  // Food & Fruit
  { en: 'apple', vi: 'quả táo', emoji: '🍎', article: 'an', plural: 'apples', category: 'fruit' },
  { en: 'orange', vi: 'quả cam', emoji: '🍊', article: 'an', plural: 'oranges', category: 'fruit' },
  { en: 'banana', vi: 'quả chuối', emoji: '🍌', article: 'a', plural: 'bananas', category: 'fruit' },
  { en: 'egg', vi: 'quả trứng', emoji: '🥚', article: 'an', plural: 'eggs', category: 'food' },
  { en: 'cake', vi: 'cái bánh ngọt', emoji: '🍰', article: 'a', plural: 'cakes', category: 'food' },
  { en: 'pizza', vi: 'bánh pizza', emoji: '🍕', article: 'a', plural: 'pizzas', category: 'food' },
  { en: 'sandwich', vi: 'bánh mì kẹp', emoji: '🥪', article: 'a', plural: 'sandwiches', category: 'food' },
  { en: 'ice cream', vi: 'que kem', emoji: '🍦', article: 'an', plural: 'ice creams', category: 'food' },
  // Toys & Nature & Body
  { en: 'ball', vi: 'quả bóng', emoji: '⚽', article: 'a', plural: 'balls', category: 'toy' },
  { en: 'kite', vi: 'con diều', emoji: '🪁', article: 'a', plural: 'kites', category: 'toy' },
  { en: 'car', vi: 'xe ô tô', emoji: '🚗', article: 'a', plural: 'cars', category: 'toy' },
  { en: 'umbrella', vi: 'cái ô', emoji: '☂️', article: 'an', plural: 'umbrellas', category: 'nature' },
  { en: 'hat', vi: 'cái mũ', emoji: '👒', article: 'a', plural: 'hats', category: 'toy' },
  { en: 'eye', vi: 'mắt', emoji: '👁️', article: 'an', plural: 'eyes', category: 'body' },
  { en: 'ear', vi: 'tai', emoji: '👂', article: 'an', plural: 'ears', category: 'body' },
  { en: 'hand', vi: 'bàn tay', emoji: '✋', article: 'a', plural: 'hands', category: 'body' },
  { en: 'nose', vi: 'mũi', emoji: '👃', article: 'a', plural: 'noses', category: 'body' },
  // Family & Jobs
  { en: 'mother', vi: 'mẹ', emoji: '👩', article: 'a', plural: 'mothers', category: 'family' },
  { en: 'father', vi: 'bố', emoji: '👨', article: 'a', plural: 'fathers', category: 'family' },
  { en: 'sister', vi: 'chị/em gái', emoji: '👧', article: 'a', plural: 'sisters', category: 'family' },
  { en: 'brother', vi: 'anh/em trai', emoji: '👦', article: 'a', plural: 'brothers', category: 'family' },
  { en: 'teacher', vi: 'giáo viên', emoji: '👩‍🏫', article: 'a', plural: 'teachers', category: 'job' },
  { en: 'doctor', vi: 'bác sĩ', emoji: '👨‍⚕️', article: 'a', plural: 'doctors', category: 'job' },
  { en: 'nurse', vi: 'y tá', emoji: '👩‍⚕️', article: 'a', plural: 'nurses', category: 'job' },
  { en: 'farmer', vi: 'nông dân', emoji: '🧑‍🌾', article: 'a', plural: 'farmers', category: 'job' },
];

export const SUBJECT_PRONOUNS: SubjectPronoun[] = [
  { en: 'I', vi: 'tôi / mình', be: 'am', doAux: 'do', verbSuffix: false, possessive: 'my' },
  { en: 'You', vi: 'bạn', be: 'are', doAux: 'do', verbSuffix: false, possessive: 'your' },
  { en: 'We', vi: 'chúng ta', be: 'are', doAux: 'do', verbSuffix: false, possessive: 'our' },
  { en: 'They', vi: 'họ', be: 'are', doAux: 'do', verbSuffix: false, possessive: 'their' },
  { en: 'He', vi: 'anh ấy', be: 'is', doAux: 'does', verbSuffix: true, possessive: 'his' },
  { en: 'She', vi: 'cô ấy', be: 'is', doAux: 'does', verbSuffix: true, possessive: 'her' },
  { en: 'It', vi: 'nó', be: 'is', doAux: 'does', verbSuffix: true, possessive: 'its' },
  { en: 'Nam', vi: 'bạn Nam', be: 'is', doAux: 'does', verbSuffix: true, possessive: 'his' },
  { en: 'Lan', vi: 'bạn Lan', be: 'is', doAux: 'does', verbSuffix: true, possessive: 'her' },
  { en: 'My friends', vi: 'các bạn của tôi', be: 'are', doAux: 'do', verbSuffix: false, possessive: 'their' },
];

export const HOBBY_VERBS: HobbyVerb[] = [
  { base: 'swim', ing: 'swimming', vi: 'bơi lội', emoji: '🏊' },
  { base: 'read', ing: 'reading', vi: 'đọc sách', emoji: '📖' },
  { base: 'draw', ing: 'drawing', vi: 'vẽ tranh', emoji: '🎨' },
  { base: 'sing', ing: 'singing', vi: 'ca hát', emoji: '🎤' },
  { base: 'dance', ing: 'dancing', vi: 'nhảy múa', emoji: '💃' },
  { base: 'cook', ing: 'cooking', vi: 'nấu ăn', emoji: '🍳' },
  { base: 'run', ing: 'running', vi: 'chạy bộ', emoji: '🏃' },
  { base: 'cycle', ing: 'cycling', vi: 'đạp xe', emoji: '🚴' },
  { base: 'play football', ing: 'playing football', vi: 'đá bóng', emoji: '⚽' },
  { base: 'listen to music', ing: 'listening to music', vi: 'nghe nhạc', emoji: '🎧' },
];

export const PAST_VERBS: PastVerb[] = [
  { base: 'go', past: 'went', vi: 'đi', regular: false, exampleObj: 'to school', exampleObjVi: 'đến trường' },
  { base: 'play', past: 'played', vi: 'chơi', regular: true, exampleObj: 'badminton', exampleObjVi: 'cầu lông' },
  { base: 'visit', past: 'visited', vi: 'thăm', regular: true, exampleObj: 'grandparents', exampleObjVi: 'ông bà' },
  { base: 'watch', past: 'watched', vi: 'xem', regular: true, exampleObj: 'TV', exampleObjVi: 'tivi' },
  { base: 'eat', past: 'ate', vi: 'ăn', regular: false, exampleObj: 'an apple', exampleObjVi: 'một quả táo' },
  { base: 'see', past: 'saw', vi: 'nhìn thấy', regular: false, exampleObj: 'a lion', exampleObjVi: 'một con sư tử' },
  { base: 'buy', past: 'bought', vi: 'mua', regular: false, exampleObj: 'a new book', exampleObjVi: 'một quyển sách mới' },
  { base: 'clean', past: 'cleaned', vi: 'dọn dẹp', regular: true, exampleObj: 'the room', exampleObjVi: 'phòng' },
  { base: 'do', past: 'did', vi: 'làm', regular: false, exampleObj: 'homework', exampleObjVi: 'bài tập về nhà' },
  { base: 'write', past: 'wrote', vi: 'viết', regular: false, exampleObj: 'a letter', exampleObjVi: 'một bức thư' },
];

export const ADJ_COMPARISONS: AdjComparison[] = [
  { base: 'tall', comp: 'taller', sup: 'tallest', vi: 'cao', longAdj: false },
  { base: 'short', comp: 'shorter', sup: 'shortest', vi: 'thấp / ngắn', longAdj: false },
  { base: 'big', comp: 'bigger', sup: 'biggest', vi: 'to lớn', longAdj: false },
  { base: 'small', comp: 'smaller', sup: 'smallest', vi: 'nhỏ bé', longAdj: false },
  { base: 'fast', comp: 'faster', sup: 'fastest', vi: 'nhanh', longAdj: false },
  { base: 'hot', comp: 'hotter', sup: 'hottest', vi: 'nóng', longAdj: false },
  { base: 'cold', comp: 'colder', sup: 'coldest', vi: 'lạnh', longAdj: false },
  { base: 'good', comp: 'better', sup: 'best', vi: 'tốt / giỏi', longAdj: false },
  { base: 'beautiful', comp: 'more beautiful', sup: 'most beautiful', vi: 'xinh đẹp', longAdj: true },
  { base: 'interesting', comp: 'more interesting', sup: 'most interesting', vi: 'thú vị', longAdj: true },
];

export const MONTHS_BANK: { en: string; vi: string; order: number }[] = [
  { en: 'January', vi: 'Tháng 1', order: 1 },
  { en: 'February', vi: 'Tháng 2', order: 2 },
  { en: 'March', vi: 'Tháng 3', order: 3 },
  { en: 'April', vi: 'Tháng 4', order: 4 },
  { en: 'May', vi: 'Tháng 5', order: 5 },
  { en: 'June', vi: 'Tháng 6', order: 6 },
  { en: 'July', vi: 'Tháng 7', order: 7 },
  { en: 'August', vi: 'Tháng 8', order: 8 },
  { en: 'September', vi: 'Tháng 9', order: 9 },
  { en: 'October', vi: 'Tháng 10', order: 10 },
  { en: 'November', vi: 'Tháng 11', order: 11 },
  { en: 'December', vi: 'Tháng 12', order: 12 },
];
