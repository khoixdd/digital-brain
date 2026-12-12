---
title: Ôn thi
note_id: programming-and-algorithms-study-review
lang: vi
type: article
sources:
  - Lecture notes of this site (see links below)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 71c411db3e75
tags:
  - programming-and-algorithms
  - exam-prep
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!warning] Chỉ phục vụ ôn tập
> Trang này gom các khung **Trọng tâm thi** của các ghi chú Programming & Algorithmic Thinking thành danh sách tự kiểm tra, câu hỏi luyện tập và một bảng các ý dễ nhầm lẫn. Trang không chứa lịch thi, hình thức thi, cách chấm điểm hay nội dung đề thi thật. Môn thi viết trên giấy, nên phần luyện tập là lần vết bằng tay, trả lời ngắn và viết những đoạn code nhỏ.

## Cách dùng trang này

1. Đọc các ghi chú theo [[vi/Library/programming-and-algorithms/index|thứ tự đọc]]. Mỗi ghi chú kết thúc bằng một khung **Trọng tâm thi**; trang này tập hợp các khung đó.
2. Với mỗi phần, đánh dấu danh sách tự kiểm tra **mà không** mở ghi chú. Ý nào bạn không giải thích được trong một hai câu thì quay lại ghi chú được liên kết.
3. Làm câu hỏi luyện tập trên giấy, kẻ bảng lần vết ở những chỗ có vòng lặp hay con trỏ, rồi mới mở đáp án thu gọn. Mọi đáp án có code đều đã được biên dịch và chạy thử.
4. Kết thúc bằng bảng **Các cặp dễ nhầm lẫn** ở gần cuối trang: nhiều câu hỏi thi giấy kiểm tra đúng một trong những điểm phân biệt này.

## Phần I — Máy tính, chương trình, kiểu dữ liệu và định dạng đầu ra

Ghi chú: [[vi/Library/programming-and-algorithms/problem-solving-and-algorithms|Bài 1.1]] · [[vi/Library/programming-and-algorithms/programming-concepts-and-data-representation|Bài 1.2]] · [[vi/Library/programming-and-algorithms/cpp-overview-and-basics|Bài 1.3]] · [[vi/Library/programming-and-algorithms/io-formatting-and-text-files|Bài 2.1]] · [[vi/Library/programming-and-algorithms/values-types-and-representation|Chủ đề 1]]

**Danh sách tự kiểm tra**

- [ ] Định nghĩa máy tính, phần cứng, phần mềm, phần mềm hệ thống và phần mềm ứng dụng; nói bộ nhớ nào mất dữ liệu khi tắt máy (RAM, cache) và bộ nhớ nào không (ROM); giải thích bộ nhớ ảo.
- [ ] Đổi bit, byte và KB/MB/GB; đọc một số nhị phân 8 bit; nhớ mã ASCII của dấu cách (32), `A` (65), `a` (97).
- [ ] Giải thích mã máy, mã giả và mã nguồn; chu trình soạn → biên dịch → chạy → gỡ lỗi; các tính chất của thuật toán; thứ tự $O(1)$ … $O(n!)$.
- [ ] Tính biểu thức bằng tay: chia nguyên, `%`, `x++` và `++x`, phép gán kết hợp, độ ưu tiên; nhận ra tên biến không hợp lệ.
- [ ] Nhớ kích thước và miền giá trị của các kiểu cơ bản; tràn số có dấu là hành vi không xác định, số không dấu thì quay vòng; `-1 < 1u` là false.
- [ ] Giải thích vì sao `0.1 + 0.2 != 0.3` và so sánh số thực với một sai số cho phép.
- [ ] Đoán đầu ra có định dạng: mặc định 6 chữ số có nghĩa, `setprecision` khi có và không có `fixed`, `setw` chỉ áp dụng cho mục ngay sau.
- [ ] Ghi và đọc tệp văn bản: include, khai báo, `open`, kiểm tra, dùng, `close`; `open` xóa nội dung tệp trừ khi có `ios::app`.

**Câu hỏi luyện tập**

1. Cho biết giá trị của `7 / 2`, `7 % 2`, `7.0 / 2`, và của `b` sau `double b = 7 / 2;`.
2. Sau `int x = 5; int y = x++ + 2;`, `x` và `y` bằng bao nhiêu? Còn sau `int u = 5; int v = ++u + 2;`?
3. `cout << fixed << setprecision(2) << setw(8) << 3.14159 << "|" << 2.5 << "|";` in ra gì? Ghi rõ các dấu cách.
4. Vì sao `-1 < 1u` cho kết quả `false`?
5. Tên biến nào sau đây không hợp lệ, vì sao: `total2`, `2total`, `my-sum`, `_count`, `int`?

> [!example]- Đáp án
> 1. `3`, `1`, `3.5`, `3`. `7 / 2` là phép chia nguyên của hai số `int`, được tính **trước khi** gán vào `b`, nên `b` thành `3.0` (in ra `3`).
> 2. `x` là `6`, `y` là `7`: `x++` trả về giá trị cũ 5 rồi mới tăng. `u` là `6`, `v` là `8`: `++u` tăng trước.
> 3. `    3.14|2.50|`: bốn dấu cách rồi `3.14` cho đủ độ rộng 8. `setw` chỉ tác động lên `3.14`; `fixed` và `setprecision(2)` vẫn giữ, nên `2.5` in thành `2.50` và không có dấu cách đệm.
> 4. Khi so sánh một `int` với một `unsigned`, `int` được đổi sang không dấu; `-1` thành giá trị không dấu lớn nhất, không nhỏ hơn 1.
> 5. `2total` (bắt đầu bằng chữ số), `my-sum` (không được dùng `-`), `int` (từ khóa). `total2` và `_count` hợp lệ.

## Phần II — Rẽ nhánh, vòng lặp và bất biến

Ghi chú: [[vi/Library/programming-and-algorithms/conditional-statements|Bài 3.1]] · [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]] · [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic|Chủ đề 2]] · [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants|Chủ đề 3]]

**Danh sách tự kiểm tra**

- [ ] Lần vết chuỗi `if`/`else`: `else` lơ lửng thuộc về `if` **gần nhất**; dấu `;` ngay sau `if (…)` kết thúc câu `if`.
- [ ] Lần vết `switch` có và không có `break` (rơi xuống case sau); `switch` chỉ xét số nguyên và ký tự; chuyển `switch` ↔ `else if`.
- [ ] Tính tiền theo bậc (điện, thuế): mỗi mức giá chỉ áp dụng cho phần thuộc bậc đó.
- [ ] Độ ưu tiên: `!` trước phép toán số học, trước phép so sánh, trước `&&`, trước `||`; điều kiện chặn nhờ đánh giá tắt như `n != 0 && total / n > 2`; `if (x = 0)` là phép gán.
- [ ] Dùng bảng chân trị và luật De Morgan để chứng minh hay bác bỏ hai điều kiện tương đương; kiểm thử đúng giá trị ở ngưỡng.
- [ ] Lần vết vòng lặp bằng bảng (mỗi dòng một lần kiểm tra điều kiện); `while` và `do … while`; chuyển `for` ↔ `while`; lệch một (`<` và `<=`); vòng lặp vô hạn.
- [ ] Vòng lặp chữ số (`% 10`, `/ 10`); khởi tạo min/max bằng giá trị đầu tiên.
- [ ] Phát biểu bất biến vòng lặp và ba bước chứng minh (khởi tạo, duy trì, kết thúc); đưa ra một biến thiên (variant) để chứng minh vòng lặp dừng.
- [ ] Đếm số lần lặp của vòng lặp lồng: hình vuông $n^2$, tam giác $n(n+1)/2$.

**Câu hỏi luyện tập**

1. Với `int z = 5;`, đoạn sau in ra gì?
   ```cpp
   if (z > 10)
     if (z > 20) cout << "A";
   else cout << "B";
   ```
2. Đoạn sau in ra gì?
   ```cpp
   int k = 2;
   switch (k) { case 1: cout << "1"; case 2: cout << "2"; case 3: cout << "3"; break; default: cout << "D"; }
   ```
3. Trong `for (int i = 0; i <= 10; i += 3)`, thân vòng lặp chạy bao nhiêu lần, và điều kiện được kiểm tra bao nhiêu lần?
4. Tìm giá trị `a`, `b`, `c` để `a || b && c` và `(a || b) && c` cho kết quả khác nhau.
5. Viết lại `!(x > 0 && y > 0)` mà không dùng `!`.
6. Vì sao `for (unsigned i = 3; i >= 0; --i)` không bao giờ dừng?
7. Phát biểu một bất biến cho `int s = 0; for (int i = 0; i < n; ++i) s += a[i];`.

> [!example]- Đáp án
> 1. Không in gì. Dù thụt lề như vậy, `else` thuộc về `if (z > 20)` bên trong; điều kiện ngoài `z > 10` sai nên không nhánh nào chạy.
> 2. `23`. Chương trình bắt đầu ở `case 2`, rơi xuống `case 3` (không có `break`), rồi dừng ở `break`.
> 3. Thân chạy 4 lần (i = 0, 3, 6, 9); điều kiện được kiểm tra 5 lần (lần thứ năm, với i = 12, sai).
> 4. `a = true`, `c = false` (`b` tùy ý): `a || (b && c)` là true, `(a || b) && c` là false. `&&` ưu tiên cao hơn `||`.
> 5. `x <= 0 || y <= 0` (De Morgan: "không (A và B)" là "không A hoặc không B").
> 6. Số không dấu không bao giờ âm: sau `i = 0`, `--i` quay vòng thành giá trị không dấu lớn nhất, và `i >= 0` vẫn đúng.
> 7. Trước mỗi lần kiểm tra `i < n`, `s` bằng `a[0] + … + a[i-1]` (tổng của `i` phần tử đầu). Khi kết thúc `i == n`, nên `s` là tổng cả `n` phần tử.

## Phần III — Hàm, chuỗi, mảng và struct

Ghi chú: [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]] · [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]] · [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Chủ đề 4]] · [[vi/Library/programming-and-algorithms/strings-functions-and-contracts|Chủ đề 5]]

**Danh sách tự kiểm tra**

- [ ] Lần vết truyền tham trị và truyền tham chiếu; biến cục bộ trùng tên với một biến trong `main` là một biến khác; không được gọi `f(5)` với `void f(int& x)`.
- [ ] Nguyên mẫu và phần cài đặt: nguyên mẫu kết thúc bằng `;` và đứng trước lần gọi đầu tiên.
- [ ] C-string: `char s[N]` chứa tối đa N − 1 ký tự; `cin >>` dừng ở khoảng trắng, `cin.get(s, n)` để lại `'\n'`; dùng `strcmp` (0 = bằng nhau) và `strcpy`, không dùng `==` và `=`.
- [ ] `std::string`: `find` trả về `npos` khi không tìm thấy; `substr(pos, count)`; `>>` và `getline` cùng ký tự xuống dòng còn sót; `size()` đếm byte.
- [ ] Viết hợp đồng hàm (tiền điều kiện, hậu điều kiện, cách xử lý dữ liệu sai); chọn truyền tham trị, `T&` hay `const T&`.
- [ ] Mảng: chỉ số 0 … size − 1; quy tắc khởi tạo; truyền mảng (không cần `&`, truyền kèm số phần tử); `sizeof` của tham số mảng là kích thước một con trỏ.
- [ ] Chèn và xóa bằng cách dời phần tử (chiều của vòng lặp), tìm kiếm tuần tự, tìm kiếm nhị phân cận dưới (mảng đã sắp xếp, khoảng $\log_2 n$ bước), nén mảng.
- [ ] Mảng 2 chiều: `a[i][j]` là hàng i, cột j; đường chéo `a[i][i]`, đường chéo phụ `a[i][n-1-i]`; thứ tự theo hàng.
- [ ] Struct: `;` sau `}`, truy cập bằng `.`, khởi tạo theo thứ tự thành viên, mảng struct `shop[i].price`.

**Câu hỏi luyện tập**

1. Đoạn sau in ra gì?
   ```cpp
   void f(int a, int& b) { a = a + 1; b = b + a; }
   int main() { int x = 1, y = 2; f(x, y); cout << x << " " << y; }
   ```
2. `char s[5]` chứa được bao nhiêu ký tự khi dùng làm C-string? `"hello"` cần bao nhiêu byte?
3. `int a[5] = {3, 7};` chứa những gì?
4. Để chèn một giá trị vào chỉ số 2 của mảng đang có `size` phần tử, vòng lặp dời phần tử phải chạy theo chiều nào, vì sao?
5. Lần vết tìm kiếm nhị phân cận dưới (`lo = 0, hi = n`, `while (lo < hi)`, `mid = (lo + hi) / 2`, `if (a[mid] < target) lo = mid + 1; else hi = mid;`) trên `a = [2, 4, 4, 4, 9]`, `target = 4`.
6. Vì sao `void printLen(int a[]) { cout << sizeof(a); }` in `8` trên máy 64 bit, dù truyền mảng nào?
7. Vì sao phải kiểm tra `p` với `npos` trước khi gọi `s.substr(p + 1)` trong `auto p = s.find(':');`?

> [!example]- Đáp án
> 1. `1 4`. `a` là bản sao của `x` (thành 2, `x` vẫn là 1); `b` **chính là** `y`, nên `y` thành 2 + 2 = 4.
> 2. 4 ký tự (cần một byte cho `'\0'`); `"hello"` cần 6 byte.
> 3. `3 7 0 0 0`: các vị trí thiếu giá trị khởi tạo được điền 0.
> 4. Từ cuối về chỉ số 2 (`for (i = size; i > 2; --i) a[i] = a[i-1];`). Dời từ đầu sẽ chép `a[2]` đè lên `a[3]` trước khi `a[3]` kịp được dời đi.
> 5. `lo=0, hi=5, mid=2`: `a[2]=4` không `< 4` → `hi=2`. `mid=1`: `a[1]=4` → `hi=1`. `mid=0`: `a[0]=2 < 4` → `lo=1`. Dừng ở `lo == hi == 1`, chỉ số của số `4` đầu tiên.
> 6. Tham số mảng thực chất là một con trỏ (`int* a`), nên `sizeof(a)` là kích thước con trỏ, không phải của mảng.
> 7. Nếu không có `':'`, `p` là `npos` (giá trị `size_t` lớn nhất), và `p + 1` quay vòng về 0, nên `substr(p + 1)` âm thầm trả về cả chuỗi thay vì báo lỗi.

## Phần IV — Con trỏ, bộ nhớ động và danh sách liên kết

Ghi chú: [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory|Bài 7.1]] · [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists|Bài 7.2]] · [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular|Bài 8]] · [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Chủ đề 6]] · [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Chủ đề 7]]

**Danh sách tự kiểm tra**

- [ ] Lần vết code con trỏ bằng hình vẽ: `&x`, `*p`, gán qua `*p`; kiểu của từng tên trong `int* p1, p2;`.
- [ ] `delete p;` giải phóng vùng nhớ nhưng không đổi `p`; hãy gán `p = nullptr;`. `new`/`delete` và `new[]`/`delete[]`.
- [ ] Truyền con trỏ theo tham trị và theo tham chiếu (`int*` và `int*&`); `(*p).x` = `p->x`; `*p.x` là sai.
- [ ] `a[i]` bằng `*(a + i)`; rò rỉ bộ nhớ; con trỏ treo; xóa hai lần; các nguyên nhân gây lỗi segmentation fault.
- [ ] `new char[strlen(s) + 1]`: `+ 1` dành cho `'\0'`; giải phóng các vùng cấp phát bên trong trước vùng bên ngoài.
- [ ] Mở rộng mảng động bằng cách sao chép theo thứ tự an toàn: cấp phát, sao chép, `delete[]` khối cũ, rồi cập nhật con trỏ và sức chứa.
- [ ] Bên sở hữu và bên mượn; vì sao `vector` và `unique_ptr` ngăn rò rỉ; con trỏ trỏ vào một `vector` mất hiệu lực sau khi nó mở rộng.
- [ ] Danh sách liên kết: duyệt bằng `cur`, không bao giờ bằng `pHead`; chèn đầu (`p->pNext = pHead; pHead = p;`); chèn sau một nút (nối nút mới trước); xóa kể cả nút đầu (`Node*&`); xóa mọi nút khớp; đảo ngược tại chỗ.
- [ ] So sánh danh sách đơn, có thứ tự, đôi và vòng; ưu nhược điểm của mảng và danh sách.

**Câu hỏi luyện tập**

1. Trong `int* p1, p2;`, `p2` có kiểu gì?
2. Sau `int x = 10, y = 20; int* p = &x; *p = 15; p = &y; *p += 1;`, `x` và `y` bằng bao nhiêu?
3. Sau `int* p = new int[3]{10, 20, 30}; int* q = p; delete[] p; p = nullptr;`, có được đọc `*q` không?
4. Trong `insertAfter(Node* p, Node* x)`, chuyện gì xảy ra nếu viết `p->next = x;` trước `x->next = p->next;`?
5. Khi xóa mọi số `2` khỏi `[2, 2, 3, 2]`, vì sao luôn dời `cur = cur->next` sau khi xóa lại bỏ sót một số `2`?
6. Một mảng động bắt đầu với sức chứa 1 và gấp đôi khi đầy. Sau khi thêm 5 giá trị, sức chứa là bao nhiêu, và các lần mở rộng đã sao chép bao nhiêu phần tử?
7. Vì sao một hàm có thể đổi nút đầu danh sách phải nhận `Node*& pHead` thay vì `Node* pHead`?

> [!example]- Đáp án
> 1. `int`. Dấu `*` chỉ thuộc về `p1`; hãy viết `int* p1; int* p2;` hoặc `int *p1, *p2;`.
> 2. `x = 15`, `y = 21`. `*p` đầu tiên ghi vào `x`; sau `p = &y`, `*p += 1` thay đổi `y`.
> 3. Không. `p = nullptr` chỉ xóa `p`; `q` vẫn giữ địa chỉ của vùng nhớ đã giải phóng (con trỏ treo), và đọc `*q` là hành vi không xác định.
> 4. `p->next = x` ghi đè liên kết duy nhất tới nút kế cũ; sau đó `x->next = p->next` gán `x->next = x`, tạo vòng tự trỏ, và phần còn lại của danh sách bị mất.
> 5. Sau khi xóa, nút kế tiếp đã chuyển vào đúng vị trí đang xét; dời thêm một bước sẽ bỏ qua nó. Chỉ dời khi không xóa gì.
> 6. Sức chứa 8. Mở rộng xảy ra ở lần thêm thứ 2 (chép 1), thứ 3 (chép 2) và thứ 5 (chép 4): 1 + 2 + 4 = 7 lần chép.
> 7. Chèn đầu hay xóa nút đầu làm thay đổi con trỏ đầu của bên gọi; chỉ có tham chiếu mới cho hàm đổi được biến của bên gọi.

## Phần V — Tệp văn bản, ngăn xếp, hàng đợi và tệp nhị phân

Ghi chú: [[vi/Library/programming-and-algorithms/text-files-and-robust-input|Chủ đề 8]] · [[vi/Library/programming-and-algorithms/stack-and-queue|Bài 9]] · [[vi/Library/programming-and-algorithms/stacks-and-queues|Chủ đề 9]] · [[vi/Library/programming-and-algorithms/binary-files|Bài 10]] · [[vi/Library/programming-and-algorithms/binary-files-and-portable-formats|Chủ đề 10]]

**Danh sách tự kiểm tra**

- [ ] Đọc từng dòng bằng `while (getline(in, line))`; giải thích vì sao `while (!in.eof())` xử lý thừa một bản ghi; các trạng thái luồng goodbit, eofbit, failbit, badbit.
- [ ] Trộn `>>` với `getline`: ký tự xuống dòng còn sót cho ra một dòng rỗng; `>>` chấp nhận phần đầu (`87junk` đọc được 87).
- [ ] Kiểm tra mọi dòng trước, rồi mới ghi nhận; `trunc` và `ios::app`; kiểm tra luồng sau khi ghi.
- [ ] LIFO và FIFO; lần vết push/pop và enqueue/dequeue; ngăn xếp làm việc ở đầu, hàng đợi thêm ở cuối và lấy ở đầu.
- [ ] Viết `push`, `pop`, `enqueue`, `dequeue` bằng danh sách liên kết (trường hợp rỗng; đặt lại con trỏ cuối khi nút cuối cùng rời đi) và bằng mảng có giới hạn (kiểm tra đầy và rỗng trước).
- [ ] Hàng đợi vòng: ô kế tiếp `(front + size) % cap`; kiểm tra cặp ngoặc bằng ngăn xếp; `std::stack::pop` không trả về gì.
- [ ] Tệp văn bản và tệp nhị phân; các chế độ mở; `read`/`write` với `(char*)&n` và `sizeof`; `seekg`/`tellg` (get, đọc) và `seekp`/`tellp` (put, ghi).
- [ ] Tính vị trí byte của bản ghi kích thước cố định; không bao giờ ghi một thành viên con trỏ ra tệp.
- [ ] Mã hóa little-endian bằng tay; kích thước SCOR (phần đầu 9, bản ghi 6); varint; thứ tự kiểm tra; trộn ngoài.

**Câu hỏi luyện tập**

1. `istringstream in("A\nB"); while (getline(in, line)) cout << line << ":" << in.eof() << " ";` in ra gì?
2. Bắt đầu với ngăn xếp rỗng: push 1, push 2, pop, push 3, pop, pop. Các giá trị lấy ra theo thứ tự nào?
3. Bắt đầu với hàng đợi rỗng: enqueue 1, 2, 3, dequeue, enqueue 4, dequeue. Giá trị nào được lấy ra, và còn lại gì?
4. Một hàng đợi vòng sức chứa 5 có `front = 3`, `size = 4`. Giá trị kế tiếp được đặt ở chỉ số nào? Lần push sau đó thì sao?
5. Kiểm tra `([)]` bằng ngăn xếp. Thất bại ở đâu?
6. Một tệp nhị phân chứa các bản ghi 12 byte, không có phần đầu. Bản ghi 3 (đếm từ 0) bắt đầu ở đâu, và tệp 5 bản ghi lớn bao nhiêu?
7. Viết 300 dưới dạng số nguyên 4 byte little-endian, và dưới dạng varint.
8. Vì sao `out.write((char*)&r, sizeof(r))` không lưu được văn bản của `struct Record { int id; std::string name; };`?

> [!example]- Đáp án
> 1. `A:0 B:1 `. Lần `getline` thứ hai đọc `B` và đồng thời chạm cuối dữ liệu (không có `\n` sau `B`); lần đọc vẫn thành công nên phải giữ `B`.
> 2. 2, 3, 1. Sau đó ngăn xếp rỗng.
> 3. Lấy ra 1, rồi 2; hàng đợi còn 3, 4 (3 ở đầu).
> 4. `(3 + 4) % 5 = 2`. Sau lần push đó `size == 5 == capacity`, nên lần push tiếp theo thất bại và trả về `false` mà không thay đổi gì.
> 5. `(` push, `[` push, `)` đến khi đỉnh là `[`: không khớp ở ký tự thứ ba (chỉ số 2).
> 6. Bản ghi 3 bắt đầu ở byte 3 × 12 = 36; 5 bản ghi chiếm 60 byte.
> 7. `2C 01 00 00` (300 = 0x012C, byte ít quan trọng nhất trước); varint `AC 02` (7 bit thấp là 44, thêm bit "còn tiếp" thành 0xAC, rồi 2).
> 8. Một đối tượng `std::string` chỉ giữ phần sổ sách (con trỏ tới các ký tự và kích thước); văn bản nằm ở nơi khác. Ghi các byte của đối tượng chỉ lưu một địa chỉ vô nghĩa về sau. Hãy lưu độ dài, rồi các ký tự.

## Các cặp dễ nhầm lẫn

| Cặp | Khác nhau ở đâu | Ghi chú |
| --- | --- | --- |
| `=` và `==` | phép gán và phép so sánh; `if (x = 0)` gán và cho false | [[vi/Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]], [[vi/Library/programming-and-algorithms/decisions-and-boolean-logic\|T2]] |
| `7 / 2` và `7.0 / 2` | chia nguyên (3) và chia thực (3.5) | [[vi/Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]], [[vi/Library/programming-and-algorithms/values-types-and-representation\|T1]] |
| `x++` và `++x` | dùng rồi tăng và tăng rồi dùng | [[vi/Library/programming-and-algorithms/cpp-overview-and-basics\|1.3]] |
| `setprecision` có và không có `fixed` | số chữ số sau dấu chấm và số chữ số có nghĩa | [[vi/Library/programming-and-algorithms/io-formatting-and-text-files\|2.1]] |
| `setw` và `setprecision` | chỉ mục kế tiếp và giữ hiệu lực | [[vi/Library/programming-and-algorithms/io-formatting-and-text-files\|2.1]] |
| tràn số có dấu và không dấu | hành vi không xác định và quay vòng | [[vi/Library/programming-and-algorithms/values-types-and-representation\|T1]] |
| `switch` có và không có `break` | dừng và rơi xuống case sau | [[vi/Library/programming-and-algorithms/conditional-statements\|3.1]] |
| `while` và `do … while` | chạy 0 lần trở lên và chạy ít nhất một lần | [[vi/Library/programming-and-algorithms/repetition-and-loops\|3.2]] |
| `i < n` và `i <= n` (từ 0) | n lần và n + 1 lần | [[vi/Library/programming-and-algorithms/repetition-and-loops\|3.2]] |
| bất biến và biến thiên | điều luôn đúng và đại lượng giảm dần để vòng lặp dừng | [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants\|T3]] |
| tham trị và tham chiếu | một bản sao và chính biến của bên gọi | [[vi/Library/programming-and-algorithms/functions-and-strings\|4]], [[vi/Library/programming-and-algorithms/strings-functions-and-contracts\|T5]] |
| `cin >>` và `getline` / `cin.get` | dừng ở khoảng trắng và đọc cả dòng | [[vi/Library/programming-and-algorithms/functions-and-strings\|4]], [[vi/Library/programming-and-algorithms/strings-functions-and-contracts\|T5]] |
| `strcmp` và `==` trên C-string | so các ký tự và so các địa chỉ | [[vi/Library/programming-and-algorithms/functions-and-strings\|4]] |
| size và capacity | số phần tử đang dùng và số ô đã cấp phát | [[vi/Library/programming-and-algorithms/arrays-and-indexed-data\|T4]], [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|T6]] |
| tìm tuần tự và tìm nhị phân | mảng bất kỳ, n bước và mảng đã sắp xếp, khoảng $\log_2 n$ bước | [[vi/Library/programming-and-algorithms/arrays-and-structs\|5]], [[vi/Library/programming-and-algorithms/arrays-and-indexed-data\|T4]] |
| `.` và `->` | bên trái là đối tượng và bên trái là con trỏ | [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory\|7.1]] |
| `delete` và `delete[]` | sau `new` và sau `new[]` | [[vi/Library/programming-and-algorithms/pointers-and-dynamic-memory\|7.1]], [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|T6]] |
| rò rỉ và con trỏ treo | vùng nhớ không ai giải phóng được và con trỏ trỏ vào vùng đã giải phóng | [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership\|T6]] |
| tham số `Node*` và `Node*&` | không đổi được và đổi được con trỏ của bên gọi | [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|7.2]], [[vi/Library/programming-and-algorithms/linked-lists-and-invariants\|T7]] |
| mảng và danh sách liên kết | truy cập trực tiếp, số ô cố định và truy cập tuần tự, lớn dần từng nút | [[vi/Library/programming-and-algorithms/dynamic-arrays-and-singly-linked-lists\|7.2]], [[vi/Library/programming-and-algorithms/linked-lists-and-invariants\|T7]] |
| danh sách đơn, đôi và vòng | một liên kết, kết thúc ở `nullptr`; hai liên kết; nút cuối trỏ về nút đầu | [[vi/Library/programming-and-algorithms/linked-lists-doubly-and-circular\|8]] |
| ngăn xếp và hàng đợi | LIFO, một đầu và FIFO, hai đầu | [[vi/Library/programming-and-algorithms/stack-and-queue\|9]], [[vi/Library/programming-and-algorithms/stacks-and-queues\|T9]] |
| vòng lặp `eof()` và vòng lặp `getline` | kiểm tra trước khi đọc (thừa bản ghi) và kiểm tra chính lần đọc | [[vi/Library/programming-and-algorithms/text-files-and-robust-input\|T8]] |
| `ios::trunc` và `ios::app` | xóa tệp và ghi thêm vào cuối | [[vi/Library/programming-and-algorithms/io-formatting-and-text-files\|2.1]], [[vi/Library/programming-and-algorithms/binary-files\|10]] |
| tệp văn bản và tệp nhị phân | ký tự với `<<`/`>>` và byte thô với `write`/`read` | [[vi/Library/programming-and-algorithms/binary-files\|10]] |
| `seekg`/`tellg` và `seekp`/`tellp` | vị trí đọc (get) và vị trí ghi (put) | [[vi/Library/programming-and-algorithms/binary-files\|10]] |
| little-endian và big-endian | byte ít quan trọng nhất trước và byte quan trọng nhất trước | [[vi/Library/programming-and-algorithms/binary-files-and-portable-formats\|T10]] |

## Tra cứu nhanh

| Chủ đề | Quy tắc |
| --- | --- |
| Số lần lặp | `for (i = 0; i < n; ++i)` chạy n lần; vòng lồng hình vuông $n^2$; hình tam giác $n(n+1)/2$ |
| Cận dưới | `while (lo < hi)`: nếu `a[mid] < target` thì `lo = mid + 1`, ngược lại `hi = mid` |
| Mảng 2 chiều | `a[r][c]` nằm ở vị trí `r * C + c` theo thứ tự hàng (C cột) |
| Con trỏ | `a[i] == *(a + i)`; `p->x == (*p).x` |
| Mảng động | gấp đôi: tổng số lần chép 1 + 2 + 4 + … luôn nhỏ hơn hai lần số lần thêm |
| Hàng đợi vòng | ô kế tiếp `(front + size) % capacity` |
| Bản ghi cố định | bản ghi k ở `header + k * recordSize`; kích thước tệp `header + n * recordSize` |
| Little-endian | byte thứ i của x là $\lfloor x / 256^i \rfloor \bmod 256$ |

Về trang [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]].
