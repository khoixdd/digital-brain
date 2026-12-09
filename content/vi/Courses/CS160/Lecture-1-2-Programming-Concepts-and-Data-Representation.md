---
title: "Bài 1.2 — Khái niệm lập trình, Thuật toán và Chương trình C++ đầu tiên (Programming Concepts, Algorithms, and First C++ Program)"
note_id: cs160-lecture-1-2
lang: vi
type: lecture
course: CS160
semester: 2026-2027-HK1
lecture: "1.2"
order: 12
sources:
  - "CS160_Week1b.pdf (slides 1–29)"
  - "APCS_CS160_Course syllabus_2025.pdf (course syllabus, §5)"
reading: "Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++ (syllabus §7)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "6f18e246b57c"
tags: [cs160, programming, algorithms, cpp, complexity, lecture]
publish: true
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Slide bài giảng `CS160_Week1b.pdf` ("Week 1b: Introduction (cont.)", slide 1–29). Ký hiệu **(S12)** nghĩa là slide số 12.
> **Nội dung gốc và nội dung bổ sung.** Các đoạn văn thường trình bày lại nội dung bài giảng, kèm số slide. Các khối và mục có tiêu đề **Bổ sung (Supplementary)** thêm giải thích, lời giải mẫu và code đã kiểm chứng để hỗ trợ việc học; chúng không có trong slide.
> **Trạng thái duyệt.** Được tạo từ slide, chủ sở hữu ghi chú chưa duyệt lại.
> **Kiến thức nền.** [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Bài 1.1]].

## Tổng quan

Bài giảng này tiếp nối Chủ đề 1 trong kế hoạch giảng dạy CS160 ("Nhập môn khoa học máy tính: giải quyết vấn đề, thuật toán, lập trình C++", đề cương §5; việc ghép slide được suy luận từ tên tệp `CS160_Week1b.pdf`). Sau phần giới thiệu tổng quan về máy tính và giải quyết vấn đề, bộ slide này chuyển sang **cách viết, dịch và thực thi chương trình**: chương trình máy tính và lập trình viên là gì, các mức mã lệnh và ngôn ngữ lập trình, chu trình Edit–Compile–Run–Debug, công cụ lập trình và IDE, khái niệm thuật toán trừu tượng qua máy Turing, cách biểu diễn thuật toán và độ phức tạp Big-O, cuối cùng là quy trình từng bước chuyển một thuật toán tiếng Anh thành chương trình **C++** hoàn chỉnh. *(Lưu ý: mặc dù tiêu đề tệp của ghi chú này có nhắc đến hệ đếm và biểu diễn dữ liệu, `CS160_Week1b.pdf` chỉ tập trung vào khái niệm lập trình, thuật toán, độ phức tạp và C++ nhập môn, không chứa nội dung mã hóa nhị phân hay ASCII.)*

**Mục tiêu học tập.** Sau bài này, bạn có thể:

- phân biệt **machine code** (mã máy), **pseudo-code** (mã giả) và **source code** (mã nguồn), đồng thời mô tả chu trình **Edit–Compile–Run–Debug**;
- phân loại ngôn ngữ lập trình (bậc thấp với các mô hình bậc cao và xu hướng hiện nay) và nêu vai trò của editor, compiler, terminal, debugger và IDE;
- giải thích vì sao thuật toán trừu tượng hơn chương trình (máy Turing) và biểu diễn được thuật toán bằng ngôn ngữ tự nhiên, pseudo-code và flowchart (lưu đồ);
- diễn giải các lớp độ phức tạp **Big-O** về thời gian và bộ nhớ từ $O(1)$ đến $O(n!)$;
- thiết kế thuật toán bằng ngôn ngữ tự nhiên trước rồi chuyển sang chương trình C++ tối giản với chú thích, biến `float`, `cout` và `cin`.

## 1. Khái niệm lập trình, vai trò và mã lệnh

### 1.1 Giải quyết vấn đề và chương trình máy tính

Lập trình máy tính bắt đầu từ **mô tả bài toán** (problem description) — ví dụ: tìm số lớn nhất trong một danh sách các số (S2). Việc giải bài toán gồm hai bước tách biệt (S2):

1. xác định **các bước** (steps) để giải bài toán;
2. **cài đặt / lập trình** (implement/program) các bước đó cho máy tính.

Máy tính có nhiều ứng dụng / chương trình (S3). **Programming** (lập trình) là viết các chỉ dẫn cho máy tính, còn **computer program** (chương trình máy tính) là tập hợp **các chỉ dẫn được tổ chức theo từng bước** — được minh họa trên slide bằng một đống gạch LEGO đi kèm tờ hướng dẫn lắp ráp theo từng bước đánh số (S3).

### 1.2 Lập trình viên

**Programmer** (lập trình viên, còn gọi là coder hoặc developer) là người viết chương trình (S4). Để trở thành lập trình viên giỏi cần bốn phẩm chất và thói quen (S4):

- **tư duy logic, phân tích và phản biện** (logical/analytical/critical thinking);
- **sự cẩn thận** (carefulness);
- **khám phá và thử nghiệm cái mới** (exploring/trying new things);
- **thực hành trực tiếp** (hands-on/practicing).

Slide 4 nhắc đến **Ada Lovelace** như là lập trình viên đầu tiên trong lịch sử.

> [!note] Bổ sung (Supplementary) — vì sao là Ada Lovelace?
> Vào thập niên 1840, Ada Lovelace đã viết các ghi chú chi tiết về Máy Phân tích (Analytical Engine) của Charles Babbage, bao gồm một quy trình từng bước để tính các số Bernoulli và nhận định rằng một cỗ máy tính đa năng có thể thao tác trên các ký hiệu vượt ra ngoài phép tính số học thuần túy.

### 1.3 Mã máy, mã giả và mã nguồn

Các chỉ dẫn xuất hiện ở ba mức độ trừu tượng (S5):

| Mức độ | Hình thức | Đối tượng / Thực thi | Ví dụ từ S5 |
| --- | --- | --- | --- |
| **Machine code** (mã máy) | Chuỗi nhị phân gồm `'0'` và `'1'` | Máy tính thực thi **trực tiếp** | Chuỗi bit `01010...` |
| **Pseudo-code** (mã giả) | Ngôn ngữ tự nhiên | Con người **dễ hiểu**; không chạy trực tiếp được | `Step 1: add a, b.` / `Step 2: compare a, c.` / `Step 3: output a.` |
| **Source code** (mã nguồn) | Ngôn ngữ trung gian | Dễ đọc, **không quá mơ hồ**, và có thể **dịch** sang mã máy | Khung chương trình C++ `int main()` |

## 2. Chu trình lập trình, ngôn ngữ và môi trường phát triển

### 2.1 Chu trình Edit–Compile–Run–Debug

Viết phần mềm là một vòng lặp gồm bốn hoạt động (S6):

1. **Edit (soạn thảo):** viết mã nguồn (cài đặt thuật toán).
2. **Compile (biên dịch):** dịch mã nguồn $\rightarrow$ mã máy.
3. **Run (chạy):** thực thi mã máy để hoàn thành tác vụ.
4. **Debug (gỡ lỗi):** xem lại mã nguồn để sửa lỗi.

Slide 6 nhấn mạnh một thực tế: **gỡ lỗi (Debug) tốn nhiều thời gian nhất!** (S6).

```mermaid
flowchart LR
    E["Edit / Debug (source code)"] --> C["Compile (source to machine code)"]
    C --> R["Run (execute machine code)"]
    R --> E
```

> [!note] Bổ sung (Supplementary) — lỗi biên dịch và lỗi khi chạy
> Trong C++, lỗi xuất hiện ở các giai đoạn khác nhau của chu trình này. **Lỗi cú pháp và kiểu dữ liệu** (như thiếu dấu chấm phẩy hoặc quên khai báo biến) bị trình biên dịch bắt ngay ở bước **Compile** và không tạo được tệp chạy. **Lỗi logic** (như nhân nhầm `2.54` thay vì `25.4`) vẫn biên dịch bình thường và chỉ lộ ra khi bạn **Run** chương trình rồi kiểm tra kết quả — đó là lý do thiết kế thuật toán cẩn thận và gỡ lỗi chiếm phần lớn thời gian lập trình.

### 2.2 Ngôn ngữ lập trình và các mô hình

**Programming language** (ngôn ngữ lập trình) là ngôn ngữ trung gian giữa con người và máy tính, mang tính **cô đọng và chính xác** (concise and precise) (S7). Dù có hàng nghìn ngôn ngữ lập trình khác nhau, **học tư duy lập trình quan trọng hơn học một ngôn ngữ lập trình cụ thể** (S7).

Slide 8 phân loại ngôn ngữ theo các mức và mô hình (S8):

- **Ngôn ngữ bậc thấp (Low-level language):**
  - *Thế hệ 1:* machine code (mã máy);
  - *Thế hệ 2:* assembly language (hợp ngữ).
- **Ngôn ngữ bậc cao (High-level language):**
  - *Thủ tục (Procedural):* Fortran, Pascal, C;
  - *Hàm (Functional):* Lisp, Haskell, F#;
  - *Hướng đối tượng (Object-oriented):* C++, Java, C#.
- **Xu hướng (Trends):**
  - *Ngôn ngữ kịch bản (Scripting languages):* JavaScript, Python;
  - *AI prompts:* yêu cầu AI sinh mã nguồn.

### 2.3 Môi trường lập trình và IDE

**Programming environment** (môi trường lập trình) là một nền tảng gồm các công cụ hỗ trợ việc lập trình (S9):

- **Source code editor (trình soạn thảo mã nguồn):** sửa văn bản, tô màu cú pháp (syntax highlight), gợi ý hoàn thiện mã (code completion).
- **Compiler (trình biên dịch):** dịch mã nguồn sang mã máy.
- **Terminal:** công cụ dòng lệnh để chạy chương trình và các lệnh shell.
- **Debugger (trình gỡ lỗi):** chạy chương trình từng bước và theo dõi bộ nhớ máy tính.

**IDE (Integrated Development Environment — Môi trường phát triển tích hợp)** gộp tất cả các công cụ trên vào một ứng dụng duy nhất ("all-in-one") (S10). IDE thân thiện với người dùng, không cần tự cấu hình và có nhiều tính năng bổ trợ, nhưng slide 10 nêu bốn **nhược điểm** (S10):

- tiêu tốn nhiều bộ nhớ và dung lượng lưu trữ;
- hạn chế kỹ năng tự cấu hình môi trường;
- có thể yêu cầu giấy phép bản quyền (license);
- có thể theo dõi dữ liệu người dùng.

## 3. Thuật toán và độ phức tạp

### 3.1 Máy Turing và khái niệm thuật toán

Vì các máy tính vật lý khác nhau có tập mã lệnh khác nhau, khoa học máy tính dùng một mô hình trừu tượng là **máy Turing** (Turing machine, đặt theo tên **Alan Turing**) với các chỉ dẫn trừu tượng (S11). Một **algorithm** (thuật toán) tương đương với một chương trình trên máy Turing (S11):

- gồm **hữu hạn bước** để giải quyết bài toán;
- **không phụ thuộc vào một máy tính cụ thể nào**;
- **trừu tượng hơn chương trình**.

### 3.2 Biểu diễn thuật toán: ngôn ngữ tự nhiên, mã giả và lưu đồ

Có thể biểu diễn thuật toán bằng **ngôn ngữ tự nhiên**, **pseudo-code** (mã giả) hoặc **flowchart / diagram** (lưu đồ) (S12). Slide 12 minh họa cả mã giả lẫn lưu đồ cho bài toán **"Tính giai thừa của $N$"** (S12):

```text
* Compute factorial of N:
- Step 1: Input N.
- Step 2: S = 1.
- Step 3: While N > 1
      S = S * N.
      N = N - 1.
- Step 4: Output S.
```

Lưu đồ tương ứng ở slide 12 dùng các ký hiệu chuẩn — nút bắt đầu, hình bình hành cho nhập `N`, hình chữ nhật cho gán/tính toán, hình thoi cho điều kiện lặp `N > 1`, hình xuất `S` và nút kết thúc (S12):

```mermaid
flowchart TD
    Start(["Start"]) --> InN[/"Input N"/]
    InN --> Init["S = 1"]
    Init --> Cond{"N > 1"}
    Cond -- "true" --> Mul["S = S * N"]
    Mul --> Dec["N = N - 1"]
    Dec --> Cond
    Cond -- "false" --> OutS[/"Output S"/]
    OutS --> Stop(["Stop"])
```

> [!example] Bổ sung (Supplementary) — chạy tay thuật toán tính giai thừa
> Với $N = 4$: khởi tạo $S = 1$. Vì $4 > 1$, $S = 1 \cdot 4 = 4$ và $N = 3$. Vì $3 > 1$, $S = 4 \cdot 3 = 12$ và $N = 2$. Vì $2 > 1$, $S = 12 \cdot 2 = 24$ và $N = 1$. Lúc này $N > 1$ là `false`, nên thuật toán xuất $S = 24 = 4!$. Lưu ý nếu $N = 0$ hoặc $N = 1$: điều kiện $N > 1$ sai ngay từ đầu và thuật toán xuất $1$, khớp với $0! = 1! = 1$ (nhưng nếu $N$ âm thì thuật toán vẫn trả về $1$ nếu không kiểm tra đầu vào).

### 3.3 Hiệu quả thuật toán và độ phức tạp Big-O

Hiệu năng của thuật toán thay đổi theo đầu vào khác nhau (S13). **Ký hiệu Big-O**, viết là $O(\cdot)$, mô tả **tốc độ tăng trưởng** (growth rate) của tài nguyên khi kích thước đầu vào tăng (S13):

- **Time complexity (độ phức tạp thời gian):** kích thước đầu vào $\sim$ số lệnh thực thi;
- **Space complexity (độ phức tạp bộ nhớ):** kích thước đầu vào $\sim$ dung lượng bộ nhớ.

Slide 13 liệt kê sáu lớp độ phức tạp tiêu chuẩn (xếp từ tăng chậm nhất đến tăng nhanh nhất trên đồ thị với kích thước đầu vào từ 0 đến 100) (S13):

| Lớp độ phức tạp | Ký hiệu Big-O | Mức tăng trưởng khi $n$ tăng |
| --- | --- | --- |
| Hằng số (Constant) | $O(1)$ | Đường nằm ngang (ghi là $O(C)$ trên đồ thị slide 13) |
| Logarit (Logarithmic) | $O(\log(n))$ | Tăng rất chậm |
| Tuyến tính (Linear) | $O(n)$ | Tăng tỷ lệ thuận với kích thước đầu vào |
| Đa thức (Polynomial) | $O(n^2), O(n^3), \dots$ | Tăng theo lũy thừa của $n$ |
| Hàm mũ (Exponential) | $O(2^n)$ | Tăng gấp đôi mỗi khi $n$ tăng 1; bùng nổ rất nhanh |
| Giai thừa (Factorial) | $O(n!)$ | Tăng còn nhanh hơn $O(2^n)$ |

> [!note] Bổ sung (Supplementary) — vì sao tốc độ tăng quan trọng hơn hệ số hằng
> Big-O bỏ qua hệ số hằng để tập trung vào hành vi tiệm cận khi $n$ lớn. Trên đồ thị ở slide 13, đường $O(\log n)$ nằm phía trên $O(n)$ ở đoạn $n$ nhỏ do cách đặt tỷ lệ/hằng số vẽ đồ thị, nhưng đến $n = 100$ thì thứ tự $O(1) < O(\log n) < O(n) < O(n^2) < O(n^3) < O(2^n) < O(n!)$ tách biệt rõ rệt: ngay tại $n = 12$ đã có $n^2 = 144$, $2^{12} = 4{,}096$ và $12! = 479{,}001{,}600$.

## 4. Thiết kế thuật toán để giải quyết bài toán

Phần khó nhất của lập trình là **tìm ra phương pháp giải quyết bài toán**; việc dịch phương pháp đó sang C++ (lập trình) chỉ diễn ra **sau đó** (S14). Vì vậy, hãy luôn bắt đầu bằng việc viết **thuật toán** ngay khi đã hiểu bài toán (S14).

Về mặt định nghĩa, một **thuật toán** là một dãy chỉ dẫn từng bước để thực hiện một tác vụ — thường là tính toán — và **phải** (S15):

- **hoàn thành được tác vụ**;
- **rõ ràng và dễ hiểu**;
- **xác định trình tự các bước** cần thiết để hoàn thành tác vụ **theo đúng thứ tự đã chỉ định**.

Khi tìm cách giải một bài toán, tốt nhất là **tạm bỏ qua chi tiết cú pháp của ngôn ngữ lập trình (C++)** (S16). Thay vào đó, hãy xác định các bước cần đi qua, viết chúng bằng tiếng Anh (hoặc ngôn ngữ tự nhiên) (S16), và xem thuật toán như bản hướng dẫn đủ rõ để bạn có thể đưa cho người khác làm theo (S17).

## 5. Ví dụ thực hành: đổi inch sang milimét trong C++

### 5.1 Hiểu bài toán và viết thuật toán

Slide 18 đưa ra một bài toán cụ thể: **chuyển đổi inch sang milimét** (S18).

1. **Hiểu bài toán** (S18):
   - *Nguồn dữ liệu vào:* người dùng nhập số inch.
   - *Công thức chuyển đổi:*

$$
\text{mm} = 25.4 \times \text{inches}
$$

   - *Cách hiển thị kết quả:* ví dụ `2in convert to 50.8mm`.

2. **Viết thuật toán bằng ngôn ngữ tự nhiên** (S19–S21):
   - **Bước 1 — Chào mừng người dùng** (S19): cho người dùng biết cần mong đợi gì và nêu mục đích của chương trình.
   - **Bước 2 — Lấy số inch từ người dùng** (S20):
     - hiển thị câu nhắc (**prompt**) yêu cầu người dùng nhập giá trị;
     - **đọc** (**read**) số inch vào;
     - hiển thị lại giá trị vừa đọc (**echo**);
     - hỏi người dùng xem giá trị này đã đúng chưa (**confirm**);
     - nếu chưa đúng, lặp lại bước này cho đến khi người dùng hài lòng.
   - **Các bước 3 và 4 (và 5) — Tính toán, hiển thị và chào tạm biệt** (S21):
     - đổi số inch sang milimét ($\text{mm} = 25.4 \times \text{inches}$);
     - hiển thị kết quả;
     - in thông điệp kết thúc (sign-off message).

*(Lưu ý về đánh số trên slide: slide 21 gộp các gạch đầu dòng còn lại dưới tiêu đề "Steps 3 and 4", trong khi slide 28 đánh số trong chú thích code là `#3` chuyển đổi, `#4` hiển thị và `#5` thông điệp kết thúc.)*

### 5.2 Khung chương trình C++ và chú thích

Tiếp theo, chuyển thuật toán thành chương trình C++ (S22). Mọi chương trình C++ ở giai đoạn này đều có khung cơ bản sau (S22):

```cpp
#include <iostream>
using namespace std;
//header comments...
int main()
{
    //program body goes here...
    return 0;
}
```

Các slide 23–24 giới thiệu hai cách viết **chú thích đầu tệp (header comments)** để mô tả mục đích chương trình (S23–S24):

- **Chú thích một dòng (`//`)** — mọi thứ từ `//` đến hết dòng đó bị trình biên dịch bỏ qua (S23):

```cpp
#include <iostream>
using namespace std;
// ***********************************
//    CS160 Programming Assignment #0
//    Purpose of this program is to convert
//    inches entered in by the user into
//    millimeters and display the results
// **********************************
int main()
{
}
```

- **Chú thích khối nhiều dòng (`/* ... */`)** — mọi thứ nằm giữa `/*` và `*/` trên nhiều dòng đều bị bỏ qua (S24):

```cpp
#include <iostream>
using namespace std;
/* ***********************************
      CS160 Programming Assignment #0
      Purpose of this program is to convert
      inches entered in by the user into
      millimeters and display the results
   ********************************* */
int main()
{
}
```

### 5.3 Biến, xuất chuẩn, nhập chuẩn và tính toán

Các slide 25–28 xây dựng dần phần thân của `main()`:

- **Khai báo biến và in lời chào (Step #1)** (S25–S26). Khai báo hai biến số thực dấu phẩy động `inches` và `mm` (`float`), tách dòng riêng (S25) hoặc ghép chung dấu phẩy trong một câu lệnh (S26). Slide 26 cũng minh họa việc tách chuỗi `cout` thành hai câu lệnh và nhắc rằng `endl` kết thúc bằng **chữ cái `l`**, không phải chữ số `1` (S26):

```cpp
//Define variables
float inches; //to save # inches
float mm;     //to save the result

//Step #1, welcome the user
cout << "Welcome! We will be converting"
     << " inches to mm today " << endl;
```

Cách viết thay thế ở slide 26 (S26):

```cpp
//Define variables
float inches, //to save # inches
      mm;     //to save the result

//Step #1, welcome the user
cout << "Welcome! We will be converting ";
cout << " inches to mm today " << endl;
```

- **Nhắc nhập, đọc và in lại giá trị (Step #2)** (S27):

```cpp
//Step #2, Get the input (prompt, read)
cout << "Please enter the number of inches "
     << " that you wish to convert: ";

cin >> inches; //read the # inches

//echo what was entered
cout << "You entered: " << inches << "in " << endl;
```

- **Chuyển đổi, hiển thị kết quả và kết thúc (Steps #3–#5)** (S28):

```cpp
//Step #3 Convert inches to millimeters
mm = 25.4 * inches;
//Step #4 Display the results
cout << inches << "in converts to " << mm << "mm " << endl;

//Step #5 Sign off message
cout << "Thank you for using CONVERT " << endl;
return 0;
```

> [!example] Bổ sung (Supplementary) — chương trình C++ hoàn chỉnh đã biên dịch và kết quả chạy thực tế
> Lưu ý ba chi tiết thực hành khi ghép các slide 22–28 thành một tệp hoàn chỉnh:
> 1. Slide PowerPoint hiển thị dấu ngoặc kép cong (`“...”`), trình biên dịch C++ sẽ báo lỗi nếu giữ nguyên — cần dùng dấu ngoặc kép thẳng chuẩn ASCII (`"..."`).
> 2. Đoạn code ở slide 27 cài đặt phần nhắc, đọc và in lại (echo), bỏ qua vòng lặp xác nhận ở thuật toán slide 20 (vì câu lệnh rẽ nhánh và vòng lặp được học ở bài sau).
> 3. Ghép các slide 24–28 lại cho ta một chương trình C++17 hợp lệ hoàn chỉnh:
>
> ```cpp
> #include <iostream>
> using namespace std;
>
> /* ***********************************
>    CS160 Programming Assignment #0
>    Purpose of this program is to convert
>    inches entered in by the user into
>    millimeters and display the results
>    ********************************* */
>
> int main()
> {
>     float inches;
>     float mm;
>
>     cout << "Welcome! We will be converting"
>          << " inches to mm today " << endl;
>
>     cout << "Please enter the number of inches "
>          << " that you wish to convert: ";
>     cin >> inches;
>     cout << "You entered: " << inches << "in " << endl;
>
>     mm = 25.4 * inches;
>     cout << inches << "in converts to " << mm << "mm " << endl;
>
>     cout << "Thank you for using CONVERT " << endl;
>     return 0;
> }
> ```
>
> Khi biên dịch bằng `g++ -std=c++17` và chạy với đầu vào `2`, kết quả stdout chính xác là:
> ```text
> Welcome! We will be converting inches to mm today 
> Please enter the number of inches  that you wish to convert: You entered: 2in 
> 2in converts to 50.8mm 
> Thank you for using CONVERT 
> ```
> (Lưu ý có hai khoảng trắng trước từ `that` do chuỗi thứ nhất kết thúc bằng một dấu cách và chuỗi thứ hai bắt đầu bằng một dấu cách.)

## 6. Bài tập trên lớp

Slide 29 yêu cầu bạn viết **thuật toán (các bước bằng ngôn ngữ tự nhiên)** để giải ba bài toán sau (S29):

1. Chuyển đổi độ **Celsius sang Fahrenheit**.
2. Cho $a$, $b$ và $c$, tìm $x$ thỏa mãn:

$$
ax^2 + bx + c = 0
$$

3. Cho **Ngày / Tháng / Năm**, xác định đó là **ngày thứ bao nhiêu trong năm**.

> [!note]- Bổ sung (Supplementary) — lời giải thuật toán cho các bài tập slide 29
> **1. Chuyển đổi độ Celsius sang Fahrenheit**
> Công thức:
>
> $$
> F = \frac{9}{5}C + 32
> $$
>
> - Bước 1: Nhập nhiệt độ theo độ C ($C$).
> - Bước 2: Tính $F = (9.0 / 5.0) \times C + 32$. (Trong C++, phải viết `9.0 / 5.0` vì `9 / 5` là phép chia nguyên cho kết quả `1` thay vì `1.8`!)
> - Bước 3: Xuất $F$.
>
> **2. Giải phương trình $ax^2 + bx + c = 0$**
> - Bước 1: Nhập các hệ số thực $a, b, c$.
> - Bước 2: Nếu $a = 0$:
>   - Nếu $b = 0$ và $c = 0$, xuất "vô số nghiệm".
>   - Ngược lại nếu $b = 0$ và $c \neq 0$, xuất "vô nghiệm".
>   - Ngược lại ($b \neq 0$), xuất nghiệm $x = -c / b$.
> - Bước 3: Ngược lại ($a \neq 0$), tính biệt thức $\Delta = b^2 - 4ac$:
>   - Nếu $\Delta < 0$, xuất "vô nghiệm thực".
>   - Ngược lại nếu $\Delta = 0$, xuất nghiệm kép $x = -b / (2a)$.
>   - Ngược lại ($\Delta > 0$), xuất hai nghiệm thực phân biệt $x_1 = (-b - \sqrt{\Delta}) / (2a)$ và $x_2 = (-b + \sqrt{\Delta}) / (2a)$.
>
> **3. Tìm ngày thứ bao nhiêu trong năm từ Ngày / Tháng / Năm**
> - Bước 1: Nhập `day`, `month` và `year`.
> - Bước 2: Kiểm tra `year` có phải năm nhuận hay không: `year` là năm nhuận nếu chia hết cho 400, **hoặc** chia hết cho 4 và **không** chia hết cho 100.
> - Bước 3: Khởi tạo danh sách số ngày của 12 tháng là $[31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]$, đổi tháng 2 thành `29` nếu `year` là năm nhuận.
> - Bước 4: Khởi tạo `total = day`. Cộng thêm số ngày của từng tháng đã qua $m$ từ $1$ đến $\text{month} - 1$.
> - Bước 5: Xuất `total`. (Ví dụ: `29/02/2024` cho $31 + 29 = 60$, còn `01/03/2025` cho $31 + 28 + 1 = 60$.)

## 7. Bổ sung — Theo dõi độ phức tạp, giai thừa và bài tập bằng Python

Đoạn mã Python dưới đây kiểm chứng vết chạy thuật toán giai thừa ở slide 12, so sánh tốc độ tăng trưởng Big-O ở slide 13 và kiểm tra các thuật toán bài tập ở slide 29.

```python
import math


def factorial_trace(n):
    """Simulate the slide 12 factorial algorithm."""
    s = 1
    steps = []
    while n > 1:
        s = s * n
        n = n - 1
        steps.append((n, s))
    return s, steps


val, trace = factorial_trace(5)
print(f"5! = {val} | trace (N, S): {trace}")

# Complexity growth comparison (slide 13) for small n
for n in (2, 4, 8, 12):
    print(
        f"n={n:2d} | O(1)=1 O(log n)={math.ceil(math.log2(n)):2d} "
        f"O(n)={n:2d} O(n^2)={n**2:3d} O(n^3)={n**3:4d} "
        f"O(2^n)={2**n:4d} O(n!)={math.factorial(n)}"
    )


def solve_quadratic(a, b, c):
    """Solve ax^2 + bx + c = 0 (slide 29 exercise 2)."""
    if a == 0:
        return ("linear", -c / b) if b != 0 else ("degenerate", None)
    d = b * b - 4 * a * c
    if d < 0:
        return ("no real roots", ())
    if d == 0:
        return ("double root", (-b / (2 * a),))
    r = math.sqrt(d)
    return ("two roots", ((-b - r) / (2 * a), (-b + r) / (2 * a)))


def day_of_year(day, month, year):
    """Return 1-based day of the year for (day, month, year) (slide 29 exercise 3)."""
    is_leap = (year % 400 == 0) or (year % 4 == 0 and year % 100 != 0)
    days_in_month = [31, 29 if is_leap else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    return sum(days_in_month[: month - 1]) + day


print("C->F: 0C =", 9 / 5 * 0 + 32, "| 100C =", 9 / 5 * 100 + 32)
print("Quadratic (1, -5, 6):", solve_quadratic(1, -5, 6))
print("Day of year 2024-02-29:", day_of_year(29, 2, 2024), "| 2025-03-01:", day_of_year(1, 3, 2025))
# 5! = 120 | trace (N, S): [(4, 5), (3, 20), (2, 60), (1, 120)]
# n= 2 | O(1)=1 O(log n)= 1 O(n)= 2 O(n^2)=  4 O(n^3)=   8 O(2^n)=   4 O(n!)=2
# n= 4 | O(1)=1 O(log n)= 2 O(n)= 4 O(n^2)= 16 O(n^3)=  64 O(2^n)=  16 O(n!)=24
# n= 8 | O(1)=1 O(log n)= 3 O(n)= 8 O(n^2)= 64 O(n^3)= 512 O(2^n)= 256 O(n!)=40320
# n=12 | O(1)=1 O(log n)= 4 O(n)=12 O(n^2)=144 O(n^3)=1728 O(2^n)=4096 O(n!)=479001600
# C->F: 0C = 32.0 | 100C = 212.0
# Quadratic (1, -5, 6): ('two roots', (2.0, 3.0))
# Day of year 2024-02-29: 60 | 2025-03-01: 60
```

## Những hiểu lầm thường gặp và các phân biệt quan trọng

- **Thuật toán $\neq$ mã nguồn.** Thuật toán là dãy các bước không phụ thuộc vào máy cụ thể (tương ứng chương trình trên máy Turing), được viết bằng ngôn ngữ tự nhiên, mã giả hoặc lưu đồ (S11–S12, S16); còn mã nguồn là bản dịch của thuật toán sang một ngôn ngữ cụ thể như C++ (S5, S14).
- **Mã giả $\neq$ mã nguồn.** Mã giả dùng ngôn ngữ tự nhiên cho con người đọc và không biên dịch trực tiếp được, trong khi mã nguồn tuân theo cú pháp chặt chẽ để trình biên dịch dịch sang mã máy nhị phân (S5).
- **Tư duy lập trình $\neq$ học thuộc cú pháp.** Có hàng nghìn ngôn ngữ lập trình; hiểu cách phân rã bài toán thành từng bước quan trọng hơn nhiều so với cú pháp của riêng một ngôn ngữ nào (S7, S14, S16).
- **IDE $\neq$ trình biên dịch (compiler).** Trình biên dịch dịch mã nguồn sang mã máy; còn IDE là ứng dụng gộp chung trình soạn thảo, trình biên dịch, terminal và trình gỡ lỗi vào một giao diện (S9–S10).
- **`endl` kết thúc bằng chữ cái `l`, không phải chữ số `1`** (S26). Viết `end1` sẽ gây lỗi biên dịch vì `end1` không phải định danh chuẩn.
- **Độ phức tạp thời gian $\neq$ độ phức tạp bộ nhớ.** Cả hai đều dùng tốc độ tăng Big-O, nhưng độ phức tạp thời gian đo số lệnh thực thi theo kích thước đầu vào còn độ phức tạp bộ nhớ đo dung lượng bộ nhớ tiêu thụ (S13).

## Tóm tắt

- **Chương trình máy tính** là tập hợp các chỉ dẫn có tổ chức theo từng bước; quá trình viết chương trình bắt đầu từ việc thiết kế các bước giải trước khi viết code (S2–S3, S14).
- Chỉ dẫn tồn tại dưới dạng **mã máy** (`0`/`1`, chạy trực tiếp), **mã giả** (ngôn ngữ tự nhiên cho người đọc) và **mã nguồn** (được biên dịch sang mã máy) (S5).
- **Chu trình lập trình** lặp lại các bước **Edit**, **Compile**, **Run** và **Debug**, trong đó gỡ lỗi tốn nhiều thời gian nhất (S6).
- **Ngôn ngữ lập trình** trải từ bậc thấp (mã máy, hợp ngữ) đến bậc cao (thủ tục, hàm, hướng đối tượng) cùng xu hướng scripting và AI prompts; **editor**, **compiler**, **terminal** và **debugger** tạo thành môi trường lập trình (thường gộp trong một **IDE**) (S7–S10).
- **Thuật toán** (mô hình hóa trừu tượng qua **máy Turing**) không phụ thuộc máy cụ thể, được biểu diễn bằng ngôn ngữ tự nhiên, mã giả hoặc lưu đồ, và được phân tích bằng các lớp độ phức tạp **Big-O** từ $O(1)$ đến $O(n!)$ (S11–S13).
- Viết chương trình C++ bắt đầu từ thuật toán tiếng Anh (hiểu bài toán $\rightarrow$ viết các bước $\rightarrow$ viết code), rồi thêm `#include <iostream>`, `using namespace std;`, chú thích đầu tệp (`//` hoặc `/* ... */`), `int main()`, biến `float`, `cout`, `cin`, phép tính và `return 0;` (S14–S28).

## Câu hỏi ôn tập

1. Mã máy, mã giả và mã nguồn khác nhau như thế nào về khả năng đọc hiểu và khả năng thực thi?
2. Bốn bước của chu trình lập trình là gì, và bước nào tốn nhiều thời gian nhất?
3. Nêu hai ưu điểm và hai nhược điểm của IDE so với việc dùng rời các công cụ (editor, compiler, terminal, debugger).
4. Vì sao thuật toán được xem là trừu tượng hơn chương trình, và máy Turing đóng vai trò gì trong định nghĩa đó?
5. Chạy tay thuật toán tính giai thừa ở slide 12 với $N = 3$ và $N = 1$. Giá trị $S$ cuối cùng là bao nhiêu?
6. Sắp xếp sáu lớp độ phức tạp Big-O từ slide 13 theo thứ tự từ tăng nhanh nhất đến tăng chậm nhất.
7. Vì sao các slide 14–16 khuyên nên viết thuật toán bằng ngôn ngữ tự nhiên trước khi viết bất kỳ dòng code C++ nào?
8. Chú thích `//` và `/* ... */` trong C++ khác nhau ở điểm nào, và slide 26 cảnh báo lỗi chính tả phổ biến nào ở `endl`?
9. Trong bài tập phương trình bậc hai ở slide 29 ($ax^2 + bx + c = 0$), trường hợp nào làm công thức nghiệm bậc hai chuẩn bị sai nếu quên kiểm tra trước?

> [!question]- Đáp án ngắn
> 1. Mã máy (chuỗi `0` và `1`) được phần cứng thực thi trực tiếp; mã giả dùng ngôn ngữ tự nhiên cho con người đọc và không biên dịch được; mã nguồn vừa dễ đọc vừa đủ chặt chẽ để biên dịch sang mã máy (S5).
> 2. Edit, Compile, Run và Debug; **Debug** tốn nhiều thời gian nhất (S6).
> 3. Ưu điểm: tích hợp tất cả trong một, thân thiện, không cần tự cấu hình, có tính năng bổ trợ. Nhược điểm: tốn nhiều RAM và ổ đĩa, hạn chế kỹ năng cấu hình, có thể cần bản quyền, có thể theo dõi dữ liệu người dùng (S10).
> 4. Thuật toán định nghĩa các bước hữu hạn để giải bài toán trên máy Turing trừu tượng nên không phụ thuộc vào tập lệnh của một máy tính vật lý cụ thể nào (S11).
> 5. Với $N = 3$: $S$ nhận các giá trị $1 \rightarrow 3 \rightarrow 6$, xuất $6$. Với $N = 1$: vòng lặp `While N > 1` không chạy, xuất $S = 1$ (S12).
> 6. Từ tăng nhanh nhất đến tăng chậm nhất: $O(n!), O(2^n), O(n^2)/O(n^3)\text{ (polynomial)}, O(n), O(\log(n)), O(1)$ (S13).
> 7. Thiết kế phương pháp giải là phần khó nhất; tạm bỏ qua cú pháp C++ giúp tập trung vào các bước rõ ràng, đúng thứ tự trước khi chuyển sang mã lệnh (S14–S16).
> 8. `//` chú thích đến hết một dòng, còn `/* ... */` chú thích mọi nội dung giữa cặp dấu mở-đóng trên nhiều dòng (S23–S24); `endl` kết thúc bằng chữ cái `l`, không phải chữ số `1` (S26).
> 9. $a = 0$: phép chia cho $2a$ sẽ chia cho 0; phương trình suy biến thành phương trình bậc nhất $bx + c = 0$ (hoặc trường hợp suy biến $c = 0$).

## Tài liệu tham khảo

- Slide bài giảng: `CS160_Week1b.pdf` ("Week 1b: Introduction (cont.)", slides 1–29), CS160 Introduction to Computer Science (tài liệu môn học riêng tư, không xuất bản).
- Đề cương môn học: `APCS_CS160_Course syllabus_2025.pdf`, §5 Kế hoạch giảng dạy và §7 Giáo trình (riêng tư).
- Stephen Prata, *C++ Primer Plus*, SAMS (đề cương §7).
- Walter Savitch, *Absolute C++*, 6th ed., Addison Wesley (đề cương §7).

Bài trước: [[vi/Courses/CS160/Lecture-1-1-Problem-Solving-and-Algorithms|Bài 1.1]] · Môn học: [[vi/Courses/CS160/index|CS160]]
