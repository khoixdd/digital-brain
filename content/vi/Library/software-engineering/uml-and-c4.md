---
title: Bài 7 — UML và mô hình C4
note_id: software-engineering-uml-and-c4
lang: vi
type: article
order: 7
sources:
  - UML and C4 Introduction (local teaching source) (slides 1–52)
reading: J. Rumbaugh, I. Jacobson, G. Booch, The Unified Modeling Language Reference Manual, 2nd ed.; Simon Brown, The C4 model (c4model.com)
created: 2026-12-08
modified: 2026-12-12
content_status: complete
review_status: unreviewed
tags:
  - software-engineering
  - lecture
publish: true
translation_status: current
source_revision: a01e2c995f50
subject: software-engineering
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> - **Nguồn.** Slide bài giảng `UML and C4 Introduction (local teaching source)` (52 slide). **(S33)** nghĩa là "slide 33". Phần use case trùng với [[vi/Library/software-engineering/requirements-engineering|Bài 5]]; bộ slide này thêm phần so sánh include/extend và sơ đồ lớp.
> - **Bài giảng và phần hỗ trợ thêm.** Văn bản thường giải thích những gì slide nói. Các khối **Bổ sung (Supplementary)** thêm ví dụ không có trên slide. **Trọng tâm thi** liệt kê những gì đề thi dễ hỏi.
> - **Trạng thái.** Chủ trang chưa đối chiếu từng dòng với slide.

[[vi/Library/software-engineering/software-architecture|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/verification-and-validation|Bài tiếp]]

## Vì sao bài này quan trọng

Code quá chi tiết để bàn thiết kế với cả nhóm, còn một bản phác "hộp và đường" mơ hồ thì để mỗi người tự đoán một chiếc hộp hay một mũi tên nghĩa là gì. **UML** (Unified Modeling Language, ngôn ngữ mô hình hóa hợp nhất) là một ngôn ngữ hình ảnh chuẩn mà ký hiệu có nghĩa chính xác: **sơ đồ use case** cho thấy hệ thống làm gì cho người dùng, và **sơ đồ lớp** cho thấy hệ thống được tạo từ những gì. **Mô hình C4** bổ sung bốn mức phóng to để giải thích một kiến trúc, từ toàn bộ hệ thống trong môi trường của nó tới tận code. Vẽ và đọc các sơ đồ này (tác nhân, include/extend, lớp, phạm vi truy cập, bội số, aggregation và composition, bốn mức C4) là dạng bài thi quen thuộc.

**Lộ trình.**

1. UML là gì, vì sao mô hình hóa, và các khối xây dựng của UML (§1).
2. Sơ đồ use case (§2).
3. Sơ đồ lớp (§3).
4. Mô hình C4 (§4).

**Trước khi bắt đầu:** [[vi/Library/software-engineering/requirements-engineering|Bài 5]] (tác nhân, use case, kịch bản) và [[vi/Library/software-engineering/software-architecture|Bài 6]] (thành phần và bộ kết nối). Các ý hướng đối tượng cơ bản (lớp, đối tượng, kế thừa) giúp ích cho §3.

## 1. Giới thiệu UML

### 1.1 UML là gì

**UML** là ngôn ngữ mô hình hóa đa dụng để **phân tích, thiết kế và lập tài liệu** cho hệ thống phần mềm (S4). Nó hợp nhất các phương pháp hướng đối tượng của Grady Booch, James Rumbaugh và Ivar Jacobson tại Rational Software (nay thuộc IBM): Booch và Rumbaugh bắt đầu năm 1994, Jacobson tham gia năm 1995, **OMG** (Object Management Group) chấp nhận UML 1.1 làm chuẩn năm **1997**, UML 2.0 là bản sửa đổi lớn năm 2005, và UML 2.5.1 (2017) là phiên bản hiện tại; nó cũng được ban hành thành ISO/IEC 19505 (S4).

Mục tiêu (S5): mở và đa dụng (không độc quyền, cho mọi loại phần mềm); tích hợp thực hành tốt; bao quát đầy đủ các khái niệm cần để mô tả một hệ thống; **độc lập với quy trình**. Quan trọng nhất, **UML là một ngôn ngữ, không phải một quy trình**: nó cho biết cách viết một mô hình ra, không quy định phải làm những bước nào, và dùng được với thác nước, lặp hay agile (S5).

UML được dùng để (S6): **trực quan hóa** (cấu trúc và hành vi thành hình ảnh, một cách hiểu chung), **đặc tả** (yêu cầu và quyết định thiết kế không mơ hồ), **xây dựng** (ánh xạ mô hình sang code và từ code ngược về mô hình) và **lập tài liệu** (yêu cầu, kiến trúc, thiết kế, kiểm thử, phát hành).

### 1.2 Mô hình

Một **mô hình (model)** là một biểu diễn đơn giản hóa của một thứ theo một góc nhìn cụ thể: nó giữ những gì quan trọng với góc nhìn đó và cố ý bỏ qua phần còn lại (S7). Mô hình phần mềm có thể là mô hình quy trình, đối tượng, use case, quan hệ hay lớp, viết bằng văn bản, sơ đồ hay hình ảnh (S7). Mô hình giúp nắm yêu cầu chính xác, nối yêu cầu với thiết kế, ghi lại quyết định thiết kế, tạo sản phẩm tái sử dụng được, tổ chức hệ thống lớn và khám phá các phương án với chi phí thấp (S8).

### 1.3 Mô hình khái niệm và các sơ đồ

Mô hình khái niệm của UML (S9):

- **Khối xây dựng**: **sự vật (thing)** (cấu trúc, hành vi, nhóm, chú thích), **quan hệ** (dependency, association, generalization, realization), **sơ đồ** (lớp, đối tượng, use case, tuần tự, hoạt động, …).
- **Quy tắc** về tên, phạm vi, khả năng truy cập, tính toàn vẹn và thực thi.
- **Cơ chế chung**: đặc tả (phần văn bản đằng sau mỗi ký hiệu), trang trí (chi tiết thêm như phạm vi truy cập), phân chia chung (trừu tượng và thể hiện, giao diện và cài đặt), mở rộng (stereotype, tagged value, ràng buộc).

Các góc nhìn và sơ đồ (S10):

| Lĩnh vực | Góc nhìn | Sơ đồ |
| --- | --- | --- |
| Cấu trúc | góc nhìn tĩnh | sơ đồ lớp |
| | góc nhìn use case | sơ đồ use case |
| | góc nhìn cài đặt | sơ đồ thành phần |
| | góc nhìn triển khai | sơ đồ triển khai |
| Động | góc nhìn máy trạng thái | sơ đồ máy trạng thái |
| | góc nhìn hoạt động | sơ đồ hoạt động |
| | góc nhìn tương tác | sơ đồ tuần tự, sơ đồ giao tiếp |
| Quản lý mô hình | góc nhìn quản lý mô hình | sơ đồ lớp (package, hệ thống con) |

UML 2 chia sơ đồ thành **sơ đồ cấu trúc** (tĩnh: hệ thống được tạo từ gì: lớp, đối tượng, thành phần, triển khai, package, cấu trúc hợp thành, profile) và **sơ đồ hành vi** (động: hệ thống làm gì: use case, hoạt động, máy trạng thái, và các sơ đồ tương tác tuần tự, giao tiếp, thời gian, tổng quan tương tác) (S11). UML 2 đổi tên sơ đồ cộng tác thành **sơ đồ giao tiếp (communication diagram)** và statechart thành **sơ đồ máy trạng thái (state machine diagram)** (S11).

> [!question]- Tự kiểm tra — cơ bản về UML
> - UML có phải một quy trình phát triển không? *Không: nó là ngôn ngữ để viết mô hình; dùng được với mọi quy trình (S5).*
> - Nêu bốn mục đích của UML. *Trực quan hóa, đặc tả, xây dựng, lập tài liệu (S6).*
> - Sơ đồ use case là sơ đồ cấu trúc hay hành vi? Sơ đồ lớp? *Hành vi; cấu trúc (S11).*

## 2. Sơ đồ use case

Sơ đồ use case mô hình hóa **góc nhìn use case** dưới mắt người dùng cuối, người phân tích và kiểm thử viên; nó thường là một phần của đặc tả yêu cầu, kèm đặc tả văn bản cho mỗi use case; các phần tử là **tác nhân**, **use case**, **quan hệ** và **ranh giới hệ thống** (S13). Lợi ích (S14): nắm và trực quan hóa yêu cầu chức năng, nối yêu cầu với thiết kế, cài đặt và kiểm thử, giúp người dùng trao đổi với nhóm, làm chức năng dễ nhận ra, và hỗ trợ thẩm định và kiểm thử. Đây là sơ đồ UML **được dùng nhiều thứ hai**, sau sơ đồ lớp (S14).

Một **tác nhân (actor)** là bất cứ thứ gì bên ngoài tương tác với hệ thống (người, hệ thống khác, thiết bị, tiến trình); nó là một **vai trò**, không phải một cá nhân; một người có thể đóng nhiều vai; nhiều người cùng vai là một tác nhân; tác nhân có thể được tổng quát hóa: Doctor là một Employee và thừa hưởng mọi liên kết của Employee (S15).

Một **use case** mô tả một tập chuỗi hành động tác nhân thực hiện với hệ thống để nhận một **kết quả quan sát được, có giá trị**; đặt tên bằng **cụm động từ** từ góc nhìn tác nhân ("Checkout order") (S16). Use case mô tả **cái gì** nhìn thấy từ bên ngoài, không mô tả **thế nào** (cấu trúc bên trong, thuật toán, lưu trữ, quyết định thiết kế) (S17).

Luồng sự kiện (S18): một **luồng chính (cơ bản)**, đường đi thành công bình thường, và các **luồng thay thế**: biến thể thường gặp (thêm sản phẩm), trường hợp lạ (hết hàng), ngoại lệ (thanh toán thất bại). Một **kịch bản (scenario)** là một chuỗi cụ thể, một thể hiện của use case; **use case : kịch bản giống như lớp : đối tượng** (S19). Ví dụ (S19): Lan mua hai cuốn sách và trả bằng thẻ, đơn được xác nhận; Minh thêm món thứ ba và trả tiền mặt khi nhận hàng; An trả bằng thẻ, ngân hàng từ chối, không có đơn nào được tạo.

Các quan hệ (S20): **association** (tác nhân–use case), **generalization** (use case chung và cụ thể: Payment ← Pay by card, Pay by cash), **include** (use case gốc luôn dùng một use case khác), **extend** (hành vi tùy chọn thêm vào use case gốc).

**Include và extend** (S21):

| | «include» | «extend» |
| --- | --- | --- |
| Mũi tên | gốc - - -> use case được bao hàm | use case mở rộng - - -> gốc |
| Cách thêm hành vi | gốc **tường minh** gộp hành vi được bao hàm | gốc **ngầm** gộp phần mở rộng, tại một điểm mở rộng (extension point) do phần mở rộng chỉ ra |
| Tự đứng một mình? | use case được bao hàm không hoàn chỉnh khi đứng riêng | use case mở rộng có thể đứng riêng |
| Gốc có biết không? | có | không |
| Dùng điển hình | tách hành vi dùng chung bởi nhiều use case | thêm hành vi tùy chọn, có điều kiện hay ngoại lệ |

Hai ví dụ (S22): mua sắm trực tuyến: Checkout order «include» Payment; Verify shipping address «extend» Checkout order. Trình duyệt web: Load and display web page «include» Show images; Read web page aloud «extend» Load and display web page.

> [!note] Bổ sung — đọc dòng "tự đứng một mình"
> Dòng này trên S21 đối chiếu hai quan hệ; nó không có nghĩa là mọi use case mở rộng đều tự chạy được trong hệ thống thật. Cách đọc an toàn: một phần được bao hàm tồn tại để làm một phần của các use case gốc, còn một phần mở rộng mô tả hành vi có nghĩa riêng và chỉ được chèn vào use case gốc khi điều kiện của nó thỏa.

Thực hành tốt (S23): mỗi use case là một hành vi nhận diện được, khá nguyên tử; hành vi chung đưa vào use case được bao hàm, biến thể đưa vào use case mở rộng; một sơ đồ dễ đọc chỉ hiện các tác nhân và use case cần thiết cho một khía cạnh, giảm thiểu đường cắt nhau và nhóm các phần tử liên quan.

> [!question]- Tự kiểm tra — sơ đồ use case
> - "Read web page aloud" chỉ được thêm vào "Load and display web page" khi người dùng bật lên. Quan hệ nào, mũi tên chỉ hướng nào? *«extend», từ "Read web page aloud" tới "Load and display web page" (S21–S22).*
> - Use case gốc có biết về phần mở rộng không? Về use case được bao hàm? *Không; có (S21).*
> - Điền vào: use case : kịch bản = lớp : ___. *Đối tượng (S19).*

## 3. Sơ đồ lớp

**Sơ đồ lớp (class diagram)** là sơ đồ UML được dùng nhiều nhất; nó thể hiện lớp, giao diện, quan hệ và các cơ chế chung (S25).

### 3.1 Lớp, thuộc tính, thao tác, phạm vi truy cập

Một **lớp (class)** mô tả một tập đối tượng có chung thuộc tính, thao tác, quan hệ và ngữ nghĩa; nó đại diện cho một thứ trong miền bài toán hay miền lời giải; được vẽ bằng hình chữ nhật ba ngăn: **tên**, **thuộc tính**, **thao tác** (S26). Lớp và thao tác trừu tượng được viết nghiêng hoặc đánh dấu «abstract» (S26).

Cú pháp (S27):

- thuộc tính: `visibility name : Type [= default]`, ví dụ `-baseSalary : float`;
- thao tác: `visibility name(param : Type) : ReturnType`, ví dụ `+calcSalary(year : int) : float`.

| Ký hiệu | Phạm vi | Truy cập được từ |
| --- | --- | --- |
| `+` | public | mọi lớp |
| `-` | private | chỉ chính lớp đó |
| `#` | protected | lớp đó và các lớp con |
| `~` | package | các lớp cùng package |

Một **giao diện (interface)** là một tập thao tác có tên, không có cài đặt; lớp cài đặt nó thì **hiện thực hóa (realize)** nó (S28). Ký hiệu: dạng **kẹo mút (lollipop)** (một vòng tròn nhỏ kèm tên) hoặc một hộp lớp đánh dấu «interface» với mũi tên hiện thực hóa (nét đứt, tam giác rỗng) (S28). Ví dụ: Doctor hiện thực hóa Diagnosis (`+basicExamine()`, `+takeXray()`, `+takeMRI()`).

### 3.2 Quan hệ

Ba loại chính (S29):

| Quan hệ | Ký hiệu | Ý nghĩa | Ví dụ |
| --- | --- | --- | --- |
| **Phụ thuộc (dependency)** | nét đứt, mũi tên mở | một lớp **dùng** lớp khác; thay đổi ở lớp được dùng có thể ảnh hưởng lớp dùng nó | Patient dùng Prescription |
| **Tổng quát hóa (generalization)** | nét liền, tam giác rỗng | một lớp cụ thể **là một loại** của lớp chung | Doctor là một loại Employee |
| **Liên kết (association)** | nét liền (thường, aggregation, composition) | đối tượng của lớp này **nối** với đối tượng của lớp kia | Hospital có các Employee |

- **Phụ thuộc** (S30): nguyên nhân điển hình là một thao tác gọi thao tác của lớp khác, hoặc một lớp xuất hiện làm kiểu tham số (`+fill(p: Prescription)`); đây là quan hệ **yếu nhất**.
- **Tổng quát hóa** (S31): lớp con thừa hưởng thuộc tính, thao tác và quan hệ của lớp cha; đọc là "là một loại". Person → Employee, Patient; Employee → Doctor, Nurse, Clerk, mỗi lớp ghi đè `calcSalary`.
- **Liên kết** (S32): thường một đối tượng giữ tham chiếu tới đối tượng kia; nó có thể có **tên** ("works for ▸") và một **vai trò** ở mỗi đầu (employee, employer).

**Bội số (multiplicity)** cho biết bao nhiêu đối tượng có thể được nối ở mỗi đầu (S33):

| Ký hiệu | Ý nghĩa |
| --- | --- |
| `1` | đúng một |
| `0..1` | không hoặc một |
| `*` hoặc `0..*` | không hoặc nhiều |
| `1..*` | một hoặc nhiều |
| `m..n` | từ m tới n |

Ví dụ đọc (S33): Person (`1..*`) works for Company (`0..*`): một công ty thuê **một hoặc nhiều** người (`1..*` nằm ở đầu Person) và một người làm cho **không hoặc nhiều** công ty.

**Aggregation và composition** là các liên kết toàn thể–bộ phận; **hình thoi nằm ở phía toàn thể** (S34):

| | Composition (hình thoi đặc) | Aggregation (hình thoi rỗng) |
| --- | --- | --- |
| Sở hữu | một bộ phận thuộc đúng một toàn thể | yếu hơn; bộ phận có thể dùng chung |
| Vòng đời | vòng đời bộ phận gắn với toàn thể | bộ phận có thể sống lâu hơn toàn thể |
| Ví dụ | University ◆— Faculty: khoa không tồn tại nếu không có trường | Faculty ◇— Lecturer: giảng viên tồn tại độc lập và có thể thuộc nhiều khoa |

```mermaid
classDiagram
  class Person {
    +name: String
    +age: int
  }
  class Employee {
    -title: String
    -baseSalary: float
    +calcSalary(year: int) float
  }
  class Patient {
    +healthPrecondition: String
  }
  class Doctor {
    #specialty: String
  }
  Person <|-- Employee
  Person <|-- Patient
  Employee <|-- Doctor
  Hospital "1" -- "1..*" Employee : employs
  University "1" *-- "1..*" Faculty
  Faculty "1..*" o-- "*" Lecturer
  Patient ..> Prescription : use
```

### 3.3 Cơ chế chung và cơ chế mở rộng

Các cơ chế chung áp dụng cho mọi sơ đồ (S35): đặc tả, trang trí, phân chia chung và cơ chế mở rộng. Ba **cơ chế mở rộng** (S36):

| Cơ chế | Ký hiệu | Mục đích | Ví dụ |
| --- | --- | --- | --- |
| **Stereotype** | «name» | cho một phần tử sẵn có ý nghĩa cụ thể hơn | «interface» Diagnosis |
| **Tagged value** | {tag = value} | thêm thuộc tính, ví dụ giá trị mặc định hay miền giá trị | `-title: String {default = "Staff"}` |
| **Ràng buộc (constraint)** | {rule} | thêm hoặc sửa quy tắc | BankAccount {secure}; `+age: int {age > 20}` |

Mô hình bệnh viện ghép tất cả lại (S37): Person {age > 0} là lớp cha của Patient và Employee; Employee là lớp trừu tượng (`«abstract» +calcSalary`) với các lớp con Doctor, Nurse, Clerk; một Hospital thuê `1..*` nhân viên; một Doctor viết các Prescription; một Patient có các Visit và dùng các Prescription.

**Mẹo** (S38–S39): tìm các khái niệm trừu tượng mà người dùng và lập trình viên hay nói tới; giao cho mỗi khái niệm trách nhiệm (nó biết gì và làm gì); rút ra **thuộc tính** từ những gì nó biết và **thao tác** từ những gì nó làm (một Doctor có chức danh, lương và thưởng; chẩn đoán, khám, kê đơn, nhận lương). Gom lớp vào package; chỉ hiện các lớp liên quan và các chi tiết quan trọng; đừng cố tìm hết mọi lớp một lúc, hãy tinh chỉnh dần.

> [!question]- Tự kiểm tra — sơ đồ lớp
> - Viết `calcSalary` là thao tác public nhận năm kiểu `int` và trả về `float`. *`+calcSalary(year: int): float` (S27).*
> - `#specialty` nghĩa là gì? *Một thuộc tính protected, nhìn thấy được từ lớp đó và các lớp con (S27).*
> - Một Car có Engine bị bỏ cùng với xe; một Team có Player có thể chuyển sang đội khác. Đâu là composition, đâu là aggregation? *Car–Engine: composition; Team–Player: aggregation (S34).*
> - Một Library có nhiều Book; mỗi Book thuộc đúng một Library. Viết bội số. *Library `1` — Book `0..*` (hoặc `1..*` nếu thư viện phải có ít nhất một cuốn) (S33).*

## 4. Mô hình C4

### 4.1 Vì sao cần thêm một mô hình

Nhiều sơ đồ kiến trúc chỉ là "hộp và đường" mà mỗi người đọc hiểu một kiểu; UML đầy đủ có thể nặng nề khi giải thích cả một hệ thống; và mỗi người đọc cần một mức chi tiết khác nhau (S41). Ý tưởng của **C4** là **phóng to như bản đồ trực tuyến**: ngữ cảnh → container → thành phần → code, mỗi mức phóng vào một phần tử của mức trên (S41).

C4, do **Simon Brown** tạo ra, là cách vẽ kiến trúc phần mềm gọn nhẹ, phân cấp (S42). Nó **phân cấp** (một số ít sơ đồ), **trừu tượng trước** (thống nhất thế nào là người, hệ thống, container và thành phần) và **độc lập ký pháp** (không bắt buộc hình dạng hay màu sắc; mọi ký pháp rõ ràng, có nhãn và có chú giải đều được) (S42).

### 4.2 Các khái niệm trừu tượng cốt lõi

| Khái niệm | Ý nghĩa (S43) |
| --- | --- |
| **Người (person)** | một người dùng trong một vai trò (giống tác nhân UML) |
| **Hệ thống phần mềm (software system)** | mức cao nhất: thứ mang lại giá trị; của bạn, hoặc một hệ thống bên ngoài bạn phụ thuộc |
| **Container** | thứ phải đang chạy, hoặc một kho dữ liệu, để hệ thống hoạt động: ứng dụng web, ứng dụng di động, API, cơ sở dữ liệu, kho tệp |
| **Thành phần (component)** | một nhóm chức năng liên quan đằng sau một giao diện rõ ràng, bên trong một container |
| **Code** | các lớp, giao diện và hàm cài đặt một thành phần |

Một **container C4 không phải là container Docker**: nó là bất kỳ ứng dụng hay kho dữ liệu nào chạy riêng (S43).

### 4.3 Bốn mức, bốn đối tượng

| Mức | Thể hiện | Đối tượng | Cần không? (S44) |
| --- | --- | --- | --- |
| 1. **Ngữ cảnh hệ thống (system context)** | hệ thống, người dùng và các hệ thống bên ngoài nó phụ thuộc | mọi người, kỹ thuật và không kỹ thuật | có, cho mọi hệ thống |
| 2. **Container** | các ứng dụng và kho dữ liệu, công nghệ, cách chúng giao tiếp | người làm kỹ thuật trong và ngoài nhóm | có, cho mọi hệ thống |
| 3. **Thành phần (component)** | các thành phần trong một container và trách nhiệm của chúng | kiến trúc sư và lập trình viên | có, cho hầu hết hệ thống |
| 4. **Code** | cách một thành phần được cài đặt (ví dụ một sơ đồ lớp UML) | lập trình viên | hiếm khi; sinh bằng công cụ |

Hầu hết các nhóm thấy mức 1–3 là đủ (S44). Ví dụ bệnh viện:

- **Mức 1** (S45): Patient, Doctor và Clerk dùng Hospital Management System (đặt lịch, hồ sơ và đơn thuốc, viện phí), hệ thống này giao tiếp với Insurance System (yêu cầu bồi thường), Pharmacy System (đơn thuốc) và Email Service (nhắc lịch) bên ngoài.
- **Mức 2** (S46): bên trong, một Mobile App (Flutter) cho bệnh nhân và một Web App (React) cho nhân viên gọi API Application (Java, Spring Boot) qua JSON/HTTPS, API dùng cơ sở dữ liệu PostgreSQL (SQL) và các hệ thống bên ngoài.
- **Mức 3** (S47): bên trong API Application có các thành phần Appointments, Billing, Prescriptions và Notifications, đọc và ghi cơ sở dữ liệu.
- **Mức 4** (S48): bên trong thành phần Prescriptions, một sơ đồ lớp UML (PrescriptionService tạo Prescription, do một Doctor viết cho một Patient); tùy chọn, tốt nhất là sinh từ code. "C4 cho bức tranh tổng thể; UML cho chi tiết."

```mermaid
flowchart TB
  P[Patient<br/>Person] -->|Books visits| H[Hospital Management System<br/>Software system]
  D[Doctor<br/>Person] -->|Records visits, writes prescriptions| H
  C[Clerk<br/>Person] -->|Manages billing| H
  H -->|Submits claims| I[Insurance System<br/>External]
  H -->|Sends prescriptions| R[Pharmacy System<br/>External]
  H -->|Sends reminders| E[Email Service<br/>External]
```

### 4.4 Ký pháp và các sơ đồ bổ sung

Ký pháp tốt (S49): mỗi sơ đồ có tiêu đề nói rõ loại và phạm vi; mỗi phần tử ghi **tên, loại, công nghệ và mô tả ngắn**; mỗi mũi tên **một chiều và có nhãn** nói nó làm gì; ghi công nghệ hay giao thức trên mũi tên giữa các container; có **chú giải**; viết rõ các từ viết tắt.

Các sơ đồ bổ sung (S50): **toàn cảnh hệ thống (system landscape)** (mọi hệ thống và người trong một tổ chức; không có tương đương UML), **động (dynamic)** (các tương tác khi chạy được đánh số cho một chức năng; gần nhất trong UML: sơ đồ tuần tự hay giao tiếp), **triển khai (deployment)** (container ánh xạ lên hạ tầng và môi trường; gần nhất trong UML: sơ đồ triển khai).

**C4 và UML bổ sung cho nhau** (S51):

| | C4 | UML |
| --- | --- | --- |
| Mục đích chính | truyền đạt kiến trúc: bức tranh tổng thể | đặc tả phân tích và thiết kế chi tiết |
| Ký pháp | tự do, miễn có nhãn và chú giải | chuẩn hóa bởi OMG, nghĩa chính xác |
| Khái niệm | người, hệ thống phần mềm, container, thành phần, code | lớp, use case, thành phần, nút, trạng thái, … |
| Hành vi | hạn chế (sơ đồ động) | phong phú (tuần tự, hoạt động, máy trạng thái, use case) |
| Độ khó học | thấp | cao hơn |

Hãy dùng cùng nhau: C4 cho mức 1–3, sơ đồ lớp UML ở mức 4 và sơ đồ hành vi UML ở những chỗ cần chi tiết (S51).

> [!question]- Tự kiểm tra — C4
> - Bạn sẽ cho giám đốc bệnh viện xem mức C4 nào, vì sao? *Mức 1, ngữ cảnh hệ thống: nó dành cho mọi người, kể cả người không làm kỹ thuật (S44).*
> - Trong C4, một cơ sở dữ liệu PostgreSQL là container hay thành phần? *Container: nó là một kho dữ liệu chạy riêng (S43, S46).*
> - Mức nào thường bị bỏ qua, và khi cần thì tạo thế nào? *Mức 4, code; sinh từ code bằng công cụ (S44, S48).*

## Trọng tâm thi

> [!tip] Những gì đề thi dễ hỏi
> - **UML là gì** (và không phải là: một quy trình), lịch sử và bốn mục đích (S4–S6).
> - **Mô hình**: định nghĩa và lợi ích (S7–S8).
> - **Khối xây dựng, góc nhìn và các loại sơ đồ**; sơ đồ cấu trúc và hành vi (S9–S11).
> - **Sơ đồ use case**: tác nhân là vai trò, use case là cụm động từ, cái gì chứ không phải thế nào, luồng và kịch bản; **include và extend** (mũi tên, nhận biết, cách dùng); vẽ sơ đồ cho một hệ thống được mô tả (S13–S23).
> - **Sơ đồ lớp**: hộp lớp, cú pháp thuộc tính và thao tác, **ký hiệu phạm vi truy cập**, giao diện và hiện thực hóa (S25–S28).
> - **Quan hệ**: phụ thuộc, tổng quát hóa, liên kết; đọc **bội số**; **aggregation và composition** (S29–S34).
> - **Mở rộng**: stereotype, tagged value, ràng buộc (S36).
> - **C4**: vì sao, các khái niệm (container ≠ Docker), **bốn mức và đối tượng**, quy tắc ký pháp, C4 và UML (S41–S51).

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **UML là ngôn ngữ, không phải phương pháp hay quy trình** (S5).
- **Tác nhân là một vai trò, không phải một người** (S15).
- **Mũi tên include đi ra từ use case gốc; mũi tên extend đi vào use case gốc** (S21).
- **Aggregation ≠ composition**: bộ phận dùng chung sống lâu hơn toàn thể và bộ phận sở hữu chết cùng toàn thể; hình thoi nằm ở phía toàn thể (S34).
- **Phụ thuộc yếu hơn liên kết**: dùng tạm thời (ví dụ làm tham số) và kết nối lâu dài (S30, S32).
- **Bội số được ghi ở đầu bên kia**: `1..*` ở đầu Person nghĩa là mỗi công ty có một hoặc nhiều người (S33).
- **Container C4 không phải container Docker** (S43).
- **C4 và UML không cạnh tranh nhau**: bức tranh tổng thể và chi tiết (S51).

## Tóm tắt

| Chủ đề | Ý chính | Slide |
| --- | --- | --- |
| UML | ngôn ngữ mô hình hóa chuẩn (OMG 1997, hiện là 2.5.1); không phải quy trình | S4–S5 |
| Mục đích | trực quan hóa, đặc tả, xây dựng, lập tài liệu | S6 |
| Sơ đồ | cấu trúc (lớp, thành phần, triển khai…) và hành vi (use case, hoạt động, tuần tự…) | S10–S11 |
| Use case | tác nhân (vai trò), use case là cụm động từ, luồng, kịch bản | S13–S19 |
| Include / extend | phần dùng chung luôn được dùng / phần thêm tùy chọn; mũi tên ngược chiều | S20–S22 |
| Lớp | tên, thuộc tính, thao tác; phạm vi + - # ~ | S26–S27 |
| Quan hệ | phụ thuộc, tổng quát hóa, liên kết; bội số; aggregation, composition | S29–S34 |
| Mở rộng | stereotype, tagged value, ràng buộc | S36 |
| C4 | ngữ cảnh, container, thành phần, code; đối tượng | S41–S48 |
| C4 + UML | bức tranh tổng thể + chi tiết | S51 |

## Thuật ngữ chính

| Thuật ngữ | Nghĩa bằng lời thường |
| --- | --- |
| **UML** | Unified Modeling Language: ngôn ngữ hình ảnh chuẩn cho mô hình phần mềm |
| **model** (mô hình) | biểu diễn đơn giản hóa theo một góc nhìn |
| **use case diagram** (sơ đồ use case) | tác nhân, use case và quan hệ giữa chúng trong ranh giới hệ thống |
| **include / extend** | hành vi dùng chung luôn được dùng / hành vi thêm vào tùy chọn |
| **class** (lớp) | mô tả các đối tượng có cùng thuộc tính và thao tác |
| **visibility** (phạm vi truy cập) | ai truy cập được một thành viên: public +, private -, protected #, package ~ |
| **interface / realization** (giao diện / hiện thực hóa) | một tập thao tác có tên / một lớp cài đặt nó |
| **dependency** (phụ thuộc) | một lớp tạm thời dùng lớp khác |
| **generalization** (tổng quát hóa) | "là một loại" (kế thừa) |
| **association / multiplicity** (liên kết / bội số) | mối nối lâu dài giữa các đối tượng / bao nhiêu đối tượng có thể được nối |
| **aggregation / composition** | toàn thể–bộ phận dùng chung / toàn thể–bộ phận sở hữu, chung vòng đời |
| **stereotype, tagged value, constraint** | các mở rộng UML: «name», {tag = value}, {rule} |
| **C4 model** (mô hình C4) | bốn mức phóng to cho kiến trúc: ngữ cảnh, container, thành phần, code |
| **container (C4)** | một ứng dụng hay kho dữ liệu chạy riêng |

## Câu hỏi ôn tập

1. UML là gì? Vì sao nói nó độc lập với quy trình?
2. Liệt kê bốn mục đích sử dụng UML.
3. Nêu bốn sơ đồ cấu trúc và bốn sơ đồ hành vi.
4. Định nghĩa tác nhân và use case. Vì sao tác nhân là một vai trò?
5. So sánh include và extend theo bốn tiêu chí, mỗi loại một ví dụ.
6. Viết cú pháp UML cho thuộc tính private `balance` kiểu `float` và thao tác public `deposit` nhận `amount` kiểu `float`, không trả về gì.
7. Giải thích ba quan hệ chính giữa các lớp và ký hiệu của chúng.
8. Đọc: Student `1..*` — `0..*` Course, với "enrolls in". Mỗi bội số nói gì?
9. Giải thích khác biệt giữa aggregation và composition, dùng ví dụ của slide.
10. Mô tả bốn mức C4 và đối tượng của chúng. Vì sao container C4 không phải container Docker?

> [!question]- Đáp án ngắn
> 1. Một ngôn ngữ đa dụng để phân tích, thiết kế và lập tài liệu phần mềm; nó không quy định bước nào và dùng được với mọi quy trình (S4–S5).
> 2. Trực quan hóa, đặc tả, xây dựng, lập tài liệu (S6).
> 3. Cấu trúc: lớp, đối tượng, thành phần, triển khai (cũng như package, cấu trúc hợp thành, profile). Hành vi: use case, hoạt động, máy trạng thái, tuần tự (cũng như giao tiếp, thời gian, tổng quan tương tác) (S11).
> 4. Tác nhân: bất cứ thứ gì bên ngoài tương tác với hệ thống; use case: các chuỗi hành động đem lại cho tác nhân một kết quả quan sát được, có giá trị. Một người có thể đóng nhiều vai và nhiều người chung một vai (S15–S16).
> 5. Chiều mũi tên, cách thêm hành vi (tường minh và ngầm tại điểm mở rộng), gốc có biết không (có và không), cách dùng (hành vi chung và hành vi tùy chọn). Checkout order «include» Payment; Verify shipping address «extend» Checkout order (S21–S22).
> 6. `-balance: float` và `+deposit(amount: float)` (S27).
> 7. Phụ thuộc (nét đứt, mũi tên mở; dùng), tổng quát hóa (nét liền, tam giác rỗng; là một loại), liên kết (nét liền; được nối, với aggregation và composition là dạng toàn thể–bộ phận) (S29).
> 8. Mỗi khóa học có một hoặc nhiều sinh viên (`1..*` ở đầu Student); mỗi sinh viên đăng ký không hoặc nhiều khóa học (`0..*` ở đầu Course) (S33).
> 9. Composition: bộ phận thuộc một toàn thể và mất đi cùng nó (University–Faculty); aggregation: bộ phận có thể dùng chung và sống lâu hơn toàn thể (Faculty–Lecturer) (S34).
> 10. Ngữ cảnh (mọi người), container (người làm kỹ thuật), thành phần (kiến trúc sư và lập trình viên), code (lập trình viên; hiếm khi vẽ). Container C4 là bất kỳ ứng dụng hay kho dữ liệu nào chạy riêng (S43–S44).

## Tài liệu tham khảo

- Slide bài giảng: `UML and C4 Introduction (local teaching source)`, môn Software Engineering Foundations Elements of Software Engineering (tài liệu môn học, không đăng lên trang).
- J. Rumbaugh, I. Jacobson, G. Booch, *The Unified Modeling Language Reference Manual*, 2nd ed., Addison-Wesley, 2004 (được dẫn trên S10).
- Simon Brown, *The C4 model for visualising software architecture*, c4model.com.
- OMG, *Unified Modeling Language*, version 2.5.1, 2017.

[[vi/Library/software-engineering/software-architecture|Bài trước]] · [[vi/Library/software-engineering/index|Software Engineering Foundations]] · [[vi/Library/software-engineering/verification-and-validation|Bài tiếp]]
