---
title: "CS160 — Ôn thi"
note_id: cs160-exam-preparation
lang: vi
type: exam-prep
course: CS160
semester: 2026-2027-HK1
sources:
  - "Lecture notes of this site (see links below)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "7561097f6d97"
tags: [cs160, exam-prep]
publish: true
---

> [!warning] Chỉ phục vụ ôn tập
> Trang này bao quát toàn bộ 24 ghi chú bài giảng CS160 thuộc cả loạt Week nền tảng (`Bài 1.1`–`Bài 10`) và loạt Chủ đề C++ cập nhật (`Chủ đề 1`–`Chủ đề 10`). Trang chỉ chứa danh sách kiểm tra, câu hỏi luyện tập và bảng công thức tham khảo — không chứa lịch thi, hình thức thi, cách chấm điểm hay đề thi bảo mật.

## Cách dùng trang này

Với mỗi phần kiến thức, hãy tự kiểm tra từng mục trong danh sách mà không nhìn ghi chú, sau đó làm các câu hỏi luyện tập trên giấy trước khi mở đáp án thu gọn. Theo các liên kết về từng bài giảng để xem vết chạy từng bước và mã C++17 / Python đã kiểm chứng.

## Phần I — Nền tảng, Kiểu dữ liệu, Biểu diễn và Nhập/Xuất cơ bản

Ghi chú: [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Bài 1.1]] · [[vi/Courses/CS160/Lecture-1-2-Programming-Concepts-and-Data-Representation|Bài 1.2]] · [[vi/Courses/CS160/Lecture-1-3-Cpp-Overview-and-Basics|Bài 1.3]] · [[vi/Courses/CS160/Lecture-1-4-Floating-Point-IEEE754|Bài 1.4]] · [[vi/Courses/CS160/Lecture-2-1-IO-Formatting-and-Text-Files|Bài 2.1]] · [[vi/Courses/CS160/Topic-1-Values-Types-and-Representation|Chủ đề 1]]

**Danh sách kiểm tra**

- [ ] Phân biệt phần cứng, phần mềm hệ thống/ứng dụng, bộ nhớ chính (RAM/cache/bộ nhớ ảo/ROM) và lưu trữ thứ cấp; quy đổi đơn vị bit/byte và bảng mã ASCII.
- [ ] Trình bày chu trình Edit–Compile–Run–Debug, khái niệm máy Turing/thuật toán, lưu đồ (flowchart) và các lớp độ phức tạp Big-O ($O(1)$ đến $O(n!)$).
- [ ] Chọn kiểu số nguyên và dấu phẩy động C++ theo miền giá trị và độ chính xác; giải thích tràn số có dấu (UB), tràn quay vòng không dấu, cắt phần dư phép chia nguyên và mất chính xác `double` tại $2^{53}$.
- [ ] Giải mã và mã hóa số dấu phẩy động **IEEE 754** đơn/kép (`(-1)^s M 2^E`, chuẩn hóa so với phi chuẩn hóa, `inf`, `NaN`, làm tròn chẵn).
- [ ] Sử dụng luồng chuẩn (`cin`, `cout`, `cerr`), `<iomanip>` (`setw`, `setprecision`, `fixed`, `left`/`right`) và thao tác `<fstream>` cơ bản (`open`, `ios::app`, `close`).

**Câu hỏi luyện tập**

1. Vì sao `double x = 9007199254740992.0; (x + 1.0 == x)` cho giá trị `true` trong kiểu `double` chuẩn IEEE 754?
2. Mã hóa số thập phân $5.75$ sang chuẩn IEEE 754 độ chính xác đơn (`32`-bit: 1 bit dấu, 8 bit mũ lệch với $\text{Bias} = 127$, 23 bit phần lẻ).
3. Sự khác nhau giữa `int a = 7 / 2;`, `double b = 7 / 2;` và `double c = 7.0 / 2;` là gì?

> [!example]- Đáp án
> 1. `double` IEEE 754 có $53$ bit phần định trị ($1$ bit ẩn + $52$ bit phần lẻ). Tại $2^{53}$, $\text{ulp}(2^{53}) = 2$, nên $2^{53} + 1$ nằm chính giữa $2^{53}$ và $2^{53} + 2$ và được làm tròn về số chẵn ($2^{53}$).
> 2. $5.75 = 101.11_2 = 1.0111_2 \times 2^2$: dấu $s = 0$, $E = 2 \implies \text{exp} = 2 + 127 = 129 = 10000001_2$, $\text{frac} = 0111000\dots0_2$. Hệ thập lục phân: `0x40B80000`.
> 3. Cả `a` và `b` đều nhận `3` (`3.0` với `b`) vì phép chia nguyên `7 / 2` thực hiện *trước* khi gán vào `double`; `c` nhận `3.5` vì `7.0` ép `2` sang `double`.

## Phần II — Rẽ nhánh, Vòng lặp và Bất biến vòng lặp

Ghi chú: [[vi/Courses/CS160/Lecture-3-1-Conditional-Statements|Bài 3.1]] · [[vi/Courses/CS160/Lecture-3-2-Repetition-and-Loops|Bài 3.2]] · [[vi/Courses/CS160/Topic-2-Decisions-and-Boolean-Logic|Chủ đề 2]] · [[vi/Courses/CS160/Topic-3-Repeated-Computation-and-Invariants|Chủ đề 3]]

**Danh sách kiểm tra**

- [ ] Theo vết `if / else if / else`, lỗi `else` treo (dangling `else`), dấu chấm phẩy rỗng và `switch-case` fall-through so với `break`.
- [ ] Áp dụng độ ưu tiên toán tử (`!` > số học > quan hệ > `&&` > `||`), đánh giá đoản mạch, luật De Morgan và bảng quyết định $2^n$ / bộ kiểm thử MC/DC để phơi bày lỗi logic.
- [ ] So sánh vòng lặp `while`, `do...while` và `for`, tầm vực biến vòng lặp, `break` và `continue`.
- [ ] Chứng minh tính đúng của vòng lặp qua **khởi tạo, duy trì, kết thúc** (hàm biến thiên), đồng thời phát hiện lỗi tràn âm `unsigned`, tràn `INT_MAX` ở điều kiện dừng và chi phí vòng lặp lồng nhau dạng điều hòa $\Theta(n \log n)$.

**Câu hỏi luyện tập**

1. Tìm một bộ đầu vào Boolean `(A, B, C)` phân biệt được `if (A && (B || C))` với bản lỗi `if (A && B)` khi hai ca `(true, true, false)` và `(false, true, true)` đều đã chạy qua.
2. Điều gì xảy ra với `for (unsigned i = 3; i >= 0; --i)` và cách sửa đúng là gì?
3. Ước lượng tổng số lần tăng biến đếm của `for (int i = 1; i <= n; ++i) for (int j = i; j <= n; j += i) ++cnt;` với $n = 8$ và theo tiệm cận.

> [!example]- Đáp án
> 1. `(A=true, B=false, C=true)`: bản gốc trả về `true`, bản lỗi trả về `false`.
> 2. Khi `i == 0`, `--i` quay vòng thành `UINT_MAX`, vẫn thỏa `>= 0` (vòng lặp vô hạn). Sửa bằng `for (unsigned i = 4; i-- > 0; )` hoặc biến đếm có dấu / dịch chỉ số.
> 3. Với $n = 8$: $\sum_{i=1}^{8} \lfloor 8/i \rfloor = 8 + 4 + 2 + 2 + 1 + 1 + 1 + 1 = 20$. Tiệm cận $\sum_{i=1}^{n} \lfloor n/i \rfloor = \Theta(n \log n)$.

## Phần III — Mảng, Chuỗi, Hàm và Struct

Ghi chú: [[vi/Courses/CS160/Lecture-4-Functions-and-Strings|Bài 4]] · [[vi/Courses/CS160/Lecture-5-Arrays-and-Structs|Bài 5]] · [[vi/Courses/CS160/Topic-4-Arrays-and-Indexed-Data|Chủ đề 4]] · [[vi/Courses/CS160/Topic-5-Strings-Functions-and-Contracts|Chủ đề 5]]

**Danh sách kiểm tra**

- [ ] Theo vết truyền tham trị, truyền tham chiếu (`T&`), truyền tham chiếu hằng (`const T&`), rủi ro trùng tên (`f(x, x)`) và quy tắc vòng đời / thay đổi dữ liệu của `std::string_view`.
- [ ] Phân biệt C-string (ký tự kết thúc `'\0'`, `cin.get`, tràn bộ đệm) với `std::string` (`npos`, `substr`, độ dài byte UTF-8 so với số ký tự), và thiết kế bộ phân tích đầu vào cam kết trễ.
- [ ] Theo vết mảng cố định 1D/2D (bố trí theo hàng, suy biến `sizeof` khi truyền vào hàm, `size` so với `capacity`, dịch phải/trái khi chèn/xóa, nén mảng một lượt).
- [ ] Cài đặt và chứng minh **tìm kiếm nhị phân chặn dưới (lower bound)** với bất biến nửa mở `[lo, hi)`.
- [ ] Định nghĩa `struct`, hiểu đệm căn chỉnh bộ nhớ (`sizeof`) và truyền mảng `struct` sạch sẽ.

**Câu hỏi luyện tập**

1. Vì sao kiểm tra `if (s.find(':') != std::string::npos)` ngăn được lỗi âm thầm trong `s.substr(0, p)` khi thiếu dấu `':'`?
2. Chạy tay tìm kiếm nhị phân chặn dưới (`lo = 0, hi = n`, `while (lo < hi)`, `if (a[mid] < target) lo = mid + 1; else hi = mid;`) trên `a = [2, 4, 4, 4, 9]` với `target = 4`.
3. Vì sao `void printLen(int a[]) { std::cout << sizeof(a); }` luôn in `8` (trên hệ 64-bit) bất kể kích thước mảng ở hàm gọi?

> [!example]- Đáp án
> 1. Nếu thiếu `':'`, `find` trả về `npos` (giá trị `size_t` lớn nhất); `s.substr(0, npos)` trả về nguyên chuỗi và `p + 1` tràn vòng về `0` (`s.substr(0)` lại trả về nguyên chuỗi!).
> 2. Khởi đầu `lo=0, hi=5`: `mid=2` (`a[2]=4 >= 4` $\to$ `hi=2`); `lo=0, hi=2`: `mid=1` (`a[1]=4 >= 4` $\to$ `hi=1`); `lo=0, hi=1`: `mid=0` (`a[0]=2 < 4` $\to$ `lo=1`). Kết thúc ở `lo == hi == 1` (chỉ số của số `4` đầu tiên).
> 3. Tham số mảng trong C++ suy biến thành con trỏ (`int* a`), nên `sizeof(a)` trả về `sizeof(int*)` ($8$ byte trên máy 64-bit), không phải số byte của mảng.

## Phần IV — Bộ nhớ động, Con trỏ và Danh sách liên kết

Ghi chú: [[vi/Courses/CS160/Lecture-7-1-Pointers-and-Dynamic-Memory|Bài 7.1]] · [[vi/Courses/CS160/Lecture-7-2-Dynamic-Arrays-and-Singly-Linked-Lists|Bài 7.2]] · [[vi/Courses/CS160/Lecture-8-Linked-Lists-Doubly-and-Circular|Bài 8]] · [[vi/Courses/CS160/Topic-6-Pointers-Dynamic-Arrays-and-Ownership|Chủ đề 6]] · [[vi/Courses/CS160/Topic-7-Linked-Lists-and-Invariants|Chủ đề 7]]

**Danh sách kiểm tra**

- [ ] Phân biệt cấp phát stack và heap, con trỏ sở hữu (owning) và con trỏ mượn (borrowed), `new[]` / `delete[]`, con trỏ treo, giải phóng hai lần và rò rỉ bộ nhớ (cùng RAII `std::unique_ptr` / `std::vector`).
- [ ] Giải thích vô hiệu hóa con trỏ khi `std::vector::reserve` / tăng dung lượng, và chứng minh chi phí khấu hao $O(1)$ khi nhân đôi dung lượng bằng hàm thế năng $\Phi = 2s - c + 1$.
- [ ] Theo vết danh sách liên kết đơn, đôi (`prev`/`next`) và vòng: trường hợp rỗng, xóa đồng nhất bằng `Node*&` hoặc `Node**`, thứ tự gán `insertAfter` và lỗi bỏ sót phần tử trùng liên tiếp khi xóa.
- [ ] Cài đặt `clone` sâu an toàn ngoại lệ, phát hiện chu trình bằng **thuật toán rùa và thỏ (Floyd)**, và giải thích vì sao một con trỏ `Node*` đơn lẻ không thể xóa nút cuối trong $O(1)$ nếu thiếu nút tiền nhiệm.

**Câu hỏi luyện tập**

1. Vì sao đảo thứ tự hai dòng trong `insertAfter(Node* p, Node* x)` (`p->next = x; x->next = p->next;`) làm hỏng danh sách?
2. Sau `int* p = new int[3]{10, 20, 30}; int* q = p; delete[] p; p = nullptr;`, việc đọc `*q` có hợp lệ không?
3. Vì sao khi xóa mọi số `2` khỏi `[2, 2, 3, 2]` mà luôn chạy `cur = cur->next` sau khi xóa lại bỏ sót số `2` thứ hai?

> [!example]- Đáp án
> 1. Gán `p->next = x` trước làm mất con trỏ duy nhất tới nút kế tiếp cũ, khiến `x->next = p->next` tự trỏ vào chính `x` (tạo vòng lặp tự thân) và rò rỉ phần đuôi danh sách.
> 2. Không — `p = nullptr` chỉ xóa giá trị của `p`; `q` vẫn là bí danh treo trỏ vào vùng heap đã giải phóng, nên truy xuất `*q` là hành vi không xác định (UB).
> 3. Xóa nút hiện tại làm nút kế tiếp dịch vào vị trí hiện tại; nhảy `cur = cur->next` sẽ bước qua số `2` vừa kế cận. Chỉ tiến `cur` khi không xóa.

## Phần V — Tệp văn bản, Ngăn xếp, Hàng đợi và Tệp nhị phân

Ghi chú: [[vi/Courses/CS160/Lecture-9-Stack-and-Queue|Bài 9]] · [[vi/Courses/CS160/Lecture-10-Binary-Files|Bài 10]] · [[vi/Courses/CS160/Topic-8-Text-Files-and-Robust-Input|Chủ đề 8]] · [[vi/Courses/CS160/Topic-9-Stacks-and-Queues|Chủ đề 9]] · [[vi/Courses/CS160/Topic-10-Binary-Files-and-Portable-Formats|Chủ đề 10]]

**Danh sách kiểm tra**

- [ ] Phân biệt các cờ trạng thái luồng (`goodbit`, `eofbit`, `failbit`, `badbit`), giải thích vì sao `while (!in.eof())` đọc lặp/lỗi ở cuối tệp, và viết bộ phân tích cam kết trễ thay thế tệp tạm nguyên tử.
- [ ] Cài đặt ngăn xếp giới hạn và **hàng đợi vòng tròn (circular ring buffer)** (`front`, `size`, `(front + size) % cap`) với hợp đồng lỗi trả về `bool` rõ ràng.
- [ ] Áp dụng **ngăn xếp/hàng đợi hai đầu đơn điệu** (Next Greater Value, cực đại cửa sổ trượt $O(n)$), **BFS** không trọng số, **0–1 BFS** và phân tích khấu hao hàng đợi hai ngăn xếp ($\Phi = 2 \cdot |in|$).
- [ ] Giải thích vì sao ghi trực tiếp struct (`sizeof(std::string)` / padding / endianness) làm hỏng tính khả chuyển nhị phân, mã hóa **varint** chuẩn tắc (loại bỏ mã dài thừa và tràn số), truy cập ngẫu nhiên (`seekg`/`seekp`) và trộn ngoài giới hạn bộ nhớ.

**Câu hỏi luyện tập**

1. Đoạn `std::istringstream in("A\nB"); while (std::getline(in, line)) std::cout << line << ":" << in.eof() << " ";` in ra gì?
2. Một hàng đợi vòng có sức chứa `5`, `front = 3` và `size = 4`. Phần tử push tiếp theo đặt ở chỉ số mảng nào, và chuyện gì xảy ra ở lần push thứ 6?
3. Vì sao ghi trực tiếp `struct Record { int id; std::string name; };` bằng `out.write(reinterpret_cast<const char*>(&r), sizeof(r))` không lưu được nội dung chuỗi `name`?

> [!example]- Đáp án
> 1. `A:0 B:1 `. Lần `getline` thứ hai đọc thành công `"B"` đồng thời chạm EOF vì `"B"` không có `\n` kết thúc; loại bỏ dòng khi `eof() == true` sẽ làm mất oan `"B"`.
> 2. `(3 + 4) % 5 = 2`. Lần push thứ 6 thấy `size == capacity`, nên hàng đợi giới hạn trả về `false` mà không ghi đè lên `front`.
> 3. `std::string` chỉ giữ metadata/con trỏ trong đối tượng kích thước cố định (ví dụ 32 byte), còn chuỗi dài nằm trên heap; ghi byte thô của struct chỉ chép địa chỉ con trỏ và kéo theo các byte đệm phụ thuộc nền tảng.

## Bảng công thức và tra cứu nhanh

$$
\text{IEEE 754: } V = (-1)^s \times M \times 2^E, \qquad E_{\text{norm}} = \text{exp} - \text{Bias}, \qquad E_{\text{denorm}} = 1 - \text{Bias}
$$

$$
\text{Harmonic loop work: } \sum_{i=1}^{n} \left\lfloor \frac{n}{i} \right\rfloor = \Theta(n \log n), \qquad \text{Lower-bound half-open invariant: } [lo, hi)
$$

$$
\text{2D row-major offset: } \text{addr}(a[r][c]) = \text{base} + (r \cdot C + c) \cdot \text{sizeof}(T)
$$

$$
\text{Dynamic array doubling potential: } \Phi = 2s - c + 1, \qquad \text{Amortized append cost} = O(1)
$$

$$
\text{Circular ring queue write index: } \text{tail} = (\text{front} + \text{size}) \bmod \text{capacity}
$$

$$
\text{Two-stack queue potential: } \Phi = 2 \cdot |\text{in}|, \qquad \text{Amortized push/pop cost} = O(1)
$$

$$
\text{Canonical 7-bit varint payload capacity per } k \text{ bytes: } 2^{7k} - 1 \quad (k = 1 \dots 4)
$$

Quay lại [[vi/Courses/CS160/index|CS160]].
