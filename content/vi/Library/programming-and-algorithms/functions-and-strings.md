---
title: Bài 4 — Hàm và Chuỗi ký tự (Functions and Strings)
note_id: programming-and-algorithms-functions-and-strings
lang: vi
type: article
order: 40
sources:
  - "Programming: weekly slides 4 (local source) (slides 1–43)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus; Walter Savitch, Absolute C++, 6th ed. (syllabus §7)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 685848fe6be2
tags:
  - programming-and-algorithms
  - functions
  - strings
  - c-strings
  - pass-by-reference
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 4 (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Giả sử bạn phải tính $S = a! + b! + c!$ (S3). Với những gì đã biết, bạn sẽ viết vòng lặp giai thừa **ba lần**, mỗi số một lần. Việc đó tốn thời gian, và mỗi lần sửa lỗi phải sửa ở ba chỗ (S3). Một **hàm (function)** cho phép bạn viết vòng lặp **một lần**, đặt cho nó một cái tên, và dùng nó bất cứ khi nào cần (S4). Nửa sau của bài giới thiệu **chuỗi (string)**: C++ lưu văn bản như một cái tên hay một câu ra sao, và cách đọc, so sánh, sao chép nó một cách an toàn.

Bài giảng gồm bốn phần:

1. hàm là gì, và cách khai báo, định nghĩa, gọi hàm (S3–S12);
2. tham số: truyền tham trị và truyền tham chiếu (S13–S23);
3. chuỗi C: lưu, đọc, in (S24–S37);
4. các thao tác trên chuỗi, kiểm tra ký tự và bài tập (S38–S43).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]] (vòng lặp).

## 1. Hàm

### 1.1 Hàm là gì

**Hàm** là một **khối câu lệnh có tên** làm một việc (S5, S7). Bạn **gọi (call, invoke)** nó từ `main` hoặc từ một hàm khác, nhờ vậy không phải dồn mọi code vào `main` (S5). Khi thiết kế thuật toán, hãy chia chương trình thành các **công việc chính**, mỗi việc là một hàm được chương trình chính gọi (S6).

- **Dữ liệu đi vào** qua các **tham số (argument)**, viết trong ngoặc sau tên hàm; nếu không có tham số thì viết cặp ngoặc rỗng `()` (S7).
- **Dữ liệu đi ra** qua **kiểu trả về (return type)**, có thể là bất kỳ kiểu nào; nếu hàm không trả về gì thì kiểu trả về là `void` (S7).

> [!note] Bổ sung — Một hình ảnh so sánh
> Hàm giống như một máy bán hàng tự động: bạn bỏ thứ gì đó vào (tham số), nó làm việc bên trong, và một thứ gì đó đi ra (giá trị trả về). Bạn không cần biết bên trong nó hoạt động thế nào mới dùng được, giống như với `pow` hay `sqrt`.

### 1.2 Khai báo, định nghĩa và gọi hàm

Một hàm có hai phần (S8):

- **nguyên mẫu (prototype)**, tức phần khai báo: kiểu trả về, tên và tham số, kết thúc bằng `;`;
- **phần cài đặt (implementation)**, tức phần định nghĩa: cùng phần đầu đó, theo sau là thân hàm.

```cpp
//function prototype/declaration
return_type func_name(<args>);

int main() {
    //do something...
    return 0;
}

//function implementation
return_type func_name(<args>) {
    <variable definitions>
    <executable statements>
    [return value;]
}
```

Một hàm **phải được khai báo trước khi dùng**. Vì vậy hãy đặt các nguyên mẫu một dòng ở đầu chương trình; phần cài đặt có thể nằm ở đâu cũng được (S9).

Một hàm không bao giờ được gọi thì không bao giờ được dùng (S10). Bạn đã từng gọi hàm của thư viện toán: `some_variable = pow(x, 3);` (S10). Trong lúc gọi, `main` **tạm dừng**, `pow` chạy với các tham số `x` và `3`, và kết quả được **trả về** cho `main` (S11).

### 1.3 Ví dụ giai thừa

Phiên bản trên slide (S12), có một chỗ sửa: slide viết `s = s*n;`, nhưng trong hàm không có biến `n` nào; phải là `s = s*x;`.

```cpp
#include <iostream>
using namespace std;

long long factorial(int x);              // function prototype

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    long long S = factorial(a) + factorial(b) + factorial(c);
    cout << "S = " << S << endl;
    return 0;
}

long long factorial(int x) {             // function implementation
    long long s = 1;
    while (x > 0) {
        s = s * x;                       // the slide writes s*n; it must be x
        --x;
    }
    return s;
}
```

Với dữ liệu nhập `3 4 5`: 3! + 4! + 5! = 6 + 24 + 120.

```text
S = 150
```

## 2. Tham số: truyền tham trị và truyền tham chiếu

### 2.1 Tham số hình thức và tham số thực

- **Tham số hình thức (formal argument)** là các biến được khai báo ở **đầu hàm**, như `int x` trong `factorial` (S14–S15). Chúng giống các biến cục bộ, nhận giá trị đầu tiên từ lời gọi (S15).
- **Tham số thực (actual argument)** là các giá trị được viết trong **lời gọi**, như `a` trong `factorial(a)` (S15).

C++ kiểm tra **số lượng và kiểu** của tham số thực có khớp với tham số hình thức không, và giá trị trả về có được dùng đúng không (S17).

### 2.2 Truyền tham trị (mặc định)

Khi hàm được gọi, các tham số thực được **sao chép** vào vùng nhớ cục bộ của hàm. Nếu hàm thay đổi một tham số hình thức, nó chỉ thay đổi **bản sao của nó**; tham số thực ở nơi gọi **không bao giờ đổi** (S16, S18). Vì thế bạn có thể truyền hằng và giá trị viết sẵn, như `factorial(5)` (S18). Đây là cách **mặc định** trong C++ (S18).

### 2.3 Truyền tham chiếu: `&`

Với một **tham số tham chiếu (reference argument)**, viết với `&`, tham số hình thức **chính là** biến của nơi gọi, không phải bản sao. Hàm có thể **thay đổi vĩnh viễn** tham số thực (S19).

| | Truyền tham trị | Truyền tham chiếu |
| --- | --- | --- |
| Cú pháp | `void f(int x)` | `void f(int& x)` |
| Hàm nhận được gì | một bản sao | chính biến của nơi gọi |
| Có đổi được biến của nơi gọi không? | không | **có** |
| Tham số thực có thể là | biểu thức bất kỳ: `f(a + 1)`, `f(5)` | **chỉ một biến**, không phải hằng hay giá trị viết sẵn |
| Công dụng thường gặp | đưa thông tin **vào** | đưa thông tin **ra**, ví dụ nhiều kết quả |

(S20–S21)

> [!note] Bổ sung — Một hình ảnh so sánh
> Truyền tham trị giống như đưa ai đó **bản photo** vở ghi của bạn: họ viết bậy lên đó thì bản gốc vẫn sạch. Truyền tham chiếu là đưa **chính cuốn vở gốc**: họ viết gì thì nó ở lại đó.

### 2.4 Hai câu đố

**Câu đố 1** (S22): chương trình in ra gì?

```cpp
void exercise(int& x, int y);
int main() {
    int a=4, b=5;
    exercise(a, b);
    cout << a << " and " << b << endl;
    a = 4; b = 5;
    exercise(b, a);
    cout << a << " and " << b << endl;
    return 0;
}
void exercise(int& x, int y) {
    ++x;
    y = 2*x;
}
```

**Câu đố 2** (S23), dùng `int main` thay cho `void main` trên slide (không hợp lệ trong C++) và dấu nháy thẳng:

```cpp
void numbers(int x, int & y);
int main() {
    int a=10, b=20;
    numbers(a,b);
    cout << a << " " << b << endl;
    numbers(b,a);
    cout << a << " " << b << endl;
}
void numbers(int x, int & y){
    int b;
    x += 40;
    y += 55;
    b = 10;
}
```

> [!question]- Tự kiểm tra: lần vết cả hai câu đố trước khi đọc đáp án
> **Câu đố 1.** Trong `exercise(a, b)`, `x` **chính là** `a` (tham chiếu) còn `y` là bản sao của `b`. `++x` làm `a` = 5; `y = 2*x` chỉ đổi bản sao. In ra `5 and 5`. Sau đó `exercise(b, a)`: giờ `x` **chính là** `b`, nên `b` = 6; `a` vẫn là 4. In ra `4 and 6`.
>
> **Câu đố 2.** Trong `numbers(a, b)`, `x` là bản sao của `a`, `y` **chính là** `b`. `x += 40` chỉ đổi bản sao; `y += 55` làm `b` = 75; dòng `b = 10` cục bộ là một biến **khác** nằm trong hàm và không đụng tới `b` của `main`. In ra `10 75`. Sau đó `numbers(b, a)`: `y` **chính là** `a`, nên `a` = 10 + 55 = 65. In ra `65 75`.
>
> Cả hai chương trình đã được biên dịch và chạy; kết quả khớp với slide:
>
> ```text
> 5 and 5
> 4 and 6
> 10 75
> 65 75
> ```

## 3. Chuỗi C

### 3.1 Chuỗi là một mảng ký tự

Bản thân ngôn ngữ C++ không có kiểu chuỗi dựng sẵn; **lớp (class)** `string` đến từ một thư viện (S24). **Chuỗi** nghĩa là một dãy ký tự, như một cái tên hay một địa chỉ, và trong C lẫn C++ nó được lưu dưới dạng **mảng ký tự**: các ký tự nằm nối tiếp nhau trong bộ nhớ (S24).

**Chuỗi C (C-string)**, hay chuỗi kết thúc bằng null, là một mảng `char` kết thúc bằng ký tự đặc biệt `'\0'`, gọi là **ký tự null kết thúc (terminating null)** (S25). Vì vậy nó cần **thêm một chỗ** (S25):

```cpp
char <string name> [ <string length> + 1 ];

char str1[5];          // room for at most 4 characters + '\0'
char str2[]{"hello"};  // the compiler makes it 6 chars: h e l l o '\0'
```

### 3.2 Đọc chuỗi bằng `cin >>`

Với một chuỗi **không có khoảng trắng**, như tên gọi, `cin >> str;` dùng được (S26). Nếu bạn gõ `hi`, mảng chứa `'h' 'i' '\0'` (S26). `cin >>` **bỏ qua khoảng trắng ở đầu**, đọc ký tự **cho tới khi gặp khoảng trắng**, rồi **tự thêm `'\0'`** (S27).

**Nguy hiểm** (S28–S30). Một mảng kích thước 5 có 5 byte, nên chứa được **tối đa 4 ký tự** cộng với `'\0'` (S28). Nếu người dùng gõ `hello`, `cin >> str` lưu `'h' 'e' 'l' 'l' 'o' '\0'`: ký tự `'\0'` rơi vào vùng nhớ **ngoài mảng**. Điều này cực kỳ nguy hiểm và có thể làm chương trình crash (segmentation fault) (S29). C++ **không kiểm tra biên của mảng**; nó giả định bạn biết mình đang làm gì (S30).

### 3.3 Đọc an toàn với `cin.get`

`cin.get` có ba dạng (S31–S33):

```cpp
char ch;
ch = cin.get();      // or cin.get(ch); reads the next character, even a space or '\n'

char str[5];
cin.get(str, 5);           // reads at most 4 characters, stops at '\n'
cin.get(str, 5, '\n');     // the same, with the stopping character written out
```

Dạng tổng quát là `cin.get(string, max_size, delimiting_char);`. Nó đọc cho tới khi đã đọc `max_size − 1` ký tự **hoặc** gặp ký tự phân cách (delimiter), nên không bao giờ ghi ra ngoài mảng. Vì ký tự phân cách không nhất thiết là khoảng trắng, nó đọc được **cả một họ tên, một câu hay một đoạn văn** (S33).

**Cái bẫy** (S34): `cin.get` với chuỗi **không đọc ký tự phân cách**; ký tự đó vẫn còn trong dữ liệu nhập. Bạn phải "ăn" nó trước lần đọc kế tiếp, bằng `cin.get();` hoặc `while (cin.get() != '\n');`.

> [!example] Bổ sung — `cin.get` khi chạy thật
> ```cpp
> #include <iostream>
> using namespace std;
>
> int main() {
>     char name[20];
>     char word[5];
>
>     cin.get(name, 20, '\n');   // reads a whole line, at most 19 characters
>     cin.get();                 // "eat" the '\n' that cin.get left behind
>     cin.get(word, 5);          // at most 4 characters, then '\0'
>
>     cout << "[" << name << "]" << endl;
>     cout << "[" << word << "]" << endl;
>     return 0;
> }
> ```
>
> Với hai dòng nhập `Ho Chi Minh City` và `hello`:
>
> ```text
> [Ho Chi Minh City]
> [hell]
> ```
>
> Các khoảng trắng được giữ lại (khác với `cin >>`), và `hello` được cắt an toàn còn 4 ký tự. Nếu không có dòng `cin.get();`, lần đọc thứ hai sẽ dừng ngay ở ký tự `'\n'` còn sót lại và `word` sẽ rỗng.

### 3.4 Dùng, in và truyền chuỗi

- Truy cập một ký tự theo chỉ số: `str[3] = 'a';` (S35).
- Duyệt một chuỗi C cho tới `'\0'` (hoặc tới `strlen(str)`) (S35):

```cpp
for (int i=0; str[i]!='\0'; ++i) {
     //do something
}
```

- In bằng `cout << str;`: nó in các ký tự **cho tới `'\0'`**. Nếu thiếu `'\0'`, nó sẽ in tiếp rác trong bộ nhớ (S36).
- Truyền chuỗi vào hàm bằng `void doSth(char str[]);`. Hàm có thể **thay đổi chuỗi vĩnh viễn**, vì mảng được truyền bằng địa chỉ của nó (S37).

## 4. Các thao tác trên chuỗi

### 4.1 So sánh: dùng `strcmp`, không dùng `==`

Bạn **không thể** so sánh hai chuỗi C bằng `==` (S38). Tên mảng là **địa chỉ** của phần tử đầu tiên, nên `str1 == str2` so sánh hai địa chỉ, không so các ký tự (S38). Thay vào đó, include `<string.h>` (trong C++ là `<cstring>`) và gọi `strcmp(first, second)`, hàm này trả về (S39):

- **0** nếu hai chuỗi bằng nhau;
- **< 0** nếu chuỗi đầu đứng trước chuỗi sau (theo thứ tự chữ cái);
- **> 0** nếu chuỗi đầu đứng sau chuỗi sau.

### 4.2 Sao chép: dùng `strcpy`, không dùng `=`

Bạn cũng **không thể** sao chép bằng `=`: `str1 = str2;` là không hợp lệ, vì tên mảng là một địa chỉ **hằng**, và phép gán sẽ cố dời chỗ cả mảng (S40). Hãy dùng `strcpy(str1, str2);` để chép các ký tự của `str2` vào `str1` (S40).

> [!example] Bổ sung — `==` và `strcmp`, `=` và `strcpy`
> ```cpp
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> int main() {
>     char str1[10] = "apple", str2[10] = "apple";
>     cout << (str1 == str2) << endl;            // compares addresses: 0
>     cout << strcmp(str1, str2) << endl;        // compares characters: 0 means equal
>     cout << (strcmp("apple", "banana") < 0) << endl;
>     strcpy(str1, "kiwi");                      // instead of str1 = ...
>     cout << str1 << endl;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 0
> 0
> 1
> kiwi
> ```
>
> Hai mảng chứa cùng nội dung, nhưng `==` nói "không bằng" (0) vì chúng là hai mảng khác nhau ở hai địa chỉ; trình biên dịch còn cảnh báo "comparison between two arrays". `strcmp` trả về 0: bằng nhau. Hãy nhớ cái bẫy: với `strcmp`, **0 nghĩa là bằng nhau**.

### 4.3 Kiểm tra ký tự: `<ctype.h>`

`<ctype.h>` (trong C++ là `<cctype>`) phân loại từng ký tự (S41):

| Hàm | Đúng với |
| --- | --- |
| `isspace(c)` | `' '`, `'\t'`, `'\n'`, `'\r'` |
| `isalpha(c)` | chữ cái `'A'–'Z'`, `'a'–'z'` |
| `ispunct(c)` | dấu câu: `.` `,` `?` `!` … |
| `isdigit(c)` | chữ số `'0'–'9'` |
| `islower(c)` | chữ thường |
| `toupper(c)` | đổi sang chữ hoa (với chữ thường, trong ASCII đó là `c - 32`) |

### 4.4 Bài tập (S42–S43)

Với một chuỗi nhập vào, viết các hàm để:

1. đếm số **nguyên âm**;
2. đếm số **từ**, trong đó các từ cách nhau ít nhất một khoảng trắng;
3. **cắt bỏ** các khoảng trắng thừa ở đầu, ở cuối và giữa các từ: `"  I go   to school today.  "` → `"I go to school today."`;
4. kiểm tra `str2` có phải **chuỗi con** của `str` không;
5. kiểm tra `str` có phải **chuỗi đối xứng (palindrome)**, tức đọc ngược vẫn như cũ;
6. **xóa các ký tự trùng lặp**, giữ lại ký tự xuất hiện đầu tiên;
7. tìm mọi chỗ xuất hiện của `str1` trong `str` và **thay** chúng bằng `str2`.

> [!example]- Bổ sung — Lời giải (hãy tự làm trước!)
> ```cpp
> #include <cctype>
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> int countVowels(const char str[]) {
>     int count = 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         char c = tolower(str[i]);
>         if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
>     }
>     return count;
> }
>
> int countWords(const char str[]) {
>     int count = 0;
>     for (int i = 0; str[i] != '\0'; ++i)
>         if (str[i] != ' ' && (i == 0 || str[i - 1] == ' '))   // a word starts here
>             count++;
>     return count;
> }
>
> void trim(char str[]) {
>     int j = 0;                                   // where the next kept character goes
>     for (int i = 0; str[i] != '\0'; ++i) {
>         if (str[i] != ' ')
>             str[j++] = str[i];
>         else if (j > 0 && str[j - 1] != ' ')     // keep one space between words
>             str[j++] = ' ';
>     }
>     if (j > 0 && str[j - 1] == ' ') j--;         // remove a space at the end
>     str[j] = '\0';
> }
>
> bool isSubstring(const char str[], const char str2[]) {
>     int n = strlen(str), m = strlen(str2);
>     for (int start = 0; start + m <= n; ++start) {
>         int k = 0;
>         while (k < m && str[start + k] == str2[k]) k++;
>         if (k == m) return true;
>     }
>     return false;
> }
>
> bool isPalindrome(const char str[]) {
>     int i = 0, j = strlen(str) - 1;
>     while (i < j) {
>         if (str[i] != str[j]) return false;
>         i++; j--;
>     }
>     return true;
> }
>
> void removeDuplicates(char str[]) {
>     int j = 0;
>     for (int i = 0; str[i] != '\0'; ++i) {
>         bool seen = false;
>         for (int k = 0; k < j; ++k)
>             if (str[k] == str[i]) seen = true;
>         if (!seen) str[j++] = str[i];
>     }
>     str[j] = '\0';
> }
>
> void replaceAll(const char str[], const char str1[], const char str2[], char result[]) {
>     int n = strlen(str), m = strlen(str1), r = 0;
>     int i = 0;
>     while (i < n) {
>         if (m > 0 && strncmp(str + i, str1, m) == 0) {   // str1 starts at position i
>             strcpy(result + r, str2);
>             r += strlen(str2);
>             i += m;
>         } else {
>             result[r++] = str[i++];
>         }
>     }
>     result[r] = '\0';
> }
>
> int main() {
>     char s[] = "  I go   to school today.  ";
>     cout << countVowels(s) << " vowels, " << countWords(s) << " words" << endl;
>     trim(s);
>     cout << "[" << s << "]" << endl;
>
>     cout << isSubstring("hello world", "lo w") << isSubstring("hello", "hex") << endl;
>     cout << isPalindrome("level") << isPalindrome("hello") << endl;
>
>     char d[] = "programming";
>     removeDuplicates(d);
>     cout << d << endl;
>
>     char result[100];
>     replaceAll("the cat sat on the mat", "at", "og", result);
>     cout << result << endl;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 7 vowels, 5 words
> [I go to school today.]
> 10
> 10
> progamin
> the cog sog on the mog
> ```
>
> **Các ý cần nhớ.** Một từ **bắt đầu** ở một ký tự không phải khoảng trắng, đứng đầu chuỗi hoặc đứng sau một khoảng trắng. Cắt khoảng trắng và xóa ký tự trùng đều dùng **hai chỉ số**: `i` để đọc, `j` để ghi các ký tự được giữ lại, và cuối cùng đặt `'\0'` tại `j`. `const char str[]` hứa rằng hàm sẽ không đổi chuỗi. (`strncmp(a, b, m)` chỉ so m ký tự đầu.)

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Lần vết truyền tham trị và truyền tham chiếu** (như các câu đố ở S22–S23): đánh dấu tham số hình thức nào là bản sao và tham số nào **chính là** biến của nơi gọi; một biến cục bộ trùng tên với một biến trong `main` là một biến **khác**.
> - **Nguyên mẫu và phần cài đặt**: nguyên mẫu kết thúc bằng `;` và phải đứng trước lời gọi đầu tiên.
> - **Vì sao tham số tham chiếu cần một biến**: `f(5)` không được phép với `void f(int& x)`.
> - **Kích thước chuỗi C**: `char s[N]` chứa tối đa N − 1 ký tự; `"hello"` cần 6 byte.
> - **`cin >>` và `cin.get`**: `>>` dừng ở khoảng trắng và không kiểm tra kích thước; `cin.get(s, n)` đọc cả khoảng trắng, dừng ở n − 1 ký tự, và **để lại `'\n'`**.
> - **`==` và `=` không dùng được với chuỗi C**: dùng `strcmp` (0 nghĩa là bằng nhau) và `strcpy`.
> - **Viết một hàm chuỗi ngắn** với vòng lặp tới `'\0'`: đếm, tìm, đảo ngược, kiểm tra đối xứng.

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Đổi tham số thì đổi luôn biến của nơi gọi."** Chỉ đúng với tham số tham chiếu `&` (S16, S19).
- **"Biến `b` cục bộ trong hàm là `b` của `main`."** Không: mỗi hàm có các biến riêng của nó (S23).
- **"`char s[5]` chứa được 5 ký tự."** Nó chứa 4 ký tự cộng `'\0'` (S28).
- **"`cin >> s` là an toàn."** Nó có thể ghi quá cuối mảng (S29–S30).
- **"`str1 == str2` so sánh nội dung."** Nó so sánh địa chỉ (S38).
- **"`strcmp` trả về true khi bằng nhau."** Nó trả về **0** khi bằng nhau (S39).
- **`void main()`** (slide 23) không hợp lệ trong C++; hãy dùng `int main()`.

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Vì sao cần hàm | tránh lặp code; sửa một chỗ là đủ | S3–S4 |
| Hàm | khối có tên; tham số vào, giá trị trả về ra; `void` nếu không trả gì | S5–S7 |
| Nguyên mẫu / cài đặt | `long long factorial(int x);` / phần đầu + thân | S8–S9, S12 |
| Gọi hàm | `S1 = factorial(a);` tạm dừng nơi gọi | S10–S11 |
| Tham số hình thức / thực | ở đầu hàm / trong lời gọi | S14–S15 |
| Truyền tham trị | bản sao; biến của nơi gọi không bao giờ đổi | S16–S20 |
| Truyền tham chiếu | `int& x`; hàm đổi được biến của nơi gọi | S19, S21 |
| Chuỗi C | `char s[len + 1]`, kết thúc bằng `'\0'` | S24–S25 |
| Đọc | `cin >> s` (không khoảng trắng, không an toàn về kích thước); `cin.get(s, n, '\n')` rồi ăn `'\n'` | S26–S34 |
| In, truyền | `cout << s`; `void f(char s[])` có thể đổi `s` | S36–S37 |
| So sánh / sao chép | `strcmp` / `strcpy` trong `<cstring>` | S38–S40 |
| Kiểm tra ký tự | `isspace`, `isalpha`, `ispunct`, `isdigit`, `islower`, `toupper` | S41 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **function** (hàm) | một khối code có tên làm một việc và gọi được nhiều lần |
| **call / invoke** (gọi hàm) | chạy một hàm từ một chỗ khác trong chương trình |
| **prototype (declaration)** (nguyên mẫu, khai báo) | phần đầu của hàm kèm `;`, báo trước sự tồn tại của hàm |
| **implementation (definition)** (cài đặt, định nghĩa) | phần đầu của hàm cộng với thân hàm |
| **return type** (kiểu trả về) | kiểu của giá trị mà hàm trả lại; `void` nếu không có |
| **formal argument (parameter)** (tham số hình thức) | một biến ở đầu hàm |
| **actual argument** (tham số thực) | giá trị hay biến được viết trong lời gọi |
| **call by value** (truyền tham trị) | hàm nhận một bản sao |
| **call by reference** (truyền tham chiếu) | hàm nhận chính biến của nơi gọi (`&`) |
| **C-string** (chuỗi C) | một mảng `char` kết thúc bằng `'\0'` |
| **terminating null `'\0'`** (ký tự null kết thúc) | ký tự đặc biệt đánh dấu cuối một chuỗi C |
| **delimiter** (ký tự phân cách) | ký tự mà tại đó việc đọc dừng lại, như `'\n'` |

## Câu hỏi ôn tập

1. Hàm giải quyết vấn đề gì trong $S = a! + b! + c!$?
2. Nguyên mẫu và phần cài đặt của hàm khác nhau thế nào? Nguyên mẫu phải đặt ở đâu?
3. `s = s*n;` ở slide 12 sai ở đâu?
4. Định nghĩa tham số hình thức và tham số thực.
5. So sánh truyền tham trị và truyền tham chiếu: cú pháp, tác động lên nơi gọi, tham số thực được phép.
6. Lần vết câu đố 2 (slide 23). Vì sao dòng `b = 10` cục bộ không đổi `b` của `main`?
7. `char str[5]` chứa được bao nhiêu ký tự? Chuyện gì xảy ra với `cin >> str` khi nhập `hello`?
8. `cin.get(str, 5, '\n')` làm gì, và sau đó bạn phải làm gì?
9. Vì sao không viết được `if (str1 == str2)` hay `str1 = str2` với chuỗi C? Dùng gì thay thế?
10. `strcmp` trả về gì khi hai chuỗi bằng nhau?

> [!question]- Đáp án ngắn
> 1. Nó loại bỏ vòng lặp giai thừa bị lặp lại: viết một lần thành `factorial(x)` và gọi ba lần (S3–S4).
> 2. Nguyên mẫu là phần đầu kèm `;`; phần cài đặt là phần đầu cộng thân hàm. Nguyên mẫu phải đứng trước lời gọi đầu tiên, thường ở đầu tệp (S8–S9).
> 3. Trong hàm không có biến `n`; phải là `s = s*x;` (S12).
> 4. Tham số hình thức được khai báo ở đầu hàm; tham số thực là các giá trị trong lời gọi (S15).
> 5. Tham trị: `int x`, một bản sao, nơi gọi không đổi, cho phép biểu thức bất kỳ. Tham chiếu: `int& x`, chính biến của nơi gọi, có thể bị đổi, bắt buộc là biến (S19–S21).
> 6. In `10 75` rồi `65 75`. `b` của hàm là một biến cục bộ riêng (S23).
> 7. 4 ký tự cộng `'\0'`. Với `hello`, ký tự `'\0'` bị ghi ra ngoài mảng, có thể làm chương trình crash (S28–S29).
> 8. Nó đọc tối đa 4 ký tự, hoặc tới `'\n'`, và thêm `'\0'`; nó không đọc `'\n'`, nên phải ăn ký tự đó bằng `cin.get();` (S32–S34).
> 9. Tên mảng là một địa chỉ hằng: `==` so sánh địa chỉ còn `=` không dời được mảng. Dùng `strcmp` và `strcpy` (S38–S40).
> 10. 0 (S39).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 4 (local source)` (*Week 4: Functions & String*, slide 1–43), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy và §7 giáo trình.
- Stephen Prata, *C++ Primer Plus*: các chương về hàm và chuỗi kiểu C.
- Walter Savitch, *Absolute C++*, 6th ed.: các chương về hàm và chuỗi.

Bài trước: [[vi/Library/programming-and-algorithms/repeated-computation-and-invariants|Chủ đề 3]] · Bài sau: [[vi/Library/programming-and-algorithms/arrays-and-structs|Bài 5]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
