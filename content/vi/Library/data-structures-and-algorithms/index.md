---
title: "Data Structures & Algorithms — Cấu trúc dữ liệu & Giải thuật"
note_id: subject-data-structures-and-algorithms
lang: vi
type: subject
subject: data-structures-and-algorithms
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
publish: true
source_type: lecture-derived
copyright_review: pending
visibility: default
tags: [data-structures, algorithms, trees, graphs, hashing, sorting]
sources:
  - "dbtien — Data Structures: Introduction (local lecture, slides 1–7)"
  - "Robert L. Kruse & Alexander J. Ryba, Data Structures and Program Design in C++, Prentice Hall (course textbook reference)"
  - "Mark Allen Weiss, Data Structures and Algorithm Analysis in C++ (course reference)"
  - "Nell Dale, C++ Plus Data Structures, 3rd ed. (course reference)"
translation_status: current
source_revision: "cfbd389933f9"
---

**Cấu trúc dữ liệu & Giải thuật (Data Structures & Algorithms)** mở rộng tư duy từ cú pháp C++ và mảng hoặc danh sách liên kết tuyến tính sang tổ chức dữ liệu phi tuyến, bất biến cấu trúc, phân rã đệ quy, giải thuật đồ thị và đánh giá độ phức tạp tiệm cận. Mỗi bài học đều xây dựng cài đặt C++17 hoàn chỉnh, mô phỏng từng bước trên ví dụ nhỏ và so sánh đánh đổi giữa tốc độ tra cứu, tính cân bằng cấu trúc và cách bố trí bộ nhớ.

> [!info] Kiến thức nền và quy ước
> Trước khi bắt đầu, hãy đảm bảo bạn đã nắm vững [[vi/Library/programming-and-algorithms/index|Programming & Algorithmic Thinking — Lập trình và tư duy thuật toán]]—đặc biệt là [[vi/Library/programming-and-algorithms/arrays-and-indexed-data|Mảng và dữ liệu đánh chỉ số]], [[vi/Library/programming-and-algorithms/linked-lists-and-invariants|Danh sách liên kết và bất biến]], [[vi/Library/programming-and-algorithms/pointers-dynamic-arrays-and-ownership|Con trỏ, mảng động và quyền sở hữu]] và [[vi/Library/programming-and-algorithms/stacks-and-queues|Ngăn xếp và hàng đợi]]. Trừ khi có ghi chú riêng, chiều cao cây trong bộ bài giảng này dùng **quy ước đếm số nút (bắt đầu từ 1)** (cây rỗng = `0`, nút gốc đơn lẻ = `1`); quy ước đếm cạnh (`-1` / `0`) sẽ được đối chiếu ở những thuật toán cây cân bằng cần thiết.

## Thứ tự đọc đề xuất

1. **[[vi/Library/data-structures-and-algorithms/table-adt-and-hashing|1. Table ADT và bảng băm (Hashing)]]** — Kiểu dữ liệu trừu tượng và cấu trúc cài đặt, đánh đổi của Table ADT tuyến tính, thiết kế hàm băm, kích thước bảng là số nguyên tố, nối kết riêng (chaining) và đánh địa chỉ mở (linear, quadratic, double hashing).
2. **[[vi/Library/data-structures-and-algorithms/recursion-and-recursive-lists|2. Đệ quy và danh sách liên kết đệ quy]]** — Khung ngăn xếp lời gọi (stack frames), bài toán Tháp Hà Nội, tìm kiếm nhị phân đệ quy, cùng các thao tác thêm, duyệt và xóa đệ quy trên danh sách liên kết đơn.
3. **[[vi/Library/data-structures-and-algorithms/trees-and-binary-search-trees|3. Cây và Cây tìm kiếm nhị phân (BST)]]** — Thuật ngữ cây, biểu diễn con trỏ so với mảng, duyệt preorder/inorder/postorder, bất biến BST, tìm kiếm, chèn và hiện tượng suy biến cây.
4. **[[vi/Library/data-structures-and-algorithms/bst-operations-and-2-3-trees|4. Thao tác BST và Cây 2-3]]** — Xóa nút 0/1/2 con trong BST (tìm phần tử kế nhiệm inorder), cận hiệu năng theo chiều cao, hệ số cân bằng và cơ chế tách nút từ dưới lên của cây 2-3.
5. **[[vi/Library/data-structures-and-algorithms/balanced-search-trees|5. Cây tìm kiếm cân bằng]]** — B-Tree bậc $m$, các phép xoay đơn/kép của cây AVL, tách nút từ trên xuống của cây 2-3-4 và biểu diễn tô màu cây Đỏ-Đen.
6. **[[vi/Library/data-structures-and-algorithms/heaps-and-graph-traversal|6. Heap, Hàng đợi ưu tiên và Duyệt đồ thị]]** — Heap nhị phân trên mảng, Priority Queue ADT, Heapsort tại chỗ, biểu diễn đồ thị, DFS và BFS.
7. **[[vi/Library/data-structures-and-algorithms/spanning-trees-euler-and-hamilton|7. Cây khung nhỏ nhất, Đồ thị Euler và Hamilton]]** — Tính chất cây khung, thuật toán Prim và Kruskal tìm MST, đường đi/chu trình Euler qua bậc đỉnh và chu trình Hamilton cùng định lý Ore.
8. **[[vi/Library/data-structures-and-algorithms/shortest-paths-planarity-and-matching|8. Đường đi ngắn nhất, Đồ thị phẳng và Ghép cặp hai phía]]** — Thuật toán Dijkstra nới lỏng cạnh, công thức Euler cho đồ thị phẳng & định lý Kuratowski, tô màu đồ thị và đường tăng luồng ghép cặp hai phía.
9. **[[vi/Library/data-structures-and-algorithms/iterative-and-radix-sorting|9. Sắp xếp lặp và Radix Sort]]** — Chi phí so sánh và dịch chuyển trong Insertion, Selection, Bubble Sort, bước nhảy giảm dần trong Shell Sort và sắp xếp không so sánh LSD Radix Sort.
10. **[[vi/Library/data-structures-and-algorithms/mergesort-and-quicksort|10. Mergesort và Quicksort]]** — Phân tích số phép toán chia để trị, Mergesort mảng so với danh sách liên kết, phân hoạch Quicksort và trường hợp xấu nhất $O(N^2)$, cùng tiêu chí chọn giải thuật sắp xếp.
11. **[[vi/Library/data-structures-and-algorithms/study-review|11. Cấu trúc dữ liệu & Giải thuật — Ôn tập tổng hợp]]** — Bài toán tổng hợp liên chuyên đề, bảng chọn cấu trúc dữ liệu, các cặp khái niệm dễ nhầm lẫn và một câu hỏi vận dụng cho mỗi bài học.

## Bản đồ kiến thức

```mermaid
flowchart LR
  ADT["Table ADT & Hashing"] --> Rec["Recursion & LLLs"]
  Rec --> BST["Trees & BST"]
  BST --> TwoThree["BST Delete & 2-3 Trees"]
  TwoThree --> Bal["B-Trees, AVL, 2-3-4 & Red-Black"]
  Bal --> HeapGraph["Heaps & Graph Traversal"]
  HeapGraph --> MST["MST, Euler & Hamilton"]
  MST --> SP["Shortest Paths, Planarity & Matching"]
  ADT --> IterSort["Iterative & Radix Sort"]
  Rec --> DivSort["Mergesort & Quicksort"]
  IterSort --> DivSort
```

## Tài liệu tham khảo môn học

- **Giáo trình chính:** Robert L. Kruse & Alexander J. Ryba, *Data Structures and Program Design in C++*, Prentice Hall.
- **Tài liệu tham khảo thêm:** Mark Allen Weiss, *Data Structures and Algorithm Analysis in C++*; Nell Dale, *C++ Plus Data Structures*, 3rd ed.
