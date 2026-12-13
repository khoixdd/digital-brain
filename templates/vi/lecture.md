---
title: "Bài {site-number} — {topic}"
note_id: "{subject-slug}-{topic-slug}"
lang: vi
type: article
description: "{Sau bài học, người đọc tự làm được gì?}"
subject: "{subject-slug}"
tags: ["{subject-slug}", "lecture", "{topic-slug}"]
sources:
  - "{Verified attribution}, {descriptive topic} (local lecture, pp. {range})"
created: "YYYY-MM-DD"
modified: "YYYY-MM-DD"
content_status: draft
review_status: unreviewed
source_type: lecture-derived
copyright_review: pending
visibility: default
publish: false
translation_status: outdated
source_revision: ""
---

<!-- New drafts only. Keep existing IDs, order and visibility on revision. Use a site number only where the subject has a sequence. Replace prompts, remove unused sections and renumber. Remove the draft notice when complete. -->

> [!warning] Bản nháp
> {Nêu rõ những phần chưa hoàn thiện.}

> [!info] Cách đọc ghi chú này
> **Nguồn** — {Ghi tác giả và tên mô tả tài liệu. Nói rõ S chỉ trang PDF hay số in trên slide, kể cả khi hai cách đánh số lệch nhau.}
> **Thứ tự đọc** — {Giải thích vị trí bài học và phân biệt số thứ tự trên website với số của tài liệu gốc.}
> **Phạm vi** — {Nêu nội dung đã giải thích, phần còn thiếu, ví dụ bổ sung, đính chính và tình trạng duyệt của tác giả.}

## Vì sao bài này quan trọng

{Bắt đầu bằng một quyết định hoặc dự đoán cụ thể. Chỉ ra giới hạn của cách làm quen thuộc. Giới thiệu ý tưởng mới bằng lời dễ hiểu rồi quay lại giải bài toán đó ở phần sau.}

**Lộ trình**

1. {Xác định các đối tượng và quan hệ giữa chúng.} (S{range})
2. {Theo dõi từng bước của cơ chế chính và giải thích kết quả.} (S{range})
3. {So sánh các cách làm, thử trường hợp biên và vận dụng kết quả.} (S{range})

**Trước khi bắt đầu** — [[vi/Library/{subject-slug}/{prerequisite}|{Khái niệm}]] · {Nêu kỹ năng cần dùng và ôn nhanh phần liên quan.}

## 1. {Bài toán và cách biểu diễn} (S{range})

### 1.1 {Khái niệm đầu tiên}

{Định nghĩa thuật ngữ ngay lần đầu dùng. Cho biết dữ kiện, điều cần suy ra và tiêu chí để biết kết quả đúng. Đưa ra ví dụ tự soạn nhỏ nhất đủ minh họa.}

| Ký hiệu hoặc đối tượng | Ý nghĩa và đơn vị | Giá trị trong ví dụ |
| --- | --- | --- |
| {đầu vào} | {kiểu, kích thước hoặc vai trò} | {giá trị} |
| {đầu ra} | {cách diễn giải} | {mục tiêu} |

> [!question]- Tự kiểm tra — {dự đoán một kết quả trước khi đọc tiếp}
> {Giải thích đáp án và chỉ ra dữ kiện giúp loại một lựa chọn dễ nhầm.}

## 2. {Cơ chế chính} (S{range})

<!-- Repeat this pattern for every major mechanism. Adapt the trace to the discipline. Keep the explanation visible even when the worked solution is collapsed. -->

### 2.1 {Vì sao từng bước có tác dụng}

{Giải thích trực giác trước khi nêu quy tắc. Làm rõ ký hiệu, giả định, kích thước và cách đánh chỉ số. Giải thích từng bước suy ra công thức và ý nghĩa kết quả. Với chủ đề định tính, xác định tiêu chí quyết định và các ràng buộc mâu thuẫn.}

{Dùng sơ đồ Mermaid tự vẽ hoặc bảng theo dõi khi hữu ích. Đi theo một nhánh, giải thích mũi tên hoặc cột và liên hệ với ví dụ.}

### 2.2 {Giải từng bước ví dụ xuyên suốt}

{Đặt câu hỏi cụ thể với dữ kiện ở phần 1. Cung cấp đủ thông tin để người đọc tự thử trước khi mở lời giải.}

> [!example]- Supplementary — {lời giải chi tiết}
> 1. {Ghi giá trị ban đầu và lý do chọn bước đầu tiên.}
> 2. {Thay số hoặc ghi các trạng thái trung gian. Giải thích điều gì thay đổi và điều gì giữ nguyên.}
> 3. {Diễn giải kết quả trong tình huống ban đầu. Kiểm tra lại bằng cách khác hoặc bằng một bất biến.}

> [!question]- Tự kiểm tra — {thay đổi một dữ kiện hoặc giả định}
> {Tính lại hoặc suy luận từng bước. Giải thích vì sao kết quả thay đổi hoặc giữ nguyên.}

## 3. {Phương án khác, giới hạn và ứng dụng} (S{range})

{So sánh các phương án trên cùng tình huống. Giải thích sự đánh đổi, nêu một trường hợp thất bại và cách nhận biết. Trả lời câu hỏi đầu bài và chỉ ra một ứng dụng thực tế.}

<!-- Keep this callout only for an actual ambiguity, convention difference or error. -->

> [!note] Supplementary — {giải thích quy ước hoặc đính chính, S{page}}
> {Nêu quy ước của nguồn và điều kiện áp dụng. Nếu đính chính, hãy chứng minh bằng phép suy dẫn, phản ví dụ hoặc nguồn đã kiểm chứng.}

## 4. Supplementary — {thực hành hoặc thí nghiệm}

{Đề nghị người đọc dự đoán kết quả. Nêu đầu vào, giả định và đối tượng so sánh. Nếu có code, chèn khối lệnh hoàn chỉnh chạy được và kết quả thực tế. Với bài định tính, phân tích tình huống thứ hai và giải thích quyết định.}

{Đối chiếu với kết quả tính tay. Với thí nghiệm, nêu mốc so sánh, chỉ số, seed và độ biến động khi phù hợp. Giải thích các trục biểu đồ, kết quả bất ngờ và giới hạn kết luận. Phân biệt lần chạy của bài với thí nghiệm trong nguồn.}

## Những nhầm lẫn thường gặp và điểm cần phân biệt

- **{Cặp dễ nhầm}** — {Nêu trường hợp mà việc phân biệt làm thay đổi đáp án.}
- **{Lỗi thường gặp}** — {Chỉ ra dấu hiệu và cách sửa.}

## Tóm tắt

| Câu hỏi | Trả lời | Khi nào áp dụng |
| --- | --- | --- |
| {Mỗi mục tiêu học một hàng} | {Cơ chế hoặc quy tắc} | {Giả định hoặc giới hạn} |

## Thuật ngữ chính

| Thuật ngữ | Ý nghĩa |
| --- | --- |
| {English term} | {Giải thích tự nhiên bằng tiếng Việt, gắn với ví dụ} |

## Câu hỏi ôn tập

1. {Định nghĩa khái niệm chính trong ngữ cảnh cụ thể.}
2. {Phân biệt hai khái niệm gần nhau.}
3. {Chọn cách biểu diễn hoặc phương pháp.}
4. {Theo dõi từng bước với đầu vào mới.}
5. {Tính hoặc giải thích một kết quả trung gian.}
6. {Dự đoán tác động khi đổi một giả định.}
7. {Tìm lỗi trong một lời giải đề xuất.}
8. {Diễn giải kết quả, biểu đồ hoặc tình huống.}
9. {Chỉ ra giới hạn hoặc phản ví dụ.}
10. {Vận dụng kiến thức vào bối cảnh khác.}

> [!question]- Supplementary — đáp án gợi ý
> 1. {Định nghĩa và ví dụ.}
> 2. {Điểm khác biệt quyết định.}
> 3. {Lựa chọn và lý do.}
> 4. {Các trạng thái trung gian và kết quả.}
> 5. {Phép tính hoặc lập luận.}
> 6. {Điều kiện thay đổi và hệ quả.}
> 7. {Bước sai đầu tiên và cách sửa.}
> 8. {Bằng chứng và cách diễn giải.}
> 9. {Trường hợp biên và giải thích.}
> 10. {Áp dụng quy tắc và kiểm tra giả định.}

## Tài liệu tham khảo

- {Verified attribution}, *{descriptive title}*, local lecture, {page ranges}.
- {Author}, *{public source}*, {edition or date, section, verified URL and relevant claim}.

<!-- Keep only links to existing published notes. Remove all authoring comments before publication. -->

[[vi/Library/{subject-slug}/{previous}|Trước · {topic}]] · [[vi/Library/{subject-slug}/index|{Chủ đề}]] · [[vi/Library/{subject-slug}/study-review|Ôn tập]] · [[vi/Library/{subject-slug}/{next}|Tiếp · {topic}]]
