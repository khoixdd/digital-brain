---
title: Bài 8 — Kiểm chứng và thẩm định phần mềm (Verification and Validation)
note_id: software-engineering-verification-and-validation
lang: vi
type: article
order: 8
sources:
  - Software Verification and Validation (local teaching source) (slides 1–28)
reading: Ian Sommerville, Software Engineering, 10th ed., Chapter 8
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: 58f16e5d9561
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Software Verification and Validation (local teaching source)` (28 slide). **(S19)** nghĩa là "slide 19". Bài thực hành review chéo (S28) được mô tả nhưng không thực hiện.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide; ví dụ phân tích tĩnh được biên dịch bằng clang 18 và các cảnh báo thật được hiển thị. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/uml-and-c4|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-testing|Bài tiếp]]

## Vì sao bài này quan trọng

Làm sao biết phần mềm bạn làm ra có tốt không? Ở đây ẩn hai câu hỏi khác nhau: phần mềm có làm đúng như **đặc tả** không, và nó có phải là thứ **người dùng thật sự cần** không? Một chương trình có thể theo đặc tả hoàn hảo mà vẫn vô dụng nếu đặc tả sai. Bài này đặt tên cho hai câu hỏi đó là **kiểm chứng (verification)** và **thẩm định (validation)** (V&V), và giới thiệu bốn họ kỹ thuật trả lời chúng: **kiểm thử** (chạy chương trình), **thanh tra (inspection)** (con người đọc tài liệu và code), **phân tích tĩnh tự động** (công cụ đọc code mà không chạy) và **phân tích động** (công cụ quan sát chương trình khi chạy). Bài chuẩn bị cho [[vi/Library/software-engineering/software-testing|Bài 9]] về kiểm thử.

**Lộ trình.**

1. Kiểm chứng và thẩm định, và quy trình V&V (§1).
2. Kiểm thử phần mềm và gỡ lỗi (§2).
3. Thanh tra phần mềm (§3).
4. Phân tích tĩnh tự động (§4).
5. Phân tích động (§5).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/introduction|Bài 1]] (thẩm định là một hoạt động của quy trình) và [[vi/Library/software-engineering/requirements-engineering|Bài 5]] (thẩm định yêu cầu và review).

## 1. Kiểm chứng và thẩm định

Hai câu hỏi của Boehm (S1, S3):

| | Kiểm chứng (verification) | Thẩm định (validation) |
| --- | --- | --- |
| Câu hỏi | "Chúng ta có đang **làm sản phẩm đúng cách** không?" | "Chúng ta có đang **làm đúng sản phẩm** không?" |
| Ý nghĩa | phần mềm tuân theo **đặc tả** | phần mềm làm điều người dùng **thật sự cần** |

V&V là một **quá trình xuyên suốt vòng đời**: nó được áp dụng ở mọi giai đoạn, từ kỹ thuật yêu cầu và lập kế hoạch, qua phân tích và thiết kế, tới cài đặt (S4). Các mục tiêu chính (S4): **phát hiện lỗi**, **đánh giá** phần mềm có hữu ích và dễ dùng không, và **tạo niềm tin** vào nó.

**V&V tĩnh và động** (S5):

| | Thanh tra phần mềm | Kiểm thử phần mềm |
| --- | --- | --- |
| Loại | V&V **tĩnh** | V&V **động** |
| Cách tiếp cận | phân tích tĩnh | thực thi động |
| Phương pháp | xem xét các biểu diễn (tài liệu, mô hình, code) | chạy với dữ liệu kiểm thử |
| Trọng tâm | phát hiện vấn đề | quan sát hành vi và tìm lỗi |

**Mỗi loại áp dụng ở đâu** (S6): thanh tra áp dụng được cho **mọi sản phẩm** (đặc tả yêu cầu, kiến trúc, thiết kế giao diện, thiết kế chi tiết, mã nguồn, các sản phẩm khác); kiểm thử cần thứ gì đó **chạy được** (bản mẫu hoặc chương trình).

> [!note] Bổ sung — hai phép kiểm tra cho cùng một chức năng
> Đặc tả: "một bạn đọc được mượn tối đa 5 cuốn". **Kiểm chứng**: một ca kiểm thử mượn cuốn thứ 6 và kiểm tra hệ thống từ chối. **Thẩm định**: các thủ thư dùng thử hệ thống và xác nhận 5 thật sự là giới hạn họ muốn, và thông báo từ chối dễ hiểu với bạn đọc.

> [!question]- Tự kiểm tra — V&V
> - "Báo cáo hiển thị tổng đúng như đặc tả định nghĩa, nhưng các quản lý muốn số liệu theo từng vùng." Kiểm chứng hay thẩm định đã thất bại? *Thẩm định: sản phẩm được làm đúng cách nhưng không phải sản phẩm đúng (S3).*
> - Có kiểm thử được một tài liệu yêu cầu không? Có thanh tra được không? *Không kiểm thử được (không có gì để chạy); thanh tra được (S6).*

## 2. Kiểm thử phần mềm

**Kiểm thử (testing)** kiểm tra phần mềm để **phát hiện lỗi** và **tạo niềm tin** vào nó; nó được dùng cùng với kiểm chứng tĩnh để V&V bao quát đầy đủ (S8). Ý của Dijkstra (S8): **kiểm thử có thể cho thấy lỗi tồn tại, chứ không chứng minh được lỗi không tồn tại**.

**Kiểm thử và gỡ lỗi** (S9):

| | Kiểm thử | Gỡ lỗi (debugging) |
| --- | --- | --- |
| Mục tiêu | xác lập rằng lỗi **tồn tại** | **định vị và sửa** chúng |
| Ai làm | lập trình viên, kiểm thử viên, khách hàng, … | chủ yếu lập trình viên |

## 3. Thanh tra phần mềm

**Thanh tra (inspection)** xem xét một biểu diễn của hệ thống **mà không chạy nó** (S11). Nó giảm lỗi và rủi ro dự án, áp dụng cho nhiều loại biểu diễn, tìm lỗi mà không cần chạy, và phát hiện điều bất thường (S11). **Thanh tra và kiểm thử bổ sung cho nhau**, không đối lập: nên dùng cả hai; thanh tra kiểm tra được sự tuân thủ đặc tả (S12).

**Thanh tra chương trình** là cách review tài liệu được chính thức hóa, nhằm rõ ràng vào việc **phát hiện lỗi** (S13). Nó tìm lỗi logic, điều bất thường trong code, vi phạm chuẩn lập trình, và các vấn đề tiềm ẩn về hiệu năng hay bảo mật (S13).

**Quy trình thanh tra** (S14):

```mermaid
flowchart LR
  A[Planning] --> B[Overview] --> C[Individual preparation] --> D[Inspection meeting] --> E[Rework] --> F[Follow-up]
```

(Lập kế hoạch → giới thiệu tổng quan → chuẩn bị cá nhân → họp thanh tra → sửa lại → theo dõi.)

**Vai trò** (S15):

| Vai trò | Trách nhiệm |
| --- | --- |
| **Tác giả (author)** | người làm ra chương trình hay tài liệu; sửa các lỗi |
| **Thanh tra viên (inspector)** | tìm lỗi, thiếu sót và mâu thuẫn |
| **Người đọc (reader)** | trình bày code hay tài liệu trong buổi họp |
| **Thư ký (scribe / recorder)** | ghi lại kết quả buổi họp |
| **Người điều phối (moderator)** | quản lý quy trình và điều phối; báo cáo kết quả cho điều phối trưởng |

**Danh sách kiểm tra (checklist)** các lỗi thường gặp dẫn dắt buổi thanh tra; chúng phụ thuộc ngôn ngữ lập trình (S16). Ví dụ: mỗi điều kiện có đúng không? mỗi vòng lặp có chắc chắn dừng không? các câu lệnh ghép có đúng dấu ngoặc không? trong câu lệnh case, đã xử lý mọi trường hợp chưa? có `break` sau mỗi case khi cần không?

> [!note] Bổ sung — review một yêu cầu trước khi chạy code
> Người review đọc "hệ thống phải phản hồi nhanh" có thể đánh dấu nó là không kiểm chứng được trước khi có dòng code nào. Vì vậy với lỗi này, thanh tra rẻ hơn kiểm thử: lỗi phát hiện càng sớm thì sửa càng rẻ (so sánh với [[vi/Library/software-engineering/requirements-engineering|Bài 5]], S39).

> [!question]- Tự kiểm tra — thanh tra
> - Nêu sáu bước của một buổi thanh tra. *Lập kế hoạch, tổng quan, chuẩn bị cá nhân, họp thanh tra, sửa lại, theo dõi (S14).*
> - Ai sửa các lỗi tìm được, ai ghi lại chúng? *Tác giả sửa; thư ký ghi (S15).*

## 4. Phân tích tĩnh tự động

**Bộ phân tích tĩnh (static analyzer)** là công cụ **phân tích cú pháp văn bản chương trình** và cố tìm ra các điều kiện có thể gây lỗi; chúng rất hiệu quả như một **trợ thủ** cho thanh tra, **bổ sung chứ không thay thế** (S18).

Năm giai đoạn (S19–S20):

| Giai đoạn | Tìm ra gì |
| --- | --- |
| **Phân tích luồng điều khiển** | vòng lặp có nhiều điểm vào hoặc ra, **code không bao giờ chạy tới** |
| **Phân tích sử dụng dữ liệu** | **biến chưa khởi tạo**, biến bị ghi hai lần mà không được dùng ở giữa, biến **khai báo nhưng không dùng** |
| **Phân tích giao diện** | sự không nhất quán giữa khai báo hàm và cách dùng chúng |
| **Phân tích luồng thông tin** | sự phụ thuộc của các biến đầu ra; làm nổi bật thông tin cho thanh tra, tự nó không phát hiện bất thường |
| **Phân tích đường đi** | các đường đi qua chương trình và các câu lệnh chạy trên mỗi đường; hữu ích khi review |

Hai giai đoạn cuối tạo ra rất nhiều thông tin và phải được dùng cẩn thận (S20).

Phân tích tĩnh **đặc biệt có giá trị với C** (kiểu yếu: nhiều lỗi lọt qua trình biên dịch) và **kém hiệu quả về chi phí hơn với Java hay C#** (kiểm tra kiểu mạnh đã bắt được nhiều lỗi) (S21).

> [!note] Bổ sung — một chỗ diễn đạt trên S19
> "Biến bị ghi hai lần mà không có phép gán ở giữa" nên hiểu là "bị ghi hai lần **mà không được đọc ở giữa**": giá trị đầu bị ghi đè trước khi có ai dùng, thường là dấu hiệu của một sai sót.

> [!example]- Bổ sung — bộ phân tích tĩnh báo gì (chạy với clang 18)
> ```cpp
> #include <iostream>
>
> int discount(int price) {
>     int rate;              // declared but not initialized
>     int unused = 0;        // declared but never used
>     if (price > 100) {
>         rate = 10;
>     }
>     return price * rate / 100;   // rate may be uninitialized here
>     std::cout << "done\n";       // unreachable
> }
>
> int main() {
>     std::cout << discount(200) << "\n";
> }
> ```
>
> `clang++ -std=c++17 -Wall -Wextra -Wunreachable-code -c sa.cpp` in ra, mà không cần chạy chương trình:
>
> ```text
> sa.cpp:5:9: warning: unused variable 'unused' [-Wunused-variable]
> sa.cpp:10:15: warning: code will never be executed [-Wunreachable-code]
> sa.cpp:6:9: warning: variable 'rate' is used uninitialized whenever 'if' condition is false [-Wsometimes-uninitialized]
> ```
>
> Đây là các phát hiện của phân tích sử dụng dữ liệu (không dùng, chưa khởi tạo) và phân tích luồng điều khiển (không chạy tới) trên S19. Một ca kiểm thử chỉ gọi `discount(200)` sẽ qua và không bao giờ lộ ra `rate` chưa khởi tạo; bộ phân tích xét mọi đường đi.

## 5. Phân tích động

**Phân tích động (dynamic analysis)** phân tích chương trình **bằng cách chạy nó** và quan sát nó thực sự hành xử thế nào (S23): nó chạy chương trình thật, thường với dữ liệu kiểm thử và một bản build có gắn đầu đo, và quan sát việc dùng bộ nhớ, các đường đi được chạy, thời gian và tương tác giữa các luồng. Nó **chỉ thấy những gì được chạy**, nên kết quả chỉ tốt bằng dữ liệu đầu vào (S23).

**Phân tích tĩnh và động** (S24):

| | Phân tích tĩnh | Phân tích động |
| --- | --- | --- |
| Khi nào | không cần chạy chương trình | trong khi chương trình chạy |
| Cần gì | mã nguồn hoặc biểu diễn khác | một bản chạy được cùng dữ liệu kiểm thử |
| Điểm mạnh | xét được mọi đường đi; phát hiện sớm | hành vi thật; phát hiện là lỗi thật sự |
| Hạn chế | cảnh báo nhầm; bỏ sót vấn đề chỉ xuất hiện khi chạy | chỉ bao quát các đường đã chạy |

Cách hoạt động (S25): **gắn đầu đo (instrument)** (thêm đầu dò bằng cờ biên dịch hoặc công cụ khi chạy) → **thực thi** (chạy với test hoặc dữ liệu sinh ra) → **thu thập** (vết: độ bao phủ, truy cập bộ nhớ, thời gian, sự kiện) → **phân tích** (báo lỗi, điểm nóng, code chưa được kiểm thử). Gắn đầu đo làm chương trình chậm đi, nên nó được chạy khi kiểm thử, không phải khi vận hành thật (S25).

Kỹ thuật và công cụ (S26):

| Kỹ thuật | Tìm ra | Công cụ |
| --- | --- | --- |
| Phân tích độ bao phủ | câu lệnh và nhánh nào đã được test chạy | gcov, JaCoCo |
| Phát hiện lỗi bộ nhớ | rò rỉ, tràn bộ đệm, dùng vùng nhớ đã giải phóng | Valgrind, AddressSanitizer |
| Đo hiệu năng (profiling) | thời gian và bộ nhớ được dùng ở đâu | gprof, perf |
| Fuzzing | các lần sập do đầu vào ngẫu nhiên hay biến đổi gây ra | AFL, libFuzzer |
| Kiểm tra đồng thời | tranh chấp dữ liệu và bế tắc | ThreadSanitizer |
| Kiểm tra khẳng định khi chạy | các khẳng định và bất biến bị vi phạm | assert, contracts |

> [!note] Bổ sung — kết hợp bằng chứng thay vì thay thế nhau
> Thanh tra tìm ra một yêu cầu sai; phân tích tĩnh tìm ra một biến chưa khởi tạo trên đường đi không test nào chạm tới; kiểm thử và phân tích động tìm ra lần sập thật sự xảy ra với dữ liệu thật. Không cách nào đơn lẻ chứng minh được phần mềm đúng.

> [!question]- Tự kiểm tra — phân tích
> - Một lỗi rò rỉ bộ nhớ chỉ xuất hiện sau khi máy chủ chạy vài giờ. Phân tích tĩnh hay động? Họ công cụ nào? *Động; phát hiện lỗi bộ nhớ như Valgrind hay AddressSanitizer (S26).*
> - Vì sao phân tích tĩnh có giá trị hơn với C so với Java? *Kiểu yếu của C để nhiều lỗi lọt qua trình biên dịch; kiểu mạnh của Java đã bắt được nhiều lỗi (S21).*
> - Nêu một hạn chế của mỗi loại phân tích. *Tĩnh: cảnh báo nhầm, bỏ sót vấn đề chỉ có khi chạy; động: chỉ thấy các đường đã chạy (S24).*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **Kiểm chứng và thẩm định**: hai câu hỏi và mỗi loại một ví dụ (S1, S3).
> - **Mục tiêu của V&V** và vì sao nó xuyên suốt vòng đời (S4).
> - **V&V tĩnh và động**; mỗi loại áp dụng cho những sản phẩm nào (S5–S6).
> - **Kiểm thử**: mục đích; "có lỗi, không chứng minh không có lỗi"; **kiểm thử và gỡ lỗi** (S8–S9).
> - **Thanh tra**: mục đích, tìm ra gì, **quy trình sáu bước**, **năm vai trò**, checklist; thanh tra và kiểm thử (S11–S16).
> - **Phân tích tĩnh**: **năm giai đoạn** và mỗi giai đoạn tìm ra gì; trợ thủ chứ không thay thế; C và Java (S18–S21).
> - **Phân tích động**: cách hoạt động, bảng so sánh **tĩnh và động**, sáu kỹ thuật kèm mỗi kỹ thuật một công cụ (S23–S26).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Kiểm chứng ≠ thẩm định**: theo đúng đặc tả và đáp ứng nhu cầu thật (S3).
- **Test qua hết không chứng minh là không có lỗi** (S8).
- **Kiểm thử ≠ gỡ lỗi**: phát hiện lỗi tồn tại và định vị, sửa lỗi (S9).
- **Thanh tra và kiểm thử bổ sung cho nhau** (S12).
- **Phân tích tĩnh bổ sung, không thay thế thanh tra** (S18).
- **Phân tích tĩnh có thể cảnh báo nhầm; phân tích động có thể bỏ sót đường chưa chạy** (S24).
- **Thanh tra áp dụng cho tài liệu và thiết kế; kiểm thử cần thứ chạy được** (S6).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| V&V | làm sản phẩm đúng cách (kiểm chứng) và làm đúng sản phẩm (thẩm định) | S1–S3 |
| Quy trình | xuyên suốt vòng đời; tìm lỗi, đánh giá tính hữu ích, tạo niềm tin | S4 |
| Tĩnh và động | thanh tra xem xét biểu diễn; kiểm thử thì chạy | S5–S6 |
| Kiểm thử | cho thấy lỗi tồn tại, không chứng minh không có lỗi; ≠ gỡ lỗi | S8–S9 |
| Thanh tra | review chính thức để tìm lỗi; quy trình, vai trò, checklist | S11–S16 |
| Phân tích tĩnh | luồng điều khiển, sử dụng dữ liệu, giao diện, luồng thông tin, đường đi | S18–S21 |
| Phân tích động | gắn đầu đo, chạy, thu thập, phân tích; bao phủ, bộ nhớ, hiệu năng, fuzzing, đồng thời, khẳng định | S23–S26 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **verification** (kiểm chứng) | kiểm tra phần mềm khớp với đặc tả |
| **validation** (thẩm định) | kiểm tra phần mềm đáp ứng nhu cầu thật của người dùng |
| **static V&V** (V&V tĩnh) | kiểm tra không cần chạy: review, thanh tra, phân tích tĩnh |
| **dynamic V&V** (V&V động) | kiểm tra bằng cách chạy: kiểm thử, phân tích động |
| **defect** (lỗi) | một khiếm khuyết trong phần mềm có thể làm nó hỏng |
| **debugging** (gỡ lỗi) | định vị và sửa một lỗi |
| **inspection** (thanh tra) | review chính thức theo nhóm một tài liệu hay đoạn code để tìm lỗi |
| **moderator / scribe** (người điều phối / thư ký) | điều hành buổi thanh tra / ghi lại kết quả |
| **static analyzer** (bộ phân tích tĩnh) | công cụ đọc mã nguồn để đánh dấu lỗi có thể xảy ra |
| **instrumentation** (gắn đầu đo) | thêm đầu dò vào chương trình để đo việc thực thi |
| **coverage** (độ bao phủ) | câu lệnh hay nhánh nào đã được test chạy |
| **fuzzing** | kiểm thử bằng đầu vào ngẫu nhiên hay biến đổi để gây sập |

## Câu hỏi ôn tập

1. Phát biểu câu hỏi kiểm chứng và thẩm định, và cho một ví dụ kiểm chứng thành công nhưng thẩm định thất bại.
2. Các mục tiêu chính của V&V là gì?
3. So sánh V&V tĩnh và động. Mỗi loại xử lý được những sản phẩm nào?
4. Giải thích "kiểm thử có thể cho thấy lỗi tồn tại, chứ không chứng minh được lỗi không tồn tại".
5. Phân biệt kiểm thử với gỡ lỗi.
6. Mô tả quy trình thanh tra và năm vai trò.
7. Nêu bốn mục trong một checklist thanh tra.
8. Nêu năm giai đoạn của phân tích tĩnh và hai giai đoạn trong đó phát hiện gì.
9. Vì sao phân tích tĩnh có giá trị với C hơn với Java?
10. So sánh phân tích tĩnh và động, và nêu ba kỹ thuật phân tích động kèm mỗi kỹ thuật một công cụ.

> [!question]- Đáp án ngắn
> 1. "Có làm sản phẩm đúng cách không?" / "Có làm đúng sản phẩm không?"; ví dụ một báo cáo đúng hệt đặc tả trong khi các quản lý cần số liệu khác (S3).
> 2. Phát hiện lỗi, đánh giá phần mềm có hữu ích và dễ dùng không, tạo niềm tin (S4).
> 3. Tĩnh: xem xét biểu diễn mà không chạy, mọi sản phẩm; động: chạy với dữ liệu kiểm thử, cần thứ chạy được (S5–S6).
> 4. Một test thất bại cho thấy lỗi tồn tại; test qua chỉ cho thấy các test đó không tìm ra lỗi (S8).
> 5. Kiểm thử xác lập rằng lỗi tồn tại (nhiều người làm); gỡ lỗi định vị và sửa chúng (chủ yếu lập trình viên) (S9).
> 6. Lập kế hoạch, tổng quan, chuẩn bị cá nhân, họp, sửa lại, theo dõi; tác giả, thanh tra viên, người đọc, thư ký, người điều phối (S14–S15).
> 7. Điều kiện đúng; vòng lặp dừng; câu lệnh ghép đúng ngoặc; xử lý mọi case; có `break` sau mỗi case khi cần (S16).
> 8. Luồng điều khiển (code không chạy tới, nhiều điểm vào/ra), sử dụng dữ liệu (biến chưa khởi tạo hay không dùng), giao diện, luồng thông tin, đường đi (S19–S20).
> 9. Kiểu yếu của C để nhiều lỗi lọt qua trình biên dịch; kiểm tra kiểu mạnh của Java đã bắt nhiều lỗi (S21).
> 10. Tĩnh: không chạy, mọi đường đi, sớm, có cảnh báo nhầm; động: hành vi thật, chỉ các đường đã chạy. Bao phủ (gcov), lỗi bộ nhớ (Valgrind), hiệu năng (perf) (cũng như fuzzing với AFL, đồng thời với ThreadSanitizer) (S24, S26).

## Tài liệu tham khảo

- Slide bài giảng: `Software Verification and Validation (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016, Chapter 8.

[[vi/Library/software-engineering/uml-and-c4|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/software-testing|Bài tiếp]]
