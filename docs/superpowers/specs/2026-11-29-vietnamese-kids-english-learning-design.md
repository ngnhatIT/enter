# Thiết kế Ứng dụng Web Học Tiếng Anh Tiểu Học (Lớp 1 – Lớp 5 Việt Nam)

**Ngày:** 2026-11-29  
**Mục tiêu:** Xây dựng website học và làm bài tập tiếng Anh cho học sinh tiểu học Việt Nam (lớp 1–5) giúp trẻ học hiệu quả nhất bằng cơ chế **gợi ý từng bước, giải thích chi tiết từng đáp án sai bằng tiếng Việt, phát âm chuẩn và ôn tập lại câu hay sai**.

---

## 1. Mục tiêu sư phạm & Trải nghiệm người dùng
- **Không chỉ chấm Đúng/Sai:** Mọi lựa chọn sai đều có lời giải thích cụ thể vì sao sai (theo đúng lỗi tư duy của đáp án đó), kèm giải thích đáp án đúng và mẹo ghi nhớ ngắn gọn bằng tiếng Việt dễ hiểu cho trẻ 6–11 tuổi.
- **2 chế độ phản hồi linh hoạt** (nút chuyển đổi trực tiếp trên thanh điều khiển khi làm bài):
  1. **Tự suy nghĩ (Mặc định):**
     - Sai lần 1: Rung nhẹ, hiện **Gợi ý của bạn Cú Mèo** (không lộ đáp án), tự động đọc lại phát âm tiếng Anh để bé thử chọn lại.
     - Sai lần 2 (hoặc bé bấm *"Xem giải thích"*): Hiện **Thẻ Giải Thích Chi Tiết** (vì sao phương án bé chọn chưa đúng + vì sao đáp án đúng là chính xác + mẹo nhớ) và tự động lưu câu này vào kho **"Câu hay sai"**.
  2. **Giải thích ngay:**
     - Chọn sai là hiện ngay **Thẻ Giải Thích Chi Tiết** và lưu vào kho **"Câu hay sai"**, sau đó bé bấm *"Tiếp tục"*.
- **Tâm lý tích cực:** Không trừ điểm âm, không phạt nặng; thưởng Sao (⭐), Chuỗi ngày học (🔥) và Huy hiệu (🏅) khi hoàn thành bài hoặc tự sửa đúng sau gợi ý.

---

## 2. Kiến trúc kỹ thuật
- **Stack:** React + Vite + TypeScript + Tailwind CSS (chạy hoàn toàn phía client, không cần backend hay API key).
- **Kiểm thử:** Vitest + React Testing Library cho logic bài tập, giải thích và tiến độ; kiểm tra giao diện thực tế trên trình duyệt bằng Chrome DevTools.
- **Cấu trúc thư mục (`src/`):**
  ```text
  src/
  ├── types/
  │   └── curriculum.ts       # Kiểu dữ liệu chặt chẽ cho Grade, Unit, Question, Progress
  ├── data/
  │   ├── grade1.ts           # Dữ liệu Lớp 1 (4 chủ đề, 6-8 câu/chủ đề)
  │   ├── grade2.ts           # Dữ liệu Lớp 2
  │   ├── grade3.ts           # Dữ liệu Lớp 3
  │   ├── grade4.ts           # Dữ liệu Lớp 4
  │   ├── grade5.ts           # Dữ liệu Lớp 5
  │   └── index.ts            # Tổng hợp & helper truy vấn theo lớp/chủ đề/id
  ├── engine/
  │   ├── feedback.ts         # Logic xử lý 2 chế độ (hint-first vs instant), chấm câu
  │   ├── mistakes.ts         # Quản lý kho "Câu hay sai" & trạng thái đã nắm vững
  │   └── storage.ts          # Đọc/ghi localStorage, xuất/nhập JSON, tính sao & huy hiệu
  ├── services/
  │   └── speech.ts           # Web Speech API (en-US, tốc độ 1.0x và 0.75x chậm cho bé)
  ├── components/
  │   ├── Header.tsx          # Chọn lớp nhanh, nút đổi chế độ phản hồi, mở Góc phụ huynh
  │   ├── GradeSelector.tsx   # Trang chủ chọn Lớp 1–5 & các Chủ đề (Units)
  │   ├── ExerciseRunner.tsx  # Điều phối phiên làm bài, thanh tiến độ, thẻ gợi ý/giải thích
  │   ├── questions/
  │   │   ├── MultipleChoiceQuestion.tsx  # Trắc nghiệm hình ảnh/từ vựng + Nghe-chọn
  │   │   ├── FillBlankQuestion.tsx       # Điền từ bằng mảnh ghép (chip)
  │   │   └── OrderWordsQuestion.tsx      # Sắp xếp thẻ từ thành câu hoàn chỉnh
  │   ├── MistakeReview.tsx   # Màn hình ôn tập riêng các câu bé hay sai
  │   ├── SummaryModal.tsx    # Tổng kết sao, huy hiệu, câu cần ôn sau khi xong bài
  │   └── ParentDashboard.tsx # Góc phụ huynh (khóa bằng phép tính nhỏ)
  └── App.tsx
  ```

---

## 3. Mô hình dữ liệu cốt lõi (`src/types/curriculum.ts`)
Mỗi câu hỏi (`Question`) bắt buộc có đủ thông tin sư phạm để TypeScript kiểm tra ở thời điểm biên dịch:
- **Dùng chung (`BaseQuestion`):**
  - `id: string`
  - `grade: 1 | 2 | 3 | 4 | 5`
  - `unitId: string`
  - `type: 'multiple-choice' | 'listen-choose' | 'fill-blank' | 'order-words'`
  - `promptVi: string` (đề bài / hướng dẫn tiếng Việt rõ ràng)
  - `promptEn?: string` (câu tiếng Anh hoặc từ cần nghe)
  - `visual?: string` (emoji hoặc icon minh họa trực quan)
  - `audioText: string` (văn bản tiếng Anh dùng cho Web Speech API)
  - `hint: string` (gợi ý nhẹ bằng tiếng Việt, không lộ đáp án)
  - `explanation: string` (giải thích chi tiết vì sao đáp án đúng)
  - `memoryTip: string` (mẹo ghi nhớ ngắn cho trẻ tiểu học)
- **Theo từng dạng bài:**
  - `multiple-choice` / `listen-choose`:
    - `options: { id: string; text: string; visual?: string; wrongReason?: string }[]`
    - `correctOptionId: string`
    - Mọi phương án sai đều có `wrongReason` giải thích cụ thể vì sao lựa chọn đó sai.
  - `fill-blank`:
    - `sentenceParts: [string, string]` (phần trước và sau chỗ trống `___`)
    - `choices: { id: string; text: string; wrongReason?: string }[]`
    - `correctChoiceId: string`
  - `order-words`:
    - `words: string[]` (danh sách thẻ từ sẽ được xáo trộn)
    - `correctSentence: string`
    - `grammarPattern: string` (cấu trúc câu mẫu hiển thị khi bé xếp sai, ví dụ: `Chủ ngữ + like/likes + V-ing`)

---

## 4. Nội dung Chương trình (Lớp 1 – Lớp 5)
Mỗi lớp gồm **4 chủ đề trọng tâm**, mỗi chủ đề gồm **6 câu hỏi** đa dạng (tổng **120 câu hỏi** chất lượng cao, có đầy đủ gợi ý và giải thích từng đáp án sai):
- **Lớp 1:** Chữ cái & Âm (Phonics A–Z), Màu sắc (Colors), Số đếm 1–10 (Numbers), Gia đình (Family).
- **Lớp 2:** Động vật (Animals), Đồ dùng học tập (School Things), Đồ ăn & Thức uống (Food & Drinks), Bộ phận cơ thể (Body Parts).
- **Lớp 3:** Chào hỏi & Giới thiệu (Greetings), Lớp học & Trường học (My School), Bạn bè & Tính từ (Friends), Thời tiết & Động từ *to be* (Weather).
- **Lớp 4:** Giờ giấc & Hoạt động hằng ngày (Daily Routines), Sở thích với *like + V-ing* (Hobbies), Khả năng với *can / can't* (Abilities), Tháng & Sinh nhật (Months & Birthdays).
- **Lớp 5:** Thì Quá khứ đơn (Past Simple), So sánh hơn & So sánh nhất (Comparatives), Dự định với *be going to* (Future Plans), Sức khỏe & Lời khuyên *should* (Health).

---

## 5. Tiến độ, Kho "Câu hay sai" & Góc Phụ Huynh
- **Lưu trữ (`localStorage`):**
  - Điểm sao và trạng thái hoàn thành của từng Unit.
  - Kho `mistakes`: Lưu `questionId`, số lần sai, phương án hay chọn nhầm gần nhất, và `correctStreak` (khi bé ôn lại và làm đúng 2 lần liên tiếp thì đánh dấu *Đã nắm vững* và gỡ khỏi danh sách cần ôn).
  - Cài đặt `feedbackMode`: `'hint-first' | 'instant'`.
- **Góc Phụ Huynh:**
  - Bảo vệ bằng phép tính cộng đơn giản (ví dụ `7 + 8 = ?`) để trẻ nhỏ không bấm nhầm vào sửa dữ liệu.
  - Hiển thị: Tổng sao, số câu đã làm, tỷ lệ đúng theo từng Lớp (1–5), danh sách các câu bé hay sai kèm lỗi cụ thể để bố mẹ kèm thêm, nút **Xuất/Nhập tiến độ (JSON)** và **Đặt lại dữ liệu**.
