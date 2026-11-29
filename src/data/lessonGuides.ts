import type { LessonGuide } from '../types/curriculum';

export const LESSON_GUIDES: LessonGuide[] = [
  // ================= GRADE 1 =================
  {
    unitId: 'g1-u1',
    objectivesVi: [
      'Nhận biết mặt chữ cái A–Z và âm đầu quen thuộc.',
      'Đọc đúng và nhớ nghĩa 6 từ vựng khởi đầu phổ biến.',
    ],
    vocab: [
      { word: 'Apple', phonetic: '/ˈæp.əl/', meaningVi: 'quả táo', emoji: '🍎', exampleEn: 'A is for apple.', exampleVi: 'Chữ A là quả táo.' },
      { word: 'Ball', phonetic: '/bɔːl/', meaningVi: 'quả bóng', emoji: '⚽', exampleEn: 'I have a ball.', exampleVi: 'Mình có một quả bóng.' },
      { word: 'Cat', phonetic: '/kæt/', meaningVi: 'con mèo', emoji: '🐱', exampleEn: 'The cat is cute.', exampleVi: 'Chú mèo thật dễ thương.' },
      { word: 'Dog', phonetic: '/dɒɡ/', meaningVi: 'con chó', emoji: '🐶', exampleEn: 'It is a dog.', exampleVi: 'Đó là một chú chó.' },
      { word: 'Elephant', phonetic: '/ˈel.ɪ.fənt/', meaningVi: 'con voi', emoji: '🐘', exampleEn: 'An elephant is big.', exampleVi: 'Con voi rất to lớn.' },
      { word: 'Fish', phonetic: '/fɪʃ/', meaningVi: 'con cá', emoji: '🐟', exampleEn: 'Fish can swim.', exampleVi: 'Cá biết bơi.' },
    ],
    grammar: [
      {
        titleVi: 'Ghép chữ cái với từ vựng (Phonics)',
        formula: '[Chữ cái] + is for + [Từ bắt đầu bằng chữ cái đó]',
        explanationVi: 'Dùng để tập đọc âm đầu của từ khi mới làm quen tiếng Anh.',
        examples: [
          { en: 'A is for Apple.', vi: 'A dành cho quả táo.' },
          { en: 'B is for Ball.', vi: 'B dành cho quả bóng.' },
        ],
      },
    ],
    proTips: [
      'Đọc to âm đầu: /æ/ trong Apple, /b/ trong Ball, /k/ trong Cat.',
      'Phân biệt âm /b/ (Ball) và /d/ (Dog) khi nhìn mặt chữ.',
    ],
  },
  {
    unitId: 'g1-u2',
    objectivesVi: [
      'Gọi tên chuẩn các màu sắc cơ bản quanh bé.',
      'Nói được màu sắc của một đồ vật bất kỳ.',
    ],
    vocab: [
      { word: 'Red', phonetic: '/red/', meaningVi: 'màu đỏ', emoji: '🔴', exampleEn: 'It is a red apple.', exampleVi: 'Đó là một quả táo đỏ.' },
      { word: 'Blue', phonetic: '/bluː/', meaningVi: 'màu xanh dương', emoji: '🔵', exampleEn: 'The sky is blue.', exampleVi: 'Bầu trời màu xanh dương.' },
      { word: 'Green', phonetic: '/ɡriːn/', meaningVi: 'màu xanh lá', emoji: '🟢', exampleEn: 'I like green trees.', exampleVi: 'Mình thích cây xanh lá.' },
      { word: 'Yellow', phonetic: '/ˈjel.əʊ/', meaningVi: 'màu vàng', emoji: '🟡', exampleEn: 'The sun is yellow.', exampleVi: 'Mặt trời màu vàng.' },
      { word: 'Orange', phonetic: '/ˈɒr.ɪndʒ/', meaningVi: 'màu cam', emoji: '🟠', exampleEn: 'My bag is orange.', exampleVi: 'Cặp của mình màu cam.' },
      { word: 'Pink', phonetic: '/pɪŋk/', meaningVi: 'màu hồng', emoji: '🩷', exampleEn: 'She has a pink hat.', exampleVi: 'Bạn ấy có chiếc mũ hồng.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi và nói về màu sắc',
        formula: 'What color is it? → It is + [màu sắc].',
        explanationVi: 'Tính từ chỉ màu sắc đứng TRƯỚC danh từ (a red ball) hoặc đứng SAU "is" (The ball is red).',
        examples: [
          { en: 'It is blue.', vi: 'Nó màu xanh dương.' },
          { en: 'It is a yellow duck.', vi: 'Đó là một chú vịt vàng.' },
        ],
      },
    ],
    proTips: [
      'Trong tiếng Anh, màu sắc đứng trước tên đồ vật: "red car" (xe đỏ), không nói "car red".',
      'Nhớ phân biệt "blue" (xanh dương) và "green" (xanh lá cây).',
    ],
  },
  {
    unitId: 'g1-u3',
    objectivesVi: [
      'Đếm thành thạo từ 1 đến 10 bằng tiếng Anh.',
      'Hỏi và trả lời về số lượng đồ vật.',
    ],
    vocab: [
      { word: 'One', phonetic: '/wʌn/', meaningVi: 'số 1', emoji: '1️⃣', exampleEn: 'I have one book.', exampleVi: 'Mình có một quyển sách.' },
      { word: 'Two', phonetic: '/tuː/', meaningVi: 'số 2', emoji: '2️⃣', exampleEn: 'Two little birds.', exampleVi: 'Hai chú chim nhỏ.' },
      { word: 'Three', phonetic: '/θriː/', meaningVi: 'số 3', emoji: '3️⃣', exampleEn: 'Three red apples.', exampleVi: 'Ba quả táo đỏ.' },
      { word: 'Five', phonetic: '/faɪv/', meaningVi: 'số 5', emoji: '5️⃣', exampleEn: 'I am five years old.', exampleVi: 'Em năm tuổi.' },
      { word: 'Seven', phonetic: '/ˈsev.ən/', meaningVi: 'số 7', emoji: '7️⃣', exampleEn: 'Seven stars in the sky.', exampleVi: 'Bảy ngôi sao trên trời.' },
      { word: 'Ten', phonetic: '/ten/', meaningVi: 'số 10', emoji: '🔟', exampleEn: 'Count from one to ten.', exampleVi: 'Đếm từ một đến mười.' },
    ],
    grammar: [
      {
        titleVi: 'Nói số lượng (Số nhiều thêm -s)',
        formula: '[Số từ 2 trở lên] + [Danh từ thêm -s]',
        explanationVi: 'Khi có từ 2 đồ vật trở lên, danh từ phía sau thường thêm "s" ở cuối.',
        examples: [
          { en: 'One cat → Two cats.', vi: 'Một con mèo → Hai con mèo.' },
          { en: 'Four pens.', vi: 'Bốn cái bút mực.' },
        ],
      },
    ],
    proTips: [
      'Chú ý cách viết "Four" (4) và "Five" (5), "Eight" (8) có âm "gh" câm.',
      'Đếm ngón tay bằng tiếng Anh mỗi ngày để phản xạ thật nhanh!',
    ],
  },
  {
    unitId: 'g1-u4',
    objectivesVi: [
      'Gọi tên các thành viên thân yêu trong gia đình.',
      'Giới thiệu người thân bằng mẫu câu ngắn.',
    ],
    vocab: [
      { word: 'Mother / Mom', phonetic: '/ˈmʌð.ər/', meaningVi: 'mẹ', emoji: '👩', exampleEn: 'This is my mother.', exampleVi: 'Đây là mẹ của mình.' },
      { word: 'Father / Dad', phonetic: '/ˈfɑː.ðər/', meaningVi: 'bố / ba', emoji: '👨', exampleEn: 'My father is tall.', exampleVi: 'Bố của mình rất cao.' },
      { word: 'Brother', phonetic: '/ˈbrʌð.ər/', meaningVi: 'anh / em trai', emoji: '👦', exampleEn: 'I have one brother.', exampleVi: 'Mình có một anh/em trai.' },
      { word: 'Sister', phonetic: '/ˈsɪs.tər/', meaningVi: 'chị / em gái', emoji: '👧', exampleEn: 'My sister likes pink.', exampleVi: 'Chị/em gái mình thích màu hồng.' },
      { word: 'Grandmother', phonetic: '/ˈɡræn.mʌð.ər/', meaningVi: 'bà', emoji: '👵', exampleEn: 'I love my grandmother.', exampleVi: 'Cháu yêu bà của cháu.' },
      { word: 'Family', phonetic: '/ˈfæm.əl.i/', meaningVi: 'gia đình', emoji: '👨‍👩‍👧‍👦', exampleEn: 'I love my family.', exampleVi: 'Mình yêu gia đình mình.' },
    ],
    grammar: [
      {
        titleVi: 'Giới thiệu thành viên gia đình',
        formula: 'This is my + [người thân].',
        explanationVi: 'Dùng "This is my..." khi giới thiệu một người thân đang đứng gần mình.',
        examples: [
          { en: 'This is my mother.', vi: 'Đây là mẹ của mình.' },
          { en: 'This is my brother.', vi: 'Đây là anh/em trai của mình.' },
        ],
      },
    ],
    proTips: [
      'Nhớ cặp từ: Mother (mẹ) - Father (bố), Sister (chị/em gái) - Brother (anh/em trai).',
      'Thêm "Grand-" vào trước là thành ông/bà: Grandfather, Grandmother!',
    ],
  },
  {
    unitId: 'g1-u5',
    objectivesVi: [
      'Nhận biết tên các con vật quen thuộc quanh bé.',
      'Ghép câu đơn giản miêu tả con vật.',
    ],
    vocab: [
      { word: 'Bird', phonetic: '/bɜːd/', meaningVi: 'con chim', emoji: '🐦', exampleEn: 'The bird can fly.', exampleVi: 'Con chim biết bay.' },
      { word: 'Duck', phonetic: '/dʌk/', meaningVi: 'con vịt', emoji: '🦆', exampleEn: 'A yellow duck.', exampleVi: 'Một chú vịt vàng.' },
      { word: 'Rabbit', phonetic: '/ˈræb.ɪt/', meaningVi: 'con thỏ', emoji: '🐰', exampleEn: 'The rabbit has long ears.', exampleVi: 'Chú thỏ có đôi tai dài.' },
      { word: 'Frog', phonetic: '/frɒɡ/', meaningVi: 'con ếch', emoji: '🐸', exampleEn: 'A green frog.', exampleVi: 'Một chú ếch xanh.' },
      { word: 'Monkey', phonetic: '/ˈmʌŋ.ki/', meaningVi: 'con khỉ', emoji: '🐒', exampleEn: 'The monkey likes bananas.', exampleVi: 'Con khỉ thích ăn chuối.' },
      { word: 'Bear', phonetic: '/beər/', meaningVi: 'con gấu', emoji: '🐻', exampleEn: 'It is a brown bear.', exampleVi: 'Đó là một con gấu nâu.' },
    ],
    grammar: [
      {
        titleVi: 'Chỉ con vật ở gần',
        formula: 'It is a + [tên con vật].',
        explanationVi: 'Dùng "It is a..." để giới thiệu một con vật số ít.',
        examples: [
          { en: 'It is a rabbit.', vi: 'Đó là một con thỏ.' },
          { en: 'It is a frog.', vi: 'Đó là một con ếch.' },
        ],
      },
    ],
    proTips: [
      'Ghi nhớ theo âm thanh và màu sắc: Green frog (ếch xanh), Brown bear (gấu nâu).',
    ],
  },
  {
    unitId: 'g1-u6',
    objectivesVi: [
      'Gọi tên các món đồ chơi và đồ vật thân quen.',
      'Biết nói mình có món đồ chơi nào.',
    ],
    vocab: [
      { word: 'Kite', phonetic: '/kaɪt/', meaningVi: 'con diều', emoji: '🪁', exampleEn: 'I fly a kite.', exampleVi: 'Mình thả diều.' },
      { word: 'Car', phonetic: '/kɑːr/', meaningVi: 'xe ô tô', emoji: '🚗', exampleEn: 'My toy car is red.', exampleVi: 'Xe ô tô đồ chơi của mình màu đỏ.' },
      { word: 'Robot', phonetic: '/ˈrəʊ.bɒt/', meaningVi: 'người máy', emoji: '🤖', exampleEn: 'Look at the robot!', exampleVi: 'Nhìn chú người máy kìa!' },
      { word: 'Doll', phonetic: '/dɒl/', meaningVi: 'búp bê', emoji: '🪆', exampleEn: 'She has a doll.', exampleVi: 'Cô bé có một búp bê.' },
      { word: 'Hat', phonetic: '/hæt/', meaningVi: 'cái mũ', emoji: '👒', exampleEn: 'Put on your hat.', exampleVi: 'Đội mũ của bạn lên nhé.' },
      { word: 'Bike', phonetic: '/baɪk/', meaningVi: 'xe đạp', emoji: '🚲', exampleEn: 'I ride my bike.', exampleVi: 'Mình đi xe đạp.' },
    ],
    grammar: [
      {
        titleVi: 'Nói về đồ vật mình có',
        formula: 'I have a + [đồ vật].',
        explanationVi: '"I have" nghĩa là "Mình có...". Dùng để khoe món đồ chơi yêu thích!',
        examples: [
          { en: 'I have a kite.', vi: 'Mình có một con diều.' },
          { en: 'I have a blue car.', vi: 'Mình có một chiếc ô tô xanh dương.' },
        ],
      },
    ],
    proTips: [
      'Phân biệt "Car" (ô tô) và "Bike" (xe đạp).',
      'Khi có màu sắc, đặt màu trước đồ chơi: "a red car".',
    ],
  },

  // ================= GRADE 2 =================
  {
    unitId: 'g2-u1',
    objectivesVi: [
      'Mở rộng vốn từ động vật hoang dã và nông trại.',
      'Dùng đúng mạo từ "a" và "an" trước danh từ số ít.',
    ],
    vocab: [
      { word: 'Lion', phonetic: '/ˈlaɪ.ən/', meaningVi: 'sư tử', emoji: '🦁', exampleEn: 'The lion is strong.', exampleVi: 'Sư tử rất khỏe.' },
      { word: 'Tiger', phonetic: '/ˈtaɪ.ɡər/', meaningVi: 'con hổ', emoji: '🐯', exampleEn: 'A tiger runs fast.', exampleVi: 'Con hổ chạy nhanh.' },
      { word: 'Zebra', phonetic: '/ˈzeb.rə/', meaningVi: 'ngựa vằn', emoji: '🦓', exampleEn: 'A zebra is black and white.', exampleVi: 'Ngựa vằn có màu đen và trắng.' },
      { word: 'Horse', phonetic: '/hɔːs/', meaningVi: 'con ngựa', emoji: '🐴', exampleEn: 'I see a horse.', exampleVi: 'Mình thấy một con ngựa.' },
      { word: 'Goat', phonetic: '/ɡəʊt/', meaningVi: 'con dê', emoji: '🐐', exampleEn: 'The goat eats grass.', exampleVi: 'Con dê ăn cỏ.' },
      { word: 'Elephant', phonetic: '/ˈel.ɪ.fənt/', meaningVi: 'con voi', emoji: '🐘', exampleEn: 'It is an elephant.', exampleVi: 'Đó là một con voi.' },
    ],
    grammar: [
      {
        titleVi: 'Quy tắc dùng "a" và "an"',
        formula: 'an + nguyên âm (a, e, i, o, u) | a + phụ âm',
        explanationVi: 'Nhớ mẹo "Uể Oải" (u, e, o, a, i): từ nào bắt đầu bằng 5 chữ cái này thì dùng "an"!',
        examples: [
          { en: 'an elephant, an apple, an orange', vi: 'một con voi, một quả táo, một quả cam' },
          { en: 'a lion, a tiger, a horse', vi: 'một con sư tử, một con hổ, một con ngựa' },
        ],
      },
    ],
    proTips: [
      'Thần chú: "U - E - O - A - I" (Uể Oải) đứng đầu thì chọn "an" ngay!',
    ],
  },
  {
    unitId: 'g2-u2',
    objectivesVi: [
      'Gọi tên đầy đủ các đồ dùng học tập trong cặp sách.',
      'Phân biệt danh từ số ít và số nhiều thêm -s/-es.',
    ],
    vocab: [
      { word: 'Book', phonetic: '/bʊk/', meaningVi: 'quyển sách', emoji: '📘', exampleEn: 'Open your book.', exampleVi: 'Mở sách của em ra.' },
      { word: 'Pen', phonetic: '/pen/', meaningVi: 'cái bút mực', emoji: '🖊️', exampleEn: 'I write with a pen.', exampleVi: 'Em viết bằng bút mực.' },
      { word: 'Pencil', phonetic: '/ˈpen.səl/', meaningVi: 'cái bút chì', emoji: '✏️', exampleEn: 'I have two pencils.', exampleVi: 'Em có hai cây bút chì.' },
      { word: 'Ruler', phonetic: '/ˈruː.lər/', meaningVi: 'cái thước kẻ', emoji: '📏', exampleEn: 'This ruler is long.', exampleVi: 'Cái thước này dài.' },
      { word: 'Eraser', phonetic: '/ɪˈreɪ.zər/', meaningVi: 'cục tẩy', emoji: '🧽', exampleEn: 'Can I borrow an eraser?', exampleVi: 'Cho mình mượn cục tẩy nhé?' },
      { word: 'School bag', phonetic: '/skuːl bæɡ/', meaningVi: 'cặp sách', emoji: '🎒', exampleEn: 'My school bag is heavy.', exampleVi: 'Cặp sách của mình nặng.' },
    ],
    grammar: [
      {
        titleVi: 'Danh từ số nhiều',
        formula: 'Số lượng >= 2 → Danh từ + s',
        explanationVi: 'Khi đếm từ 2 đồ dùng trở lên, nhớ thêm "s" vào cuối từ.',
        examples: [
          { en: 'one ruler → three rulers', vi: '1 cái thước → 3 cái thước' },
          { en: 'one eraser → two erasers', vi: '1 cục tẩy → 2 cục tẩy' },
        ],
      },
    ],
    proTips: [
      'Eraser bắt đầu bằng chữ "e" (thuộc Uể Oải) nên đi với "an eraser"!',
      'Phân biệt Pen (bút mực) và Pencil (bút chì).',
    ],
  },
  {
    unitId: 'g2-u3',
    objectivesVi: [
      'Nhận biết tên các món ăn, trái cây và đồ uống phổ biến.',
      'Nói món ăn mình thích bằng mẫu câu "I like...".',
    ],
    vocab: [
      { word: 'Pizza', phonetic: '/ˈpiːt.sə/', meaningVi: 'bánh pizza', emoji: '🍕', exampleEn: 'I like pizza.', exampleVi: 'Mình thích bánh pizza.' },
      { word: 'Cake', phonetic: '/keɪk/', meaningVi: 'bánh ngọt', emoji: '🍰', exampleEn: 'A birthday cake.', exampleVi: 'Một chiếc bánh sinh nhật.' },
      { word: 'Banana', phonetic: '/bəˈnɑː.nə/', meaningVi: 'quả chuối', emoji: '🍌', exampleEn: 'Bananas are yellow.', exampleVi: 'Chuối có màu vàng.' },
      { word: 'Juice', phonetic: '/dʒuːs/', meaningVi: 'nước ép', emoji: '🧃', exampleEn: 'I drink orange juice.', exampleVi: 'Mình uống nước cam ép.' },
      { word: 'Ice cream', phonetic: '/ˌaɪs ˈkriːm/', meaningVi: 'kem', emoji: '🍦', exampleEn: 'I want an ice cream.', exampleVi: 'Mình muốn một cây kem.' },
      { word: 'Sandwich', phonetic: '/ˈsæn.wɪdʒ/', meaningVi: 'bánh mì kẹp', emoji: '🥪', exampleEn: 'Two sandwiches, please.', exampleVi: 'Cho mình hai bánh mì kẹp.' },
    ],
    grammar: [
      {
        titleVi: 'Nói thích hoặc không thích món ăn',
        formula: 'I like + [món ăn]. / I don\'t like + [món ăn].',
        explanationVi: 'Khi nói thích nói chung với món đếm được, ta thường dùng dạng số nhiều (apples, bananas).',
        examples: [
          { en: 'I like apples.', vi: 'Mình thích táo.' },
          { en: 'I don\'t like milk.', vi: 'Mình không thích sữa.' },
        ],
      },
    ],
    proTips: [
      'Từ kết thúc bằng "-ch" như "sandwich" khi sang số nhiều phải thêm "-es": sandwiches!',
    ],
  },
  {
    unitId: 'g2-u4',
    objectivesVi: [
      'Gọi tên các bộ phận trên khuôn mặt và cơ thể.',
      'Mô tả bộ phận cơ thể với số đếm và tính từ.',
    ],
    vocab: [
      { word: 'Eye / Eyes', phonetic: '/aɪ/', meaningVi: 'mắt', emoji: '👁️', exampleEn: 'I have two eyes.', exampleVi: 'Mình có hai mắt.' },
      { word: 'Ear / Ears', phonetic: '/ɪər/', meaningVi: 'tai', emoji: '👂', exampleEn: 'Touch your ears.', exampleVi: 'Chạm vào tai của bạn.' },
      { word: 'Nose', phonetic: '/nəʊz/', meaningVi: 'mũi', emoji: '👃', exampleEn: 'I have one nose.', exampleVi: 'Mình có một cái mũi.' },
      { word: 'Hand / Hands', phonetic: '/hænd/', meaningVi: 'bàn tay', emoji: '✋', exampleEn: 'Clap your hands!', exampleVi: 'Vỗ tay nào!' },
      { word: 'Mouth', phonetic: '/maʊθ/', meaningVi: 'miệng', emoji: '👄', exampleEn: 'Open your mouth.', exampleVi: 'Há miệng ra nào.' },
      { word: 'Hair', phonetic: '/heər/', meaningVi: 'tóc', emoji: '💇', exampleEn: 'She has black hair.', exampleVi: 'Cô bé có mái tóc đen.' },
    ],
    grammar: [
      {
        titleVi: 'Câu mệnh lệnh chạm vào bộ phận cơ thể',
        formula: 'Touch your + [bộ phận cơ thể]!',
        explanationVi: 'Dùng trong trò chơi vận động: Touch your nose! (Chạm vào mũi của bạn!).',
        examples: [
          { en: 'Touch your ears!', vi: 'Chạm vào tai của bạn!' },
          { en: 'Wash your hands!', vi: 'Rửa tay của bạn đi!' },
        ],
      },
    ],
    proTips: [
      'Eye (mắt) và Ear (tai) đều bắt đầu bằng nguyên âm nên số ít dùng "an eye", "an ear".',
    ],
  },
  {
    unitId: 'g2-u5',
    objectivesVi: [
      'Nhận biết các hiện tượng thiên nhiên và bầu trời.',
      'Đặt câu miêu tả cảnh vật xung quanh.',
    ],
    vocab: [
      { word: 'Sun', phonetic: '/sʌn/', meaningVi: 'mặt trời', emoji: '☀️', exampleEn: 'The sun is bright.', exampleVi: 'Mặt trời thật rực rỡ.' },
      { word: 'Rainbow', phonetic: '/ˈreɪn.bəʊ/', meaningVi: 'cầu vồng', emoji: '🌈', exampleEn: 'Look at the rainbow!', exampleVi: 'Nhìn cầu vồng kìa!' },
      { word: 'Cloud', phonetic: '/klaʊd/', meaningVi: 'đám mây', emoji: '☁️', exampleEn: 'White clouds in the sky.', exampleVi: 'Những đám mây trắng trên trời.' },
      { word: 'Tree', phonetic: '/triː/', meaningVi: 'cái cây', emoji: '🌳', exampleEn: 'A tall green tree.', exampleVi: 'Một cái cây xanh cao.' },
      { word: 'Flower', phonetic: '/ˈflaʊ.ər/', meaningVi: 'bông hoa', emoji: '🌸', exampleEn: 'The flower is pink.', exampleVi: 'Bông hoa màu hồng.' },
      { word: 'Umbrella', phonetic: '/ʌmˈbrel.ə/', meaningVi: 'cái ô (dù)', emoji: '☂️', exampleEn: 'Take an umbrella.', exampleVi: 'Mang theo cái ô nhé.' },
    ],
    grammar: [
      {
        titleVi: 'Miêu tả bầu trời và thiên nhiên',
        formula: 'Look at the + [sự vật]! / The [sự vật] is + [tính từ].',
        explanationVi: 'Với những vật duy nhất như mặt trời (the sun), bầu trời (the sky), ta dùng "the".',
        examples: [
          { en: 'The sun is yellow.', vi: 'Mặt trời có màu vàng.' },
          { en: 'Look at the rainbow!', vi: 'Nhìn cầu vồng kìa!' },
        ],
      },
    ],
    proTips: [
      '"Umbrella" bắt đầu bằng chữ "u" -> dùng "an umbrella".',
    ],
  },
  {
    unitId: 'g2-u6',
    objectivesVi: [
      'Học các động từ chỉ hoạt động hằng ngày.',
      'Biết nói về hành động mình có thể làm.',
    ],
    vocab: [
      { word: 'Run', phonetic: '/rʌn/', meaningVi: 'chạy', emoji: '🏃', exampleEn: 'I can run fast.', exampleVi: 'Mình có thể chạy nhanh.' },
      { word: 'Jump', phonetic: '/dʒʌmp/', meaningVi: 'nhảy', emoji: '🦘', exampleEn: 'Jump up high!', exampleVi: 'Nhảy lên cao nào!' },
      { word: 'Read', phonetic: '/riːd/', meaningVi: 'đọc', emoji: '📖', exampleEn: 'I read a book.', exampleVi: 'Mình đọc một quyển sách.' },
      { word: 'Sing', phonetic: '/sɪŋ/', meaningVi: 'hát', emoji: '🎤', exampleEn: 'She can sing well.', exampleVi: 'Bạn ấy hát rất hay.' },
      { word: 'Swim', phonetic: '/swɪm/', meaningVi: 'bơi', emoji: '🏊', exampleEn: 'Ducks can swim.', exampleVi: 'Vịt biết bơi.' },
      { word: 'Draw', phonetic: '/drɔː/', meaningVi: 'vẽ', emoji: '🎨', exampleEn: 'I draw a cat.', exampleVi: 'Mình vẽ một con mèo.' },
    ],
    grammar: [
      {
        titleVi: 'Nói về khả năng làm gì',
        formula: 'I can + [động từ nguyên mẫu].',
        explanationVi: 'Sau "can" (có thể), động từ giữ nguyên dạng gốc, không thêm -s hay -ing.',
        examples: [
          { en: 'I can swim.', vi: 'Mình biết bơi.' },
          { en: 'I can draw.', vi: 'Mình biết vẽ.' },
        ],
      },
    ],
    proTips: [
      'Vừa làm động tác vừa đọc to động từ (Run, Jump, Sing) để nhớ tức thì!',
    ],
  },

  // ================= GRADE 3 =================
  {
    unitId: 'g3-u1',
    objectivesVi: [
      'Chào hỏi lịch sự theo từng buổi trong ngày.',
      'Hỏi và trả lời tên, sức khỏe khi mới làm quen.',
    ],
    vocab: [
      { word: 'Good morning', phonetic: '/ɡʊd ˈmɔː.nɪŋ/', meaningVi: 'chào buổi sáng', emoji: '🌅', exampleEn: 'Good morning, teacher!', exampleVi: 'Em chào cô buổi sáng ạ!' },
      { word: 'Good afternoon', phonetic: '/ɡʊd ˌɑːf.təˈnuːn/', meaningVi: 'chào buổi chiều', emoji: '☀️', exampleEn: 'Good afternoon, class!', exampleVi: 'Chào cả lớp buổi chiều!' },
      { word: 'Good evening', phonetic: '/ɡʊd ˈiːv.nɪŋ/', meaningVi: 'chào buổi tối', emoji: '🌆', exampleEn: 'Good evening, Mom.', exampleVi: 'Con chào mẹ buổi tối.' },
      { word: 'Good night', phonetic: '/ɡʊd naɪt/', meaningVi: 'chúc ngủ ngon', emoji: '🌙', exampleEn: 'Good night, sweet dreams!', exampleVi: 'Chúc ngủ ngon, mơ đẹp nhé!' },
      { word: 'How are you?', phonetic: '/haʊ ɑːr juː/', meaningVi: 'bạn có khỏe không?', emoji: '😊', exampleEn: 'I am fine, thank you.', exampleVi: 'Mình khỏe, cảm ơn bạn.' },
      { word: 'Nice to meet you', phonetic: '/naɪs tuː miːt juː/', meaningVi: 'rất vui được gặp bạn', emoji: '🤝', exampleEn: 'Nice to meet you too!', exampleVi: 'Mình cũng rất vui được gặp bạn!' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi tên & Giới thiệu bản thân',
        formula: 'What is your name? → My name is + [Tên].',
        explanationVi: '"My" là của tôi, "Your" là của bạn. Có thể viết tắt "What is" thành "What\'s".',
        examples: [
          { en: 'What is your name? – My name is Nam.', vi: 'Tên bạn là gì? – Tên mình là Nam.' },
          { en: 'How are you? – I am fine, thank you.', vi: 'Bạn khỏe không? – Mình khỏe, cảm ơn.' },
        ],
      },
    ],
    proTips: [
      'Lưu ý: "Good evening" dùng để CHÀO khi gặp buổi tối, còn "Good night" dùng để CHÚC NGỦ NGON hoặc tạm biệt trước khi đi ngủ.',
    ],
  },
  {
    unitId: 'g3-u2',
    objectivesVi: [
      'Gọi tên các địa điểm trong trường học.',
      'Dùng đúng sở hữu cách và tính từ sở hữu (my, your, his, her).',
    ],
    vocab: [
      { word: 'Classroom', phonetic: '/ˈklɑːs.rʊm/', meaningVi: 'phòng học', emoji: '🏫', exampleEn: 'Our classroom is clean.', exampleVi: 'Phòng học của chúng mình sạch sẽ.' },
      { word: 'Library', phonetic: '/ˈlaɪ.brər.i/', meaningVi: 'thư viện', emoji: '📚', exampleEn: 'We read in the library.', exampleVi: 'Chúng mình đọc sách ở thư viện.' },
      { word: 'Playground', phonetic: '/ˈpleɪ.ɡraʊnd/', meaningVi: 'sân chơi', emoji: '🛝', exampleEn: 'Let\'s go to the playground.', exampleVi: 'Cùng ra sân chơi nào.' },
      { word: 'Desk', phonetic: '/desk/', meaningVi: 'bàn học', emoji: '🪑', exampleEn: 'My book is on the desk.', exampleVi: 'Sách của mình ở trên bàn.' },
      { word: 'Notebook', phonetic: '/ˈnəʊt.bʊk/', meaningVi: 'quyển vở', emoji: '📓', exampleEn: 'This is her notebook.', exampleVi: 'Đây là quyển vở của bạn ấy.' },
      { word: 'Teacher', phonetic: '/ˈtiː.tʃər/', meaningVi: 'giáo viên', emoji: '👩‍🏫', exampleEn: 'Our teacher is kind.', exampleVi: 'Cô giáo của chúng mình rất hiền.' },
    ],
    grammar: [
      {
        titleVi: 'Tính từ sở hữu (Của ai?)',
        formula: 'I → my | You → your | He → his | She → her',
        explanationVi: 'Tính từ sở hữu luôn đứng trước danh từ để chỉ đồ vật thuộc về ai.',
        examples: [
          { en: 'This is my school.', vi: 'Đây là trường của tôi.' },
          { en: 'That is his pen.', vi: 'Kia là bút của anh ấy.' },
        ],
      },
    ],
    proTips: [
      'Con trai dùng "his" (của anh ấy), con gái dùng "her" (của cô ấy).',
    ],
  },
  {
    unitId: 'g3-u3',
    objectivesVi: [
      'Sử dụng tính từ miêu tả bạn bè (cao, thấp, vui vẻ, thân thiện).',
      'Chia đúng động từ "to be" (am / is / are) với chủ ngữ.',
    ],
    vocab: [
      { word: 'Tall', phonetic: '/tɔːl/', meaningVi: 'cao', emoji: '🦒', exampleEn: 'Nam is tall.', exampleVi: 'Nam cao.' },
      { word: 'Short', phonetic: '/ʃɔːt/', meaningVi: 'thấp / ngắn', emoji: '📏', exampleEn: 'My ruler is short.', exampleVi: 'Thước của mình ngắn.' },
      { word: 'Friendly', phonetic: '/ˈfrend.li/', meaningVi: 'thân thiện', emoji: '🤗', exampleEn: 'She is very friendly.', exampleVi: 'Bạn ấy rất thân thiện.' },
      { word: 'Kind', phonetic: '/kaɪnd/', meaningVi: 'tốt bụng', emoji: '💖', exampleEn: 'He is a kind friend.', exampleVi: 'Cậu ấy là một người bạn tốt bụng.' },
      { word: 'Smart', phonetic: '/smɑːt/', meaningVi: 'thông minh', emoji: '🧠', exampleEn: 'You are very smart!', exampleVi: 'Bạn thật thông minh!' },
      { word: 'Happy', phonetic: '/ˈhæp.i/', meaningVi: 'vui vẻ', emoji: '😄', exampleEn: 'We are happy today.', exampleVi: 'Hôm nay chúng mình rất vui.' },
    ],
    grammar: [
      {
        titleVi: 'Động từ "To be" ở hiện tại',
        formula: 'I am | He / She / It / 1 người + is | You / We / They / Nhiều người + are',
        explanationVi: 'Ghi nhớ quy tắc chia "to be" theo chủ ngữ để câu luôn chuẩn ngữ pháp!',
        examples: [
          { en: 'I am happy.', vi: 'Mình đang vui.' },
          { en: 'They are my friends.', vi: 'Họ là bạn của mình.' },
        ],
      },
    ],
    proTips: [
      'Mẹo nhớ: "I đi với am", "1 người/vật đi với is", "từ 2 trở lên và You đi với are".',
    ],
  },
  {
    unitId: 'g3-u4',
    objectivesVi: [
      'Hỏi và trả lời về thời tiết hôm nay.',
      'Nhận biết các tính từ thời tiết quen thuộc.',
    ],
    vocab: [
      { word: 'Sunny', phonetic: '/ˈsʌn.i/', meaningVi: 'có nắng', emoji: '☀️', exampleEn: 'It is sunny today.', exampleVi: 'Hôm nay trời có nắng.' },
      { word: 'Rainy', phonetic: '/ˈreɪ.ni/', meaningVi: 'có mưa', emoji: '🌧️', exampleEn: 'It is rainy outside.', exampleVi: 'Bên ngoài trời đang mưa.' },
      { word: 'Windy', phonetic: '/ˈwɪn.di/', meaningVi: 'có gió', emoji: '💨', exampleEn: 'It is windy, let\'s fly a kite.', exampleVi: 'Trời có gió, đi thả diều thôi.' },
      { word: 'Cloudy', phonetic: '/ˈklaʊ.di/', meaningVi: 'nhiều mây', emoji: '☁️', exampleEn: 'The sky is cloudy.', exampleVi: 'Bầu trời nhiều mây.' },
      { word: 'Hot', phonetic: '/hɒt/', meaningVi: 'nóng', emoji: '🔥', exampleEn: 'Summer is hot.', exampleVi: 'Mùa hè rất nóng.' },
      { word: 'Cold', phonetic: '/kəʊld/', meaningVi: 'lạnh', emoji: '❄️', exampleEn: 'Winter is cold.', exampleVi: 'Mùa đông rất lạnh.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi và trả lời về thời tiết',
        formula: 'What is the weather like? → It is + [tính từ thời tiết].',
        explanationVi: 'Danh từ thêm đuôi "-y" thường biến thành tính từ thời tiết: sun → sunny, rain → rainy, wind → windy.',
        examples: [
          { en: 'What is the weather like today?', vi: 'Thời tiết hôm nay thế nào?' },
          { en: 'It is sunny and hot.', vi: 'Trời có nắng và nóng.' },
        ],
      },
    ],
    proTips: [
      'Gấp đôi chữ "n" ở từ "sunny" (sun + n + y)!',
    ],
  },
  {
    unitId: 'g3-u5',
    objectivesVi: [
      'Gọi tên các nghề nghiệp phổ biến quanh em.',
      'Hỏi và trả lời về nghề nghiệp của bố mẹ.',
    ],
    vocab: [
      { word: 'Teacher', phonetic: '/ˈtiː.tʃər/', meaningVi: 'giáo viên', emoji: '👩‍🏫', exampleEn: 'My mother is a teacher.', exampleVi: 'Mẹ mình là giáo viên.' },
      { word: 'Doctor', phonetic: '/ˈdɒk.tər/', meaningVi: 'bác sĩ', emoji: '👨‍⚕️', exampleEn: 'A doctor helps sick people.', exampleVi: 'Bác sĩ giúp người bị ốm.' },
      { word: 'Nurse', phonetic: '/nɜːs/', meaningVi: 'y tá', emoji: '👩‍⚕️', exampleEn: 'She is a nurse.', exampleVi: 'Cô ấy là y tá.' },
      { word: 'Farmer', phonetic: '/ˈfɑː.mər/', meaningVi: 'nông dân', emoji: '🧑‍🌾', exampleEn: 'The farmer works on a farm.', exampleVi: 'Bác nông dân làm việc ở nông trại.' },
      { word: 'Driver', phonetic: '/ˈdraɪ.vər/', meaningVi: 'tài xế', emoji: '🚕', exampleEn: 'He is a bus driver.', exampleVi: 'Chú ấy là tài xế xe buýt.' },
      { word: 'Cook / Chef', phonetic: '/kʊk/', meaningVi: 'đầu bếp', emoji: '👨‍🍳', exampleEn: 'My uncle is a cook.', exampleVi: 'Chú của mình là đầu bếp.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi nghề nghiệp',
        formula: 'What does your father/mother do? → He/She is a + [nghề nghiệp].',
        explanationVi: 'Khi nói về nghề nghiệp số ít, luôn nhớ có mạo từ "a" hoặc "an" ở trước nhé!',
        examples: [
          { en: 'He is a doctor.', vi: 'Chú ấy là bác sĩ.' },
          { en: 'She is a teacher.', vi: 'Cô ấy là giáo viên.' },
        ],
      },
    ],
    proTips: [
      'Động từ thêm "-er" hoặc "-or" thường chỉ người làm nghề đó: teach → teacher, drive → driver, farm → farmer.',
    ],
  },
  {
    unitId: 'g3-u6',
    objectivesVi: [
      'Gọi tên các phòng và đồ vật trong ngôi nhà.',
      'Sử dụng mẫu câu "There is / There are" để miêu tả.',
    ],
    vocab: [
      { word: 'Living room', phonetic: '/ˈlɪv.ɪŋ ruːm/', meaningVi: 'phòng khách', emoji: '🛋️', exampleEn: 'There is a sofa in the living room.', exampleVi: 'Có một chiếc ghế sofa ở phòng khách.' },
      { word: 'Bedroom', phonetic: '/ˈbed.ruːm/', meaningVi: 'phòng ngủ', emoji: '🛏️', exampleEn: 'My bedroom is tidy.', exampleVi: 'Phòng ngủ của mình gọn gàng.' },
      { word: 'Kitchen', phonetic: '/ˈkɪtʃ.ɪn/', meaningVi: 'nhà bếp', emoji: '🍳', exampleEn: 'Mom cooks in the kitchen.', exampleVi: 'Mẹ nấu ăn trong nhà bếp.' },
      { word: 'Bathroom', phonetic: '/ˈbɑːθ.ruːm/', meaningVi: 'phòng tắm', emoji: '🛁', exampleEn: 'Wash your face in the bathroom.', exampleVi: 'Rửa mặt trong phòng tắm nhé.' },
      { word: 'Garden', phonetic: '/ˈɡɑː.dən/', meaningVi: 'khu vườn', emoji: '🏡', exampleEn: 'There are flowers in the garden.', exampleVi: 'Có nhiều hoa trong vườn.' },
      { word: 'Lamp', phonetic: '/læmp/', meaningVi: 'cái đèn', emoji: '💡', exampleEn: 'The lamp is on the table.', exampleVi: 'Cái đèn ở trên bàn.' },
    ],
    grammar: [
      {
        titleVi: 'Cấu trúc "Có..." (There is / There are)',
        formula: 'There is + 1 vật | There are + 2 vật trở lên',
        explanationVi: 'Dùng để nói trong phòng hoặc một nơi nào đó có đồ vật gì.',
        examples: [
          { en: 'There is a bed in the bedroom.', vi: 'Có một cái giường trong phòng ngủ.' },
          { en: 'There are two chairs in the kitchen.', vi: 'Có hai cái ghế trong bếp.' },
        ],
      },
    ],
    proTips: [
      'Ghép từ cực dễ: Bed (giường) + room (phòng) = Bedroom (phòng ngủ); Bath (tắm) + room = Bathroom!',
    ],
  },

  // ================= GRADE 4 =================
  {
    unitId: 'g4-u1',
    objectivesVi: [
      'Nói giờ chuẩn (giờ đúng và giờ lẻ) bằng tiếng Anh.',
      'Kể về các hoạt động thói quen hằng ngày.',
    ],
    vocab: [
      { word: 'Get up', phonetic: '/ɡet ʌp/', meaningVi: 'thức dậy', emoji: '⏰', exampleEn: 'I get up at six o\'clock.', exampleVi: 'Mình thức dậy lúc 6 giờ đúng.' },
      { word: 'Have breakfast', phonetic: '/hæv ˈbrek.fəst/', meaningVi: 'ăn sáng', emoji: '🥣', exampleEn: 'I have breakfast at 6:30.', exampleVi: 'Mình ăn sáng lúc 6 giờ 30.' },
      { word: 'Go to school', phonetic: '/ɡəʊ tuː skuːl/', meaningVi: 'đi học', emoji: '🎒', exampleEn: 'She goes to school at 7:00.', exampleVi: 'Bạn ấy đi học lúc 7 giờ.' },
      { word: 'Do homework', phonetic: '/duː ˈhəʊm.wɜːk/', meaningVi: 'làm bài tập về nhà', emoji: '📝', exampleEn: 'I do homework in the evening.', exampleVi: 'Mình làm bài tập vào buổi tối.' },
      { word: 'Go to bed', phonetic: '/ɡəʊ tuː bed/', meaningVi: 'đi ngủ', emoji: '🛌', exampleEn: 'I go to bed at 9:30.', exampleVi: 'Mình đi ngủ lúc 9 giờ 30.' },
      { word: 'O\'clock', phonetic: '/əˈklɒk/', meaningVi: 'giờ đúng', emoji: '🕒', exampleEn: 'It is three o\'clock.', exampleVi: 'Bây giờ là 3 giờ đúng.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi giờ & Nói giờ làm việc gì',
        formula: 'What time is it? → It is [giờ] [phút]. / I [hoạt động] at [giờ].',
        explanationVi: 'Trước giờ giấc luôn dùng giới từ "at" (at 6 o\'clock). Nếu chủ ngữ là He/She, động từ thêm -s/-es (gets up, goes).',
        examples: [
          { en: 'What time do you get up? – At six fifteen.', vi: 'Bạn dậy lúc mấy giờ? – Lúc 6 giờ 15.' },
          { en: 'He goes to school at seven o\'clock.', vi: 'Cậu ấy đi học lúc 7 giờ đúng.' },
        ],
      },
    ],
    proTips: [
      'Cách đọc giờ đơn giản nhất: đọc số giờ rồi đến số phút (6:15 = six fifteen, 7:30 = seven thirty).',
    ],
  },
  {
    unitId: 'g4-u2',
    objectivesVi: [
      'Nói về sở thích cá nhân và sở thích của bạn bè.',
      'Thành thạo cấu trúc "like + V-ing".',
    ],
    vocab: [
      { word: 'Swimming', phonetic: '/ˈswɪm.ɪŋ/', meaningVi: 'bơi lội', emoji: '🏊', exampleEn: 'I like swimming in summer.', exampleVi: 'Mình thích bơi lội vào mùa hè.' },
      { word: 'Reading', phonetic: '/ˈriː.dɪŋ/', meaningVi: 'đọc sách', emoji: '📖', exampleEn: 'She likes reading comic books.', exampleVi: 'Bạn ấy thích đọc truyện tranh.' },
      { word: 'Drawing', phonetic: '/ˈdrɔː.ɪŋ/', meaningVi: 'vẽ tranh', emoji: '🎨', exampleEn: 'He likes drawing animals.', exampleVi: 'Cậu ấy thích vẽ động vật.' },
      { word: 'Cooking', phonetic: '/ˈkʊk.ɪŋ/', meaningVi: 'nấu ăn', emoji: '🍳', exampleEn: 'My mom likes cooking.', exampleVi: 'Mẹ mình thích nấu ăn.' },
      { word: 'Cycling', phonetic: '/ˈsaɪ.klɪŋ/', meaningVi: 'đạp xe', emoji: '🚴', exampleEn: 'They like cycling in the park.', exampleVi: 'Họ thích đạp xe trong công viên.' },
      { word: 'Listening to music', phonetic: '/ˈlɪs.ən.ɪŋ/', meaningVi: 'nghe nhạc', emoji: '🎧', exampleEn: 'I like listening to music.', exampleVi: 'Mình thích nghe nhạc.' },
    ],
    grammar: [
      {
        titleVi: 'Cấu trúc nói sở thích',
        formula: 'I/You/We/They + like + V-ing | He/She + likes + V-ing',
        explanationVi: 'Sau "like" (thích làm gì), động từ luôn thêm đuôi "-ing". Nhớ thêm "s" vào "likes" nếu chủ ngữ là He/She!',
        examples: [
          { en: 'What is your hobby? – I like dancing.', vi: 'Sở thích của bạn là gì? – Mình thích nhảy múa.' },
          { en: 'Nam likes playing football.', vi: 'Nam thích đá bóng.' },
        ],
      },
    ],
    proTips: [
      'Quy tắc thêm -ing: bỏ "e" cuối (dance → dancing), gấp đôi phụ âm cuối với từ ngắn (swim → swimming, run → running).',
    ],
  },
  {
    unitId: 'g4-u3',
    objectivesVi: [
      'Hỏi và trả lời về khả năng làm được hoặc không làm được việc gì.',
      'Phân biệt câu khẳng định, phủ định và nghi vấn với "can".',
    ],
    vocab: [
      { word: 'Can', phonetic: '/kæn/', meaningVi: 'có thể / biết làm', emoji: '💪', exampleEn: 'I can ride a bike.', exampleVi: 'Mình biết đi xe đạp.' },
      { word: 'Can\'t', phonetic: '/kɑːnt/', meaningVi: 'không thể / không biết', emoji: '🙅', exampleEn: 'I can\'t fly.', exampleVi: 'Mình không thể bay.' },
      { word: 'Play badminton', phonetic: '/pleɪ ˈbæd.mɪn.tən/', meaningVi: 'chơi cầu lông', emoji: '🏸', exampleEn: 'Can you play badminton?', exampleVi: 'Bạn biết chơi cầu lông không?' },
      { word: 'Play the piano', phonetic: '/pleɪ ðə piˈæn.əʊ/', meaningVi: 'chơi đàn piano', emoji: '🎹', exampleEn: 'She can play the piano.', exampleVi: 'Bạn ấy biết chơi đàn piano.' },
      { word: 'Skip', phonetic: '/skɪp/', meaningVi: 'nhảy dây', emoji: '🤸', exampleEn: 'The girls can skip.', exampleVi: 'Các bạn nữ biết nhảy dây.' },
      { word: 'Skate', phonetic: '/skeɪt/', meaningVi: 'trượt pa-tanh', emoji: '🛼', exampleEn: 'He can\'t skate yet.', exampleVi: 'Cậu ấy chưa biết trượt pa-tanh.' },
    ],
    grammar: [
      {
        titleVi: 'Động từ khuyết thiếu Can / Can\'t',
        formula: 'Can you + V? → Yes, I can. / No, I can\'t.',
        explanationVi: 'Khác với "like + V-ing", sau "can / can\'t" động từ luôn ở dạng NGUYÊN THỂ (không thêm s, không thêm ing).',
        examples: [
          { en: 'Can you swim? – Yes, I can.', vi: 'Bạn biết bơi không? – Có, mình biết.' },
          { en: 'She can sing, but she can\'t dance.', vi: 'Bạn ấy biết hát nhưng không biết nhảy.' },
        ],
      },
    ],
    proTips: [
      'Nhớ cặp đối lập: "like + V-ing" vs "can + V nguyên thể". Đừng nhầm thành "I can swimming" nhé!',
    ],
  },
  {
    unitId: 'g4-u4',
    objectivesVi: [
      'Ghi nhớ 12 tháng trong năm bằng tiếng Anh.',
      'Hỏi và trả lời về ngày sinh nhật.',
    ],
    vocab: [
      { word: 'January', phonetic: '/ˈdʒæn.ju.ər.i/', meaningVi: 'Tháng 1', emoji: '❄️', exampleEn: 'January is the first month.', exampleVi: 'Tháng 1 là tháng đầu tiên.' },
      { word: 'April', phonetic: '/ˈeɪ.prəl/', meaningVi: 'Tháng 4', emoji: '🌷', exampleEn: 'My birthday is in April.', exampleVi: 'Sinh nhật mình vào tháng 4.' },
      { word: 'June', phonetic: '/dʒuːn/', meaningVi: 'Tháng 6', emoji: '☀️', exampleEn: 'Summer starts in June.', exampleVi: 'Mùa hè bắt đầu vào tháng 6.' },
      { word: 'September', phonetic: '/sepˈtem.bər/', meaningVi: 'Tháng 9', emoji: '🎒', exampleEn: 'School starts in September.', exampleVi: 'Năm học bắt đầu vào tháng 9.' },
      { word: 'October', phonetic: '/ɒkˈtəʊ.bər/', meaningVi: 'Tháng 10', emoji: '🎃', exampleEn: 'Halloween is in October.', exampleVi: 'Lễ Halloween vào tháng 10.' },
      { word: 'December', phonetic: '/dɪˈsem.bər/', meaningVi: 'Tháng 12', emoji: '🎄', exampleEn: 'Christmas is in December.', exampleVi: 'Giáng sinh vào tháng 12.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi tháng sinh nhật & Giới từ "in"',
        formula: 'When is your birthday? → It is in + [Tháng].',
        explanationVi: 'Tên các tháng luôn viết HOA chữ cái đầu và đi với giới từ "in" (in May, in October).',
        examples: [
          { en: 'When is your birthday? – It\'s in August.', vi: 'Sinh nhật bạn khi nào? – Vào tháng 8.' },
        ],
      },
    ],
    proTips: [
      '4 tháng cuối năm đều có đuôi "-ber": September (9), October (10), November (11), December (12).',
    ],
  },
  {
    unitId: 'g4-u5',
    objectivesVi: [
      'Gọi tên các môn học ở trường tiểu học.',
      'Hỏi và trả lời xem hôm nay có môn học gì.',
    ],
    vocab: [
      { word: 'Maths', phonetic: '/mæθs/', meaningVi: 'môn Toán', emoji: '🔢', exampleEn: 'I have Maths on Monday.', exampleVi: 'Mình có môn Toán vào thứ Hai.' },
      { word: 'English', phonetic: '/ˈɪŋ.ɡlɪʃ/', meaningVi: 'môn Tiếng Anh', emoji: '🔤', exampleEn: 'English is fun!', exampleVi: 'Tiếng Anh thật thú vị!' },
      { word: 'Science', phonetic: '/ˈsaɪ.əns/', meaningVi: 'môn Khoa học', emoji: '🔬', exampleEn: 'We do experiments in Science.', exampleVi: 'Chúng mình làm thí nghiệm trong giờ Khoa học.' },
      { word: 'Music', phonetic: '/ˈmjuː.zɪk/', meaningVi: 'môn Âm nhạc', emoji: '🎵', exampleEn: 'I like Music class.', exampleVi: 'Mình thích tiết Âm nhạc.' },
      { word: 'Art', phonetic: '/ɑːt/', meaningVi: 'môn Mỹ thuật', emoji: '🖌️', exampleEn: 'We paint pictures in Art.', exampleVi: 'Chúng mình vẽ tranh trong giờ Mỹ thuật.' },
      { word: 'PE', phonetic: '/ˌpiː ˈiː/', meaningVi: 'môn Thể dục', emoji: '⚽', exampleEn: 'We run and jump in PE.', exampleVi: 'Chúng mình chạy nhảy trong giờ Thể dục.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi môn học yêu thích & Thời khóa biểu',
        formula: 'What subjects do you have today? → I have [môn học].',
        explanationVi: 'Tên môn học viết hoa chữ cái đầu (Maths, English, Art). Thứ trong tuần đi với giới từ "on" (on Monday).',
        examples: [
          { en: 'What is your favourite subject? – It\'s English.', vi: 'Môn học yêu thích của bạn là gì? – Tiếng Anh.' },
        ],
      },
    ],
    proTips: [
      'Phân biệt giới từ thời gian: "in" + tháng (in May), "on" + thứ (on Monday), "at" + giờ (at 8 o\'clock).',
    ],
  },
  {
    unitId: 'g4-u6',
    objectivesVi: [
      'Nhận biết tên một số quốc gia và quốc tịch phổ biến.',
      'Hỏi và trả lời câu "Bạn đến từ đâu?".',
    ],
    vocab: [
      { word: 'Vietnam / Vietnamese', phonetic: '/ˌvjetˈnæm/', meaningVi: 'Việt Nam / người Việt Nam', emoji: '🇻🇳', exampleEn: 'I am from Vietnam.', exampleVi: 'Mình đến từ Việt Nam.' },
      { word: 'England / English', phonetic: '/ˈɪŋ.ɡlənd/', meaningVi: 'nước Anh / người Anh', emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', exampleEn: 'Tom is from England.', exampleVi: 'Tom đến từ nước Anh.' },
      { word: 'America / American', phonetic: '/əˈmer.ɪ.kən/', meaningVi: 'nước Mỹ / người Mỹ', emoji: '🇺🇸', exampleEn: 'She is American.', exampleVi: 'Cô ấy là người Mỹ.' },
      { word: 'Japan / Japanese', phonetic: '/dʒəˈpæn/', meaningVi: 'Nhật Bản / người Nhật', emoji: '🇯🇵', exampleEn: 'Akiko is from Japan.', exampleVi: 'Akiko đến từ Nhật Bản.' },
      { word: 'Australia / Australian', phonetic: '/ɒsˈtreɪ.li.ə/', meaningVi: 'nước Úc / người Úc', emoji: '🇦🇺', exampleEn: 'Kangaroos live in Australia.', exampleVi: 'Chuột túi sống ở nước Úc.' },
      { word: 'Singapore', phonetic: '/ˌsɪŋ.əˈpɔːr/', meaningVi: 'Singapore', emoji: '🇸🇬', exampleEn: 'He is from Singapore.', exampleVi: 'Cậu ấy đến từ Singapore.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi quê quán & Quốc tịch',
        formula: 'Where are you from? → I\'m from + [Tên nước]. / What nationality are you? → I\'m + [Quốc tịch].',
        explanationVi: 'Có "from" thì dùng tên nước (from Vietnam); không có "from" thì dùng quốc tịch (I am Vietnamese).',
        examples: [
          { en: 'Where is she from? – She is from Japan.', vi: 'Bạn ấy đến từ đâu? – Từ Nhật Bản.' },
          { en: 'She is Japanese.', vi: 'Bạn ấy là người Nhật.' },
        ],
      },
    ],
    proTips: [
      'Cẩn thận: không nói "I am from Vietnamese" mà phải là "I am from Vietnam" hoặc "I am Vietnamese".',
    ],
  },

  // ================= GRADE 5 =================
  {
    unitId: 'g5-u1',
    objectivesVi: [
      'Hiểu cách dùng thì Quá khứ đơn cho hành động đã xảy ra.',
      'Nhận biết động từ có quy tắc (-ed) và bất quy tắc.',
    ],
    vocab: [
      { word: 'Went (go)', phonetic: '/went/', meaningVi: 'đã đi', emoji: '🚶', exampleEn: 'I went to the zoo yesterday.', exampleVi: 'Hôm qua mình đã đi sở thú.' },
      { word: 'Played (play)', phonetic: '/pleɪd/', meaningVi: 'đã chơi', emoji: '🏸', exampleEn: 'We played badminton.', exampleVi: 'Chúng mình đã chơi cầu lông.' },
      { word: 'Visited (visit)', phonetic: '/ˈvɪz.ɪ.tɪd/', meaningVi: 'đã thăm', emoji: '🏡', exampleEn: 'She visited her grandparents.', exampleVi: 'Bạn ấy đã thăm ông bà.' },
      { word: 'Ate (eat)', phonetic: '/eɪt/', meaningVi: 'đã ăn', emoji: '🍽️', exampleEn: 'He ate an apple.', exampleVi: 'Cậu ấy đã ăn một quả táo.' },
      { word: 'Saw (see)', phonetic: '/sɔː/', meaningVi: 'đã nhìn thấy', emoji: '👀', exampleEn: 'I saw a big lion.', exampleVi: 'Mình đã thấy một con sư tử to.' },
      { word: 'Yesterday', phonetic: '/ˈjes.tə.deɪ/', meaningVi: 'hôm qua', emoji: '📅', exampleEn: 'What did you do yesterday?', exampleVi: 'Hôm qua bạn đã làm gì?' },
    ],
    grammar: [
      {
        titleVi: 'Thì Quá khứ đơn (Past Simple)',
        formula: 'S + V2/V-ed | Câu hỏi: Did + S + V nguyên thể?',
        explanationVi: 'Khi đã có "did" hoặc "didn\'t" ở câu hỏi/phủ định, động từ chính quay về NGUYÊN THỂ (Did you go?, không dùng Did you went?).',
        examples: [
          { en: 'I did my homework last night.', vi: 'Tối qua mình đã làm bài tập.' },
          { en: 'Did you watch TV? – Yes, I did.', vi: 'Bạn có xem tivi không? – Có.' },
        ],
      },
    ],
    proTips: [
      'Dấu hiệu nhận biết quá khứ đơn: yesterday (hôm qua), last week (tuần trước), ago (cách đây).',
    ],
  },
  {
    unitId: 'g5-u2',
    objectivesVi: [
      'So sánh 2 sự vật bằng So sánh hơn (Comparative).',
      'Nói về vật nổi bật nhất bằng So sánh nhất (Superlative).',
    ],
    vocab: [
      { word: 'Taller / Tallest', phonetic: '/ˈtɔː.lər/', meaningVi: 'cao hơn / cao nhất', emoji: '🦒', exampleEn: 'A giraffe is taller than a horse.', exampleVi: 'Hươu cao cổ cao hơn ngựa.' },
      { word: 'Bigger / Biggest', phonetic: '/ˈbɪɡ.ər/', meaningVi: 'to hơn / to nhất', emoji: '🐘', exampleEn: 'The elephant is the biggest.', exampleVi: 'Con voi là to lớn nhất.' },
      { word: 'Faster / Fastest', phonetic: '/ˈfɑː.stər/', meaningVi: 'nhanh hơn / nhanh nhất', emoji: '🐆', exampleEn: 'A cheetah is faster than a dog.', exampleVi: 'Báo săn nhanh hơn chó.' },
      { word: 'Better / Best', phonetic: '/ˈbet.ər/', meaningVi: 'tốt hơn / tốt nhất', emoji: '🏆', exampleEn: 'This book is better than that one.', exampleVi: 'Quyển sách này hay hơn quyển kia.' },
      { word: 'More beautiful', phonetic: '/mɔːr ˈbjuː.tɪ.fəl/', meaningVi: 'đẹp hơn', emoji: '🌺', exampleEn: 'Roses are more beautiful.', exampleVi: 'Hoa hồng đẹp hơn.' },
      { word: 'More interesting', phonetic: '/mɔːr ˈɪn.trəs.tɪŋ/', meaningVi: 'thú vị hơn', emoji: '📚', exampleEn: 'This story is more interesting.', exampleVi: 'Câu chuyện này thú vị hơn.' },
    ],
    grammar: [
      {
        titleVi: 'So sánh hơn & So sánh nhất',
        formula: 'Ngắn: adj-er + than / the adj-est | Dài: more + adj + than / the most + adj',
        explanationVi: 'Có "than" là so sánh hơn; có "the" đứng trước là so sánh nhất. Tính từ bất quy tắc: good → better → best.',
        examples: [
          { en: 'Nam is taller than Minh.', vi: 'Nam cao hơn Minh.' },
          { en: 'Ha Long Bay is the most beautiful.', vi: 'Vịnh Hạ Long đẹp nhất.' },
        ],
      },
    ],
    proTips: [
      'Nhìn thấy "than" → chọn đuôi "-er" hoặc "more". Nhìn thấy "the" → chọn đuôi "-est" hoặc "most".',
    ],
  },
  {
    unitId: 'g5-u3',
    objectivesVi: [
      'Nói về dự định, kế hoạch trong tương lai gần.',
      'Đặt câu hỏi "Bạn dự định làm gì vào cuối tuần này?".',
    ],
    vocab: [
      { word: 'Be going to', phonetic: '/ˈɡəʊ.ɪŋ tuː/', meaningVi: 'dự định sẽ', emoji: '🗓️', exampleEn: 'I am going to visit Hue.', exampleVi: 'Mình dự định đi thăm Huế.' },
      { word: 'Tomorrow', phonetic: '/təˈmɒr.əʊ/', meaningVi: 'ngày mai', emoji: '🌅', exampleEn: 'We are going to swim tomorrow.', exampleVi: 'Ngày mai chúng mình sẽ đi bơi.' },
      { word: 'Next weekend', phonetic: '/nekst ˌwiːkˈend/', meaningVi: 'cuối tuần tới', emoji: '🎡', exampleEn: 'What are you going to do next weekend?', exampleVi: 'Cuối tuần tới bạn định làm gì?' },
      { word: 'Picnic', phonetic: '/ˈpɪk.nɪk/', meaningVi: 'chuyến dã ngoại', emoji: '🧺', exampleEn: 'We are going to have a picnic.', exampleVi: 'Chúng mình sẽ đi dã ngoại.' },
      { word: 'Explore', phonetic: '/ɪkˈsplɔːr/', meaningVi: 'khám phá', emoji: '🧭', exampleEn: 'He is going to explore the caves.', exampleVi: 'Cậu ấy sẽ khám phá hang động.' },
      { word: 'Holiday', phonetic: '/ˈhɒl.ə.deɪ/', meaningVi: 'kỳ nghỉ', emoji: '🏖️', exampleEn: 'Have a nice holiday!', exampleVi: 'Chúc kỳ nghỉ vui vẻ!' },
    ],
    grammar: [
      {
        titleVi: 'Cấu trúc dự định tương lai (be going to)',
        formula: 'S + am/is/are + going to + V (nguyên thể)',
        explanationVi: 'Dùng khi đã có kế hoạch từ trước. Nhớ chia am/is/are phù hợp với chủ ngữ và giữ nguyên động từ sau "to".',
        examples: [
          { en: 'She is going to bake a cake.', vi: 'Cô ấy dự định sẽ nướng bánh.' },
          { en: 'They are going to play football tomorrow.', vi: 'Ngày mai họ sẽ đá bóng.' },
        ],
      },
    ],
    proTips: [
      'Đừng quên động từ "to be" (am/is/are) trước "going to" nhé!',
    ],
  },
  {
    unitId: 'g5-u4',
    objectivesVi: [
      'Nói về một số vấn đề sức khỏe thường gặp.',
      'Đưa ra lời khuyên lịch sự bằng "should / shouldn\'t".',
    ],
    vocab: [
      { word: 'Headache', phonetic: '/ˈhed.eɪk/', meaningVi: 'đau đầu', emoji: '🤕', exampleEn: 'I have a headache.', exampleVi: 'Mình bị đau đầu.' },
      { word: 'Toothache', phonetic: '/ˈtuːθ.eɪk/', meaningVi: 'đau răng', emoji: '🦷', exampleEn: 'You shouldn\'t eat too many sweets.', exampleVi: 'Bạn không nên ăn quá nhiều kẹo.' },
      { word: 'Fever', phonetic: '/ˈfiː.vər/', meaningVi: 'bị sốt', emoji: '🤒', exampleEn: 'He has a high fever.', exampleVi: 'Cậu ấy bị sốt cao.' },
      { word: 'Sore throat', phonetic: '/sɔːr θrəʊt/', meaningVi: 'đau họng', emoji: '😷', exampleEn: 'Drink warm water for a sore throat.', exampleVi: 'Hãy uống nước ấm khi đau họng.' },
      { word: 'Dentist', phonetic: '/ˈden.tɪst/', meaningVi: 'nha sĩ', emoji: '🩺', exampleEn: 'You should see the dentist.', exampleVi: 'Bạn nên đi khám nha sĩ.' },
      { word: 'Take a rest', phonetic: '/teɪk ə rest/', meaningVi: 'nghỉ ngơi', emoji: '🛋️', exampleEn: 'You should take a rest.', exampleVi: 'Bạn nên nghỉ ngơi.' },
    ],
    grammar: [
      {
        titleVi: 'Đưa ra lời khuyên (Should / Shouldn\'t)',
        formula: 'You should + V nguyên thể (Nên) | You shouldn\'t + V nguyên thể (Không nên)',
        explanationVi: '"Should" là động từ khuyết thiếu, theo sau luôn là động từ nguyên thể không "to".',
        examples: [
          { en: 'You should brush your teeth twice a day.', vi: 'Bạn nên đánh răng 2 lần một ngày.' },
          { en: 'You shouldn\'t carry heavy things.', vi: 'Bạn không nên mang vật nặng.' },
        ],
      },
    ],
    proTips: [
      'Đuôi "-ache" nghĩa là đau: Head + ache = đau đầu, Tooth + ache = đau răng, Stomach + ache = đau bụng!',
    ],
  },
  {
    unitId: 'g5-u5',
    objectivesVi: [
      'Kể lại câu chuyện hoặc kỷ niệm bằng thì Quá khứ đơn.',
      'Dùng từ nối trình tự: First, Then, Finally.',
    ],
    vocab: [
      { word: 'Story', phonetic: '/ˈstɔː.ri/', meaningVi: 'câu chuyện', emoji: '📖', exampleEn: 'Tell me a fairy story.', exampleVi: 'Kể cho mình nghe một câu chuyện cổ tích.' },
      { word: 'Character', phonetic: '/ˈkær.ək.tər/', meaningVi: 'nhân vật', emoji: '🦸', exampleEn: 'Who is your favourite character?', exampleVi: 'Nhân vật yêu thích của bạn là ai?' },
      { word: 'Brave', phonetic: '/breɪv/', meaningVi: 'dũng cảm', emoji: '🛡️', exampleEn: 'The prince was brave.', exampleVi: 'Hoàng tử rất dũng cảm.' },
      { word: 'Clever', phonetic: '/ˈklev.ər/', meaningVi: 'thông minh, lanh lợi', emoji: '🦊', exampleEn: 'The fox is clever.', exampleVi: 'Con cáo rất khôn ngoan.' },
      { word: 'Kind', phonetic: '/kaɪnd/', meaningVi: 'tốt bụng', emoji: '💝', exampleEn: 'Tam was very kind.', exampleVi: 'Cô Tấm rất tốt bụng.' },
      { word: 'Finally', phonetic: '/ˈfaɪ.nəl.i/', meaningVi: 'cuối cùng', emoji: '✨', exampleEn: 'Finally, they lived happily.', exampleVi: 'Cuối cùng, họ sống hạnh phúc.' },
    ],
    grammar: [
      {
        titleVi: 'Kể chuyện theo trình tự',
        formula: 'First, ... → Then, ... → Finally, ...',
        explanationVi: 'Khi kể lại một sự kiện hoặc câu chuyện trong quá khứ, dùng từ nối giúp mạch văn rõ ràng và hay hơn.',
        examples: [
          { en: 'First, we visited the museum. Then, we had lunch.', vi: 'Đầu tiên, chúng mình thăm bảo tàng. Sau đó, chúng mình ăn trưa.' },
        ],
      },
    ],
    proTips: [
      'Hỏi tính cách nhân vật: "What is [nhân vật] like?" (Nhân vật đó tính cách thế nào?).',
    ],
  },
  {
    unitId: 'g5-u6',
    objectivesVi: [
      'Gọi tên 4 mùa trong năm và hoạt động du lịch đặc trưng.',
      'Hỏi đường và phương tiện đi du lịch.',
    ],
    vocab: [
      { word: 'Spring', phonetic: '/sprɪŋ/', meaningVi: 'mùa xuân', emoji: '🌸', exampleEn: 'Flowers bloom in spring.', exampleVi: 'Hoa nở vào mùa xuân.' },
      { word: 'Summer', phonetic: '/ˈsʌm.ər/', meaningVi: 'mùa hè', emoji: '🏖️', exampleEn: 'We go to the beach in summer.', exampleVi: 'Chúng mình đi biển vào mùa hè.' },
      { word: 'Autumn / Fall', phonetic: '/ˈɔː.təm/', meaningVi: 'mùa thu', emoji: '🍂', exampleEn: 'The weather is cool in autumn.', exampleVi: 'Thời tiết mát mẻ vào mùa thu.' },
      { word: 'Winter', phonetic: '/ˈwɪn.tər/', meaningVi: 'mùa đông', emoji: '⛄', exampleEn: 'It is cold in winter.', exampleVi: 'Trời lạnh vào mùa đông.' },
      { word: 'Beach', phonetic: '/biːtʃ/', meaningVi: 'bãi biển', emoji: '🌊', exampleEn: 'Let\'s swim at the beach.', exampleVi: 'Cùng tắm biển nào.' },
      { word: 'Train / Plane', phonetic: '/treɪn/', meaningVi: 'tàu hỏa / máy bay', emoji: '✈️', exampleEn: 'We went by plane.', exampleVi: 'Chúng mình đã đi bằng máy bay.' },
    ],
    grammar: [
      {
        titleVi: 'Hỏi phương tiện đi lại',
        formula: 'How did you get there? → I went by + [phương tiện].',
        explanationVi: 'Trước tên các phương tiện giao thông (bus, train, plane, car), dùng giới từ "by" và KHÔNG có "a/the". Riêng đi bộ là "on foot".',
        examples: [
          { en: 'I went to Da Nang by plane.', vi: 'Mình đã đi Đà Nẵng bằng máy bay.' },
          { en: 'She goes to school on foot.', vi: 'Bạn ấy đi bộ đến trường.' },
        ],
      },
    ],
    proTips: [
      'Nhớ cặp: "by + phương tiện" (by bus, by train) nhưng đi bộ lại dùng "on foot"!',
    ],
  },
];

export function getLessonGuideByUnit(unitId: string): LessonGuide | undefined {
  return LESSON_GUIDES.find((guide) => guide.unitId === unitId);
}
