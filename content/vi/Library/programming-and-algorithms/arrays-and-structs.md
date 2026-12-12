---
title: Bài 5 — Mảng và Kiểu cấu trúc (Arrays and Structs)
note_id: programming-and-algorithms-arrays-and-structs
lang: vi
type: article
order: 50
sources:
  - "Programming: weekly slides 5 (local source) (slides 1–35)"
  - Programming & Algorithmic Thinking syllabus (local source) (course syllabus, §5)
reading: Stephen Prata, C++ Primer Plus (chapters on arrays and structures); Walter Savitch, Absolute C++ (chapters on arrays and structures)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: 79d17ff97e85
tags:
  - programming-and-algorithms
  - arrays
  - structs
  - lecture
publish: true
subject: programming-and-algorithms
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `Programming: weekly slides 5 (local source)`. **(S12)** nghĩa là "slide 12".
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** là phần hỗ trợ không có trên slide. **Trọng tâm thi (Exam focus)** liệt kê những gì dễ ra trong đề thi giấy.
> - **Mọi chương trình ở đây đều đã được biên dịch và chạy** bằng `g++ -std=c++17`; kết quả in ra là kết quả thật.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

## Vì sao bài này quan trọng

Hãy tưởng tượng lưu điểm của 100 sinh viên bằng 100 biến riêng lẻ: `score1`, `score2`, … và một vòng lặp thậm chí không duyệt qua chúng được. Một **mảng (array)** lưu nhiều giá trị **cùng kiểu** dưới một cái tên, đánh số 0, 1, 2, …, nhờ vậy một vòng lặp xử lý được tất cả. Còn một món hàng có mã, tên và giá: những giá trị **khác kiểu** nhưng thuộc về nhau. Một **struct** gom chúng thành một kiểu mới. Mảng và struct kết hợp với nhau giúp bạn mô hình hóa dữ liệu thật, chẳng hạn cả kho hàng của một cửa hàng.

Bài giảng gồm ba phần:

1. mảng một chiều: khai báo, khởi tạo, truy cập, truyền vào hàm (S3–S11);
2. mảng hai chiều và nhiều chiều, và mảng tốt/kém ở điểm nào (S12–S20);
3. struct, và mảng các struct (S21–S35).

**Trước khi bắt đầu:** [[vi/Library/programming-and-algorithms/repetition-and-loops|Bài 3.2]] (vòng lặp) và [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]] (hàm, tham số tham chiếu, chuỗi C).

## 1. Mảng một chiều

### 1.1 Mảng là gì

**Mảng** là một cấu trúc dữ liệu lưu **nhiều giá trị cùng kiểu** trong **các ô nhớ liền kề**, nối tiếp nhau (S3). Nó hữu ích cho các tập dữ liệu lớn hay các nhóm phần tử giống nhau (S3).

```cpp
<data type> <arrayName>[<size>];

int a[5];      // 5 integers: a[0], a[1], a[2], a[3], a[4]
```

```text
index:   0     1     2     3     4
a     [  ?  |  ?  |  ?  |  ?  |  ?  ]
```

**Kích thước phải là một biểu thức hằng biết được lúc biên dịch**, ví dụ `5` hay một `const int` (S4).

### 1.2 Khởi tạo

Mảng có thể được khởi tạo ngay khi khai báo; một mảng **chưa khởi tạo** chứa **rác** (S5):

```cpp
int a1[5]={1, 2, 3, 4, 5};   // 1 2 3 4 5   all elements
int a2[5]={1, 2};            // 1 2 0 0 0   some elements; the rest become 0
int a3[5]={0};               // 0 0 0 0 0   all elements = 0
int a4[]={1, 2, 3, 4, 5};    // 1 2 3 4 5   the size (5) is counted automatically
```

(S5)

### 1.3 Truy cập và duyệt mảng

Truy cập một phần tử bằng **chỉ số (index)**, **bắt đầu từ 0**: chỉ số hợp lệ từ 0 tới size − 1 (S6).

```cpp
int first=a[0]; //Access the 1st element
int last=a[4];  //Access the last/5th element
```

**Cẩn thận với truy cập ngoài phạm vi** (S6): `a[5]` không tồn tại với `int a[5]`, và C++ không ngăn bạn lại (Bài 4, S30).

Dùng vòng lặp để duyệt mọi phần tử (S7):

```cpp
for (int i=0; i<size; ++i) {
     cout << a[i] << " ";
}
```

> [!question]- Tự kiểm tra
> Sau `int a[6] = {2, 4};`, `a[1]`, `a[5]` và `a[6]` là gì?
>
> **Đáp án.** `a[1]` là 4; `a[5]` là 0 (các phần tử không được liệt kê thành 0); `a[6]` là **ngoài phạm vi**: mảng chỉ có chỉ số 0 tới 5, nên đọc nó là lỗi.

### 1.4 Truyền mảng vào hàm

```cpp
void doSth(int a[100], int size);   // the slide's "fixed-size" form
void doSth(int a[], int size);      // accepts an int array of any size
```

(S8) Hai điều cần nhớ:

- hàm không biết kích thước mảng, nên **hãy truyền số phần tử riêng**;
- **các phần tử của mảng có thể bị thay đổi vĩnh viễn từ bên trong hàm** (S8): mảng được truyền bằng địa chỉ của nó, không bị sao chép. (Thực ra trong tham số, C++ coi `int a[100]` y hệt như `int a[]`: con số 100 không được kiểm tra.)

Ví dụ đầy đủ trên slide (S9):

```cpp
const int MAX=1000;
void inputArray(int a[], int& n);
void printArray(int a[], int n);
long long sumArr(int a[], int n);

int main() {
    int a[MAX], size;
    inputArray(a, size);
    printArray(a, size);
    long long sum;
    sum = sumArr(a, size);
    return 0;
}

void printArray(int a[], int n) {
    for (int i=0; i<n; ++i)
        cout << a[i] << " ";
}

void inputArray(int a[], int& n) {
    cout<<"Input the number of elements: ";
    cin >> n;
    for (int i=0; i<n; ++i) {
        cout << "Element" << i+1 << " : ";
        cin >> a[i];
    }
}

long long sumArr(int a[], int n) {
    long long sum=0;
    for (int i=0; i<n; ++i)
        sum += a[i];
    return sum;
}
```

Để ý khuôn mẫu: mảng được khai báo với kích thước **tối đa** (`MAX`), và một biến riêng (`size`) đếm số phần tử **thực sự được dùng**. `inputArray` nhận `int& n` vì nó phải **trả số lượng về** cho `main`, còn mảng thì không cần `&`.

### 1.5 Bài tập (S10–S11)

Với một mảng N số nguyên, viết các hàm để:

1. kiểm tra mảng có **được sắp xếp tăng dần** không;
2. in mọi **số nguyên tố theo thứ tự ngược** với thứ tự nhập;
3. **xóa các số trùng lặp**, giữ lại số đầu tiên của mỗi giá trị, và in mảng mới;
4. `int findX(int a[], int n, int x);` trả về **chỉ số của x**, hoặc −1 nếu không tìm thấy;
5. nếu mảng **đã sắp tăng dần**: tìm lại chỉ số của x, và tìm chỉ số của x **đầu tiên**: `int find1stX(int sortedA[], int n, int x);`

> [!example]- Bổ sung — Lời giải (hãy tự làm trước!)
> ```cpp
> #include <iostream>
> using namespace std;
>
> bool isAscending(int a[], int n) {
>     for (int i = 0; i + 1 < n; ++i)
>         if (a[i] > a[i + 1]) return false;      // one pair out of order is enough
>     return true;
> }
>
> bool isPrime(int x) {
>     if (x < 2) return false;
>     for (int d = 2; d * d <= x; ++d)
>         if (x % d == 0) return false;
>     return true;
> }
>
> void printPrimesReversed(int a[], int n) {
>     for (int i = n - 1; i >= 0; --i)            // walk from the end
>         if (isPrime(a[i])) cout << a[i] << " ";
>     cout << endl;
> }
>
> void removeDuplicates(int a[], int& n) {        // n changes, so pass it by reference
>     int k = 0;                                  // number of values kept so far
>     for (int i = 0; i < n; ++i) {
>         bool seen = false;
>         for (int j = 0; j < k; ++j)
>             if (a[j] == a[i]) seen = true;
>         if (!seen) a[k++] = a[i];
>     }
>     n = k;
> }
>
> int findX(int a[], int n, int x) {              // linear search
>     for (int i = 0; i < n; ++i)
>         if (a[i] == x) return i;
>     return -1;
> }
>
> int find1stX(int sortedA[], int n, int x) {     // binary search for the FIRST x
>     int lo = 0, hi = n - 1, answer = -1;
>     while (lo <= hi) {
>         int mid = (lo + hi) / 2;
>         if (sortedA[mid] < x) lo = mid + 1;
>         else if (sortedA[mid] > x) hi = mid - 1;
>         else { answer = mid; hi = mid - 1; }    // found: remember it, keep looking left
>     }
>     return answer;
> }
>
> int main() {
>     int a[] = {7, 4, 7, 11, 4, 9, 2};
>     int n = 7;
>     cout << isAscending(a, n) << endl;
>     printPrimesReversed(a, n);
>     removeDuplicates(a, n);
>     for (int i = 0; i < n; ++i) cout << a[i] << " ";
>     cout << "(n = " << n << ")" << endl;
>     cout << findX(a, n, 11) << " " << findX(a, n, 5) << endl;
>
>     int s[] = {1, 3, 3, 3, 5, 8};
>     cout << isAscending(s, 6) << " " << find1stX(s, 6, 3) << " " << find1stX(s, 6, 4) << endl;
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 0
> 2 11 7 7 
> 7 4 11 9 2 (n = 5)
> 2 -1
> 1 1 -1
> ```
>
> **Vì sao mảng đã sắp xếp lại có ích.** Tìm kiếm tuyến tính xét từng phần tử một: tới n bước. **Tìm kiếm nhị phân (binary search)** so x với phần tử **ở giữa** và bỏ đi nửa không thể chứa x, nên chỉ cần khoảng $\log_2 n$ bước (khoảng 10 bước cho 1000 phần tử). Để tìm x **đầu tiên**, hãy tiếp tục tìm **về bên trái** sau khi đã khớp: trong `1 3 3 3 5 8`, số 3 đầu tiên ở chỉ số 1.

## 2. Mảng hai chiều và nhiều chiều

### 2.1 Một bảng gồm hàng và cột

**Mảng 2 chiều (2D array)** là một **mảng của các mảng**, dùng cho ma trận, bảng hay lưới (S12):

```cpp
<data type> <array name>[<rows>][<columns>];

int matrix[3][4];    // 3 rows, 4 columns; rows and columns must be constants
```

Khởi tạo nó bằng **ngoặc nhọn lồng nhau**, mỗi cặp ngoặc bên trong là một hàng (S13):

```cpp
int matrix[2][3]={{1, 2, 3}, {4, 5, 6}};
```

```text
           column 0   column 1   column 2
row 0         1          2          3
row 1         4          5          6
```

Truy cập một phần tử bằng **chỉ số hàng, rồi chỉ số cột**, cả hai bắt đầu từ 0 (S14):

```cpp
int val=matrix[1][2];   // 2nd row, 3rd column: 6
```

Duyệt nó bằng **vòng lặp lồng nhau**: vòng ngoài theo hàng, vòng trong theo cột (S15):

```cpp
for (int i=0; i<n; ++i){
    for (int j=0; j<m; ++j){
        cout << matrix[i][j] << " ";
    }
    cout << endl;
}
```

C++ còn cho phép nhiều chiều hơn, ví dụ `int tensor[2][3][4];`, một mảng 2 × 3 × 4 (S16).

> [!question]- Tự kiểm tra
> Với `int t[3][4];`, có bao nhiêu phần tử, và phần tử hợp lệ đầu tiên và cuối cùng là gì?
>
> **Đáp án.** 3 × 4 = 12 phần tử; đầu tiên là `t[0][0]`, cuối cùng là `t[2][3]`.

### 2.2 Các thao tác thường gặp, ưu và nhược điểm

Các thao tác thường gặp trên mảng (S17): **duyệt (traversing)** qua mọi phần tử, **tìm kiếm (searching)** (ví dụ tìm kiếm tuyến tính), **sắp xếp (sorting)** (ví dụ bubble sort) và **cập nhật (updating)** một phần tử.

| Ưu điểm | Nhược điểm |
| --- | --- |
| **truy cập nhanh** tới mọi phần tử bằng chỉ số ("truy cập ngẫu nhiên") | **kích thước cố định** |
| phù hợp với dữ liệu **tĩnh** (biết trước kích thước) | không **đổi kích thước** được như `vector` |

(S18) Tóm lại: mảng 1 chiều lưu một danh sách các phần tử cùng kiểu, mảng 2 chiều lưu một bảng dạng ma trận, và mảng hiệu quả nhưng có kích thước cố định (S19).

### 2.3 Bài tập về mảng 2 chiều (S20)

Với một mảng N × M:

1. in tổng mỗi **hàng**, mỗi **cột**, **đường chéo chính** và **đường chéo phụ**;
2. **xoay** nó 90° theo chiều kim đồng hồ và 90° ngược chiều kim đồng hồ, và in cả hai kết quả;
3. **nhân** nó với một mảng 2 chiều khác và trả về tích.

> [!example]- Bổ sung — Lời giải (hãy tự làm trước!)
> ```cpp
> #include <iostream>
> using namespace std;
>
> const int MAXN = 10;
>
> void print(int m[][MAXN], int rows, int cols) {
>     for (int i = 0; i < rows; ++i) {
>         for (int j = 0; j < cols; ++j) cout << m[i][j] << " ";
>         cout << endl;
>     }
> }
>
> int main() {
>     int a[MAXN][MAXN] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
>     int n = 3, m = 3;
>
>     // sums of each row and each column
>     for (int i = 0; i < n; ++i) {
>         int sum = 0;
>         for (int j = 0; j < m; ++j) sum += a[i][j];
>         cout << "row " << i << ": " << sum << endl;
>     }
>     for (int j = 0; j < m; ++j) {
>         int sum = 0;
>         for (int i = 0; i < n; ++i) sum += a[i][j];
>         cout << "column " << j << ": " << sum << endl;
>     }
>     // diagonal and anti-diagonal (square matrix)
>     int d = 0, ad = 0;
>     for (int i = 0; i < n; ++i) { d += a[i][i]; ad += a[i][n - 1 - i]; }
>     cout << "diagonal: " << d << ", anti-diagonal: " << ad << endl;
>
>     // rotate 90 degrees clockwise: an n x m array becomes m x n
>     int cw[MAXN][MAXN], ccw[MAXN][MAXN];
>     for (int i = 0; i < n; ++i)
>         for (int j = 0; j < m; ++j) {
>             cw[j][n - 1 - i] = a[i][j];
>             ccw[m - 1 - j][i] = a[i][j];
>         }
>     cout << "clockwise:" << endl;         print(cw, m, n);
>     cout << "counter-clockwise:" << endl; print(ccw, m, n);
>
>     // multiply a (n x m) by b (m x p)
>     int b[MAXN][MAXN] = {{1, 0}, {0, 1}, {1, 1}};
>     int p = 2, c[MAXN][MAXN];
>     for (int i = 0; i < n; ++i)
>         for (int j = 0; j < p; ++j) {
>             c[i][j] = 0;
>             for (int k = 0; k < m; ++k) c[i][j] += a[i][k] * b[k][j];
>         }
>     cout << "product:" << endl; print(c, n, p);
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> row 0: 6
> row 1: 15
> row 2: 24
> column 0: 12
> column 1: 15
> column 2: 18
> diagonal: 15, anti-diagonal: 15
> clockwise:
> 7 4 1 
> 8 5 2 
> 9 6 3 
> counter-clockwise:
> 3 6 9 
> 2 5 8 
> 1 4 7 
> product:
> 4 5 
> 10 11 
> 16 17 
> ```
>
> **Các ý cần nhớ.** Đường chéo chính là `a[i][i]`; đường chéo phụ là `a[i][n-1-i]`. Xoay theo chiều kim đồng hồ đưa phần tử `(i, j)` tới `(j, n-1-i)`: hàng đầu tiên thành cột cuối cùng. Phép nhân cần số cột của `a` bằng số hàng của `b`, và `c[i][j]` là tổng theo k của `a[i][k] * b[k][j]` (hàng i của `a` nhân cột j của `b`). Khi mảng 2 chiều là tham số của hàm, phải ghi mọi kích thước trừ kích thước đầu tiên: `int m[][MAXN]`.

## 3. Struct

### 3.1 Vì sao cần struct

Một **cấu trúc (structure)** gom **nhiều kiểu dữ liệu khác nhau dưới một cái tên** (S21). Nó hữu ích để mô hình hóa những thứ ngoài đời thật: một người, một ngôi nhà, một chiếc laptop, một sản phẩm (S21). Nếu chỉ dùng mảng, một kho hàng sẽ cần một mảng riêng cho tên, một mảng khác cho giá và một mảng nữa cho mã vạch (S21). Với cấu trúc, mỗi sản phẩm gom mô tả (một mảng ký tự), giá bán và giá vốn (hai số float) và mã vạch (một int) của nó, và cả kho hàng trở thành **một mảng các sản phẩm** (S22).

### 3.2 Định nghĩa một struct

Cấu trúc thường được định nghĩa **ở phạm vi toàn cục (globally)**, bên ngoài `main`, vì struct giống như một **bản đặc tả của một kiểu dữ liệu mới**, và mọi hàm đều nên dùng được nó (S23). Mỗi thành phần là một **thành viên (member)**, được gọi bằng **tên** chứ không bằng chỉ số; khác với phần tử mảng, các thành viên có thể **khác kiểu nhau** (S24).

```cpp
struct Item {               // struct <Name> {
    int ID;                 //     <type1> member1;
    char sName[50];         //     <type2> member2;
    float price;            //     ...
};                          // };   <- note the semicolon
```

(S25) `ID`, `sName` và `price` là các **tên thành viên**; `Item` là một **kiểu do người dùng định nghĩa** mới.

### 3.3 Biến kiểu struct và các thành viên của nó

Khi kiểu đã có, hãy khai báo các **thể hiện (instance)** của nó, tức các biến (hay "đối tượng"), như bình thường (S26):

```cpp
Item one_item;
```

Truy cập một thành viên bằng **dấu chấm**, toán tử "truy cập thành viên trực tiếp" (S27):

```cpp
one_item.ID         //an int, ID of the item
one_item.sName      //sName of the item
one_item.sName[0]   //1st char of sName
one_item.price      //a float, the price
```

Các thành viên dùng như biến bình thường thuộc kiểu của chúng (S28): `cin >> one_item.price;`, `cout << one_item.sName;`. Một struct có thể được **khởi tạo bằng ngoặc nhọn**, theo thứ tự các thành viên (S29):

```cpp
Item one_item = {17, "Coffee", 5.7};
```

### 3.4 Làm được gì với cả một struct

Rất ít (S30): bạn **không thể** đọc hay ghi cả một struct bằng `cin`/`cout`, và **không thể** dùng phép toán số học với nó. Bạn **có thể** gán một biến struct cho một biến khác: phép gán này **sao chép từng thành viên (member-wise copy)** (S30).

> [!question]- Tự kiểm tra
> Với `Item x, y;`, những lệnh nào được phép? (a) `x = y;` (b) `cin >> x;` (c) `x.price = y.price * 2;` (d) `if (x == y)`
>
> **Đáp án.** (a) được, sao chép từng thành viên; (c) được, nó làm việc trên các thành viên. (b) và (d) không được phép với cả một struct (S30).

### 3.5 Mảng các struct

Một kho hàng gồm 100 món là một **mảng 100 struct** (S31):

```cpp
Item shop[100];
```

Khác với mảng ký tự, một mảng struct (hay mảng `int`, `float`, …) **không cần thêm một chỗ** cho ký tự null kết thúc. Vì vậy bạn phải **theo dõi số món hàng thực sự được lưu** bằng một biến riêng (S32).

Mỗi phần tử được truy cập bằng chỉ số, rồi mỗi thành viên bằng dấu chấm (S33):

```cpp
Item shop[100];
int n; //number of items
cout << "How many items? ";
cin >> n; //number of items

//input N items of the shop
for (int i=0; i<n; ++i) {
   cout << "Item " << i+1 << ": " << endl;
   cout << "ID: ";
   cin >> shop[i].ID;
   cout << "Name: ";
   cin.ignore(1000, '\n');
   cin.get(shop[i].sName, 50, '\n');
   cout << "Price: ";
   cin >> shop[i].price;
}
```

`cin.ignore(1000, '\n')` bỏ đi phần còn lại của dòng trước (ký tự `'\n'` còn sót sau khi nhập ID) trước khi `cin.get` đọc một cái tên có khoảng trắng (Bài 4). (Slide có vài dấu nháy cong; hãy dùng dấu nháy thẳng.)

### 3.6 Truyền struct vào hàm

Chọn truyền tham chiếu hoặc truyền tham trị (S34):

```cpp
void doSth(Item& one_item);         // by reference: efficient, can change the item
void doSth(const Item& one_item);   // by reference, but locked against changes
Item doSth(Item one_item);          // by value: pass a copy, return an item
Item doSthElse(Item shop[], int n); // a whole array of items
```

**Truyền tham chiếu hiệu quả** vì một struct có thể lớn, và sao chép nó tốn thời gian và bộ nhớ. Thêm `const` khi hàm chỉ cần **đọc** món hàng (S34).

### 3.7 Bài tập: hệ thống quản lý cửa hàng (S35)

Xây dựng một chương trình có thể: nhập từng món hàng (mã, tên, giá, số lượng tồn kho), tối đa **1000 món**; **tìm** một món theo mã, theo tên, v.v.; **bán** hàng cho người mua và hiện tổng số tiền phải trả; **nhập thêm** hàng mới; và nhiều chức năng khác.

> [!example]- Bổ sung — Các hàm cốt lõi (hãy tự làm trước!)
> Đoạn sau cho thấy các ý chính: một mảng kèm biến đếm `n`, việc tìm kiếm, và một hàm thay đổi mảng.
>
> ```cpp
> #include <cstring>
> #include <iostream>
> using namespace std;
>
> struct Item {
>     int ID;
>     char sName[50];
>     float price;
>     int stock;
> };
>
> const int MAX_ITEMS = 1000;
>
> int findByID(const Item shop[], int n, int id) {
>     for (int i = 0; i < n; ++i)
>         if (shop[i].ID == id) return i;
>     return -1;
> }
>
> int findByName(const Item shop[], int n, const char name[]) {
>     for (int i = 0; i < n; ++i)
>         if (strcmp(shop[i].sName, name) == 0) return i;
>     return -1;
> }
>
> // Sell quantity units of item id; return the money to pay, or -1 if impossible.
> float sell(Item shop[], int n, int id, int quantity) {
>     int i = findByID(shop, n, id);
>     if (i == -1 || quantity <= 0 || quantity > shop[i].stock) return -1;
>     shop[i].stock -= quantity;            // shop is an array: the change is permanent
>     return quantity * shop[i].price;
> }
>
> int main() {
>     Item shop[MAX_ITEMS];
>     int n = 0;
>     shop[n++] = {17, "Coffee", 5.7f, 10};
>     shop[n++] = {21, "Green Tea", 4.0f, 3};
>
>     cout << findByID(shop, n, 21) << " " << findByName(shop, n, "Coffee") << endl;
>     cout << sell(shop, n, 17, 2) << " " << shop[0].stock << endl;
>     cout << sell(shop, n, 21, 5) << endl;        // not enough stock
>     return 0;
> }
> ```
>
> Kết quả:
>
> ```text
> 1 0
> 11.4 8
> -1
> ```
>
> Tên được so sánh bằng `strcmp`, không phải `==` (Bài 4). `shop[n++] = {…}` lưu món hàng ở vị trí `n`, rồi cộng thêm 1 vào `n`. Bài 7.1 quay lại hệ thống này với tên hàng được cấp phát động.

## Trọng tâm thi

> [!tip] Những gì đề thi giấy dễ hỏi
> - **Chỉ số chạy từ 0 tới size − 1**; `a[size]` là ngoài phạm vi, và C++ không kiểm tra.
> - **Quy tắc khởi tạo**: `{1, 2}` điền 0 cho phần còn lại; `{0}` đặt tất cả bằng 0; `int a[] = {…}` tự đếm kích thước; một mảng cục bộ chưa khởi tạo chứa rác.
> - **Truyền mảng**: không cần `&` thì các phần tử vẫn đổi được; truyền số lượng riêng; dùng `int& n` nếu hàm thay đổi số lượng.
> - **Lần vết vòng lặp lồng nhau trên mảng 2 chiều**: `a[i][j]` là hàng i, cột j; nhớ công thức đường chéo chính (`a[i][i]`), đường chéo phụ (`a[i][n-1-i]`) và phép xoay.
> - **Tìm kiếm tuyến tính và nhị phân**: tìm kiếm nhị phân cần mảng **đã sắp xếp** và mất khoảng $\log_2 n$ bước.
> - **Cú pháp struct**: dấu `;` sau ngoặc đóng; truy cập bằng `.`; khởi tạo theo thứ tự thành viên; với cả một struct chỉ có phép gán dùng được.
> - **Mảng các struct**: `shop[i].price`; giữ một biến đếm riêng.
> - **Truyền struct**: `Item&` (hiệu quả, đổi được), `const Item&` (hiệu quả, chỉ đọc), `Item` (một bản sao).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **"Mảng 5 phần tử có chỉ số từ 1 tới 5."** Chỉ số là 0 tới 4 (S6).
- **"Tham số mảng là một bản sao."** Không: thay đổi bên trong hàm là vĩnh viễn (S8).
- **"Hàm biết kích thước của mảng."** Nó không biết; hãy truyền vào (S8–S9).
- **Mảng và struct**: mảng chứa nhiều giá trị **cùng** kiểu, truy cập bằng **chỉ số**; struct chứa các thành viên **khác** kiểu, truy cập bằng **tên** (S24).
- **"Có thể `cin >>` cả một struct hay so sánh hai struct bằng `==`."** Không được; với cả một struct chỉ có phép gán dùng được (S30).
- **Mảng ký tự cần chỗ cho `'\0'`; mảng struct hay mảng số thì không**, nhưng chúng cần một biến đếm riêng (S32).

## Tóm tắt

| Ý chính | Code | Slide |
| --- | --- | --- |
| Mảng 1 chiều | `int a[5];` liền kề, cùng kiểu, kích thước hằng | S3–S4 |
| Khởi tạo | `{1, 2}` → `1 2 0 0 0`; `{0}`; `int a[] = {…}` | S5 |
| Truy cập | `a[i]`, i từ 0 tới size − 1 | S6 |
| Duyệt | `for (int i = 0; i < size; ++i)` | S7 |
| Truyền vào hàm | `void f(int a[], int n)`; thay đổi là vĩnh viễn | S8–S9 |
| Mảng 2 chiều | `int m[rows][cols];` `m[i][j]`; vòng lặp lồng nhau | S12–S15 |
| Nhiều chiều hơn | `int t[2][3][4];` | S16 |
| Ưu / nhược | truy cập nhanh bằng chỉ số / kích thước cố định | S18 |
| struct | `struct Item { int ID; char sName[50]; float price; };` | S21–S25 |
| Thành viên | `one_item.price`; khởi tạo bằng ngoặc nhọn | S26–S29 |
| Thao tác trên cả struct | chỉ có phép gán (sao chép từng thành viên) | S30 |
| Mảng các struct | `Item shop[100];` + một biến đếm; `shop[i].ID` | S31–S33 |
| Truyền struct | `Item&`, `const Item&`, `Item` | S34 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **array** (mảng) | nhiều giá trị cùng kiểu, nằm cạnh nhau, đánh số từ 0 |
| **element** (phần tử) | một giá trị trong mảng |
| **index** (chỉ số) | số thứ tự vị trí của phần tử, bắt đầu từ 0 |
| **out-of-range access** (truy cập ngoài phạm vi) | dùng một chỉ số nằm ngoài 0 … size − 1 |
| **2D array** (mảng 2 chiều) | mảng của các mảng: một bảng gồm hàng và cột |
| **linear search** (tìm kiếm tuyến tính) | xét từng phần tử một |
| **binary search** (tìm kiếm nhị phân) | chia đôi mảng đã sắp xếp nhiều lần để tìm một giá trị |
| **struct** | kiểu do người dùng định nghĩa, gom các thành viên khác kiểu |
| **member** (thành viên) | một thành phần có tên của struct |
| **instance** (thể hiện) | một biến thuộc kiểu struct |
| **dot operator `.`** (toán tử chấm) | truy cập một thành viên: `item.price` |
| **member-wise copy** (sao chép từng thành viên) | gán struct này cho struct kia sẽ chép mọi thành viên |

## Câu hỏi ôn tập

1. `int a2[5] = {1, 2};` chứa gì? Còn `int a[5];` chưa khởi tạo thì sao?
2. Các chỉ số hợp lệ của `int a[8];` là gì?
3. Vì sao `inputArray(int a[], int& n)` dùng `&` cho `n` mà không dùng cho `a`?
4. Viết vòng lặp in một mảng 2 chiều gồm `n` hàng và `m` cột, mỗi hàng một dòng.
5. Trong `int matrix[2][3] = {{1,2,3},{4,5,6}};`, `matrix[1][2]` là phần tử nào?
6. Nêu hai ưu điểm và hai nhược điểm của mảng.
7. Định nghĩa struct `Student` gồm mã số, tên tối đa 30 ký tự và điểm trung bình. In điểm trung bình của một sinh viên thế nào?
8. Những thao tác nào được phép trên cả một struct?
9. Vì sao một mảng struct cần một biến đếm riêng?
10. `void f(Item x)`, `void f(Item& x)` và `void f(const Item& x)` khác nhau thế nào?

> [!question]- Đáp án ngắn
> 1. `1 2 0 0 0`; rác (S5).
> 2. 0 tới 7 (S6).
> 3. Các phần tử mảng vẫn đổi được thông qua tham số mảng; còn `n` là một `int` bình thường, nên cần `&` để giá trị mới của nó về được tới `main` (S8–S9).
> 4. `for (int i = 0; i < n; ++i) { for (int j = 0; j < m; ++j) cout << a[i][j] << " "; cout << endl; }` (S15).
> 5. 6: hàng 1, cột 2 (S14).
> 6. Truy cập nhanh bằng chỉ số, hợp với dữ liệu tĩnh; kích thước cố định, không đổi kích thước được (S18).
> 7. `struct Student { int ID; char name[31]; float gpa; };` rồi `cout << s.gpa;` (S25, S27).
> 8. Phép gán, sao chép từng thành viên (S30).
> 9. Không có dấu hiệu kết thúc như với chuỗi C, nên chương trình phải nhớ có bao nhiêu phần tử đang được dùng (S32).
> 10. Một bản sao; chính bản gốc, có thể bị đổi; chính bản gốc, chỉ đọc (S34).

## Tài liệu tham khảo

- Slide bài giảng: `Programming: weekly slides 5 (local source)` (*Week 5: Arrays & struct*, slide 1–35), môn Programming & Algorithmic Thinking Nhập môn Khoa học máy tính (tài liệu môn học, không đăng lên trang).
- Đề cương Programming & Algorithmic Thinking: `Programming & Algorithmic Thinking syllabus (local source)`, §5 kế hoạch giảng dạy.
- Stephen Prata, *C++ Primer Plus*: các chương về mảng và cấu trúc.
- Walter Savitch, *Absolute C++*: các chương về mảng và cấu trúc.

Bài trước: [[vi/Library/programming-and-algorithms/functions-and-strings|Bài 4]] · Bài sau: [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Chủ đề 4]] · Môn học: [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking]]
