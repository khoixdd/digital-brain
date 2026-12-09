---
title: "Bài 9 — Software Testing"
note_id: cs300-lecture-9
lang: vi
type: lecture
course: CS300
semester: 2026-2027-HK1
lecture: "9"
order: 9
sources:
  - "LN09 - Software Testing.pdf (slides 1–109)"
created: 2026-12-08
modified: 2026-12-08
content_status: complete
review_status: unreviewed
tags: [cs300, lecture]
publish: true
translation_status: current
source_revision: "0b9fa2869439"
---

> [!info] Cách đọc ghi chú
> **Nguồn:** `LN09 - Software Testing.pdf` (S1–S109); số slide theo thứ tự trang PDF. Đoạn văn thường diễn giải nội dung nguồn; callout **Supplementary** là giải thích hoặc ví dụ bổ sung. Đã đọc toàn bộ slide; lược thông tin hành chính/riêng tư và lời giải assignment hoặc lab. Không đăng PDF gốc. **Trạng thái:** chủ ghi chú chưa duyệt.

[[vi/Courses/CS300/index|CS300]] · [[vi/Courses/CS300/Lecture-8-Verification-and-Validation|Bài trước]]

## Tổng quan

Bộ slide gồm nền tảng, level/type, đặc tả test case, black-box/white-box design, unit testing, test adequacy, non-functional testing, AI assistance, automation và management (S1–S109). Nền tảng là requirements, UML và V&V. Filename là LN09 dù footer slide cuối ghi Lecture 10; ghi chú theo tên file nguồn.

**Mục tiêu học tập:** suy ra test từ specification; tính/diễn giải coverage; chọn oracle có ý nghĩa; đánh giá test quality; nối automation/management với risk. Không đưa lời giải lab/project được giao hoặc nội dung đề thi.

## 1. Nền tảng và testing lifecycle

**Error** là sai sót con người, **fault/defect** là lỗi trong artifact, **failure** là lệch hành vi quan sát lúc chạy. Fault chỉ gây failure khi có điều kiện kích hoạt; vấn đề môi trường cũng có thể gây failure (S5). Verification xét tuân specification; validation xét nhu cầu thật (S6).

Validation-oriented test thực hiện cách dùng kỳ vọng; defect-oriented test chủ ý tìm hành vi sai (S7). Bảy nguyên tắc: test làm lộ defect chứ không chứng minh vắng lỗi; exhaustive testing không thực tế; test sớm tiết kiệm; defect tập trung; test hao hiệu quả; testing phụ thuộc ngữ cảnh; sản phẩm không lỗi vẫn có thể sai nhu cầu (S8).

Hai input 32-bit ở S9 tạo $2^{64}$ tổ hợp, khoảng 585 năm với một tỷ test mỗi giây. Vì vậy chọn test theo risk và kỹ thuật có hệ thống, thay vì hứa vét cạn. Hệ số chi phí và ước lượng kinh tế lịch sử S4 minh họa động lực, không phải ngân sách đo của dự án này.

Nhóm hoạt động test gồm planning, monitoring/control, analysis, design, implementation, execution và completion. Analysis xác định **test gì**; design xác định **test thế nào**; implementation chuẩn bị data, script, environment (S10). V-model nối requirements với acceptance test, system design với system test, architecture với integration test và module design với unit test (S11).

**Shift left** đưa review, static check, unit/API test lên sớm. **Shift right** học từ monitoring, canary và thử nghiệm production có kiểm soát. Agile testing là trách nhiệm cả nhóm trong từng iteration; quality gate ở CI/staging/production cung cấp bằng chứng khác nhau (S12–S13).

## 2. Level, type và integration

| Level | Đối tượng/cơ sở test | Trọng tâm điển hình (S15–S21) |
| --- | --- | --- |
| Unit/component | Function/class theo detailed design/code | Logic cục bộ, state, tính toán |
| Integration | Interface và component tương tác | Format, parameter, protocol, timing fault |
| System | Hệ thống tích hợp theo requirements/use case | Hành vi end-to-end và emergent |
| Acceptance | Business context và nhu cầu người dùng | Phù hợp workflow thật |

Test **level** mô tả scope; test **type** mô tả mục tiêu. Functional test xét hành vi; non-functional test xét performance, security, usability, reliability và thuộc tính liên quan (S22).

Interface test tìm misuse, hiểu sai giả định và timing trong parameter, shared-memory, procedural và message-passing interface (S17). **Big-bang** làm chậm định vị lỗi. **Top-down** validate skeleton sớm nhưng cần stub; **bottom-up** validate utility mức thấp với driver nhưng có system view muộn. Stub thay callee; driver gọi component đang test. Incremental integration chạy lại test cũ làm regression (S18–S19).

System/release testing tạo confidence cho supplier; acceptance testing cung cấp bằng chứng từ customer/user. UAT, operational acceptance, contractual/regulatory check và alpha/beta trả lời câu hỏi khác nhau (S20–S21).

**Regression** hỏi thay đổi có làm hỏng hành vi cũ; **confirmation/re-testing** kiểm tra fix cụ thể. **Smoke** kiểm tra build rộng/nông; **sanity** tập trung vùng thay đổi (S23). Thuật ngữ mô tả mục đích, không phải suite loại trừ nhau.

## 3. Đặc tả test và oracle

Scenario là mục tiêu người dùng khái quát; test case thêm precondition, data, step, expected result và postcondition cụ thể. Ghi ID, requirement trace, priority, environment, actual result/status và evidence. Suy ra expected result **trước** execution (S27–S31).

**Oracle** quyết định đúng/sai: specification, trusted reference, invariant/property, tín hiệu failure ngầm, expert judgment hoặc metamorphic relation. Với search/ML, có thể khó biết expected answer chính xác (S29).

> [!note] Supplementary — exception cũng cần oracle
> Crash ngoài dự kiến đáng ngờ, nhưng exception được đặc tả cho input sai có thể là hành vi đúng. Test nên assert exception mong muốn thay vì coi mọi exception là product failure. Reference implementation hoặc đánh giá AI cũng có thể sai.

Chuẩn bị data valid, invalid, boundary, empty/null, Unicode, volume và giống thực tế nhưng đã ẩn danh. Reset state, giữ test độc lập. Tổ chức suite theo level, feature hoặc purpose; ưu tiên requirement quan trọng, risk, coverage tăng thêm, failure history và code đổi (S30–S33). Main/alternative/exception flow cùng sequence message tạo cơ sở cho scenario và input/output (S34–S35).

## 4. Black-box test design

Black-box test suy từ specification thay vì cấu trúc source (S37–S48).

- **Equivalence partitioning (EP):** nhóm input kỳ vọng hành xử giống nhau; chọn mẫu valid/invalid partition. Test invalid partition riêng để giảm fault masking. Ví dụ score chia dưới 0, 0–49, 50–79, 80–100 và trên 100 (S38). Ví dụ số input chia dưới 4, 4–10, trên 10; mỗi giá trị còn có range partition (S39).
- **Boundary Value Analysis (BVA):** xét biên partition có thứ tự. Với khoảng đóng 18–60, two-value dùng 17, 18, 60, 61; three-value thêm 19 và 59. Nó phát hiện lỗi `>` thay `>=` (S40).
- **Ví dụ binary search:** S41–S42 phân found/not found, precondition đúng/sai, size đơn/chẵn/lẻ. Case xét first, last, middle, dưới/trên middle và không có key. Vị trí trong bảng là **one-based**; vị trí khi không tìm thấy chưa xác định.
- **Decision table:** cột là quy tắc condition/action. Ba condition Boolean có $2^3=8$ tổ hợp; “don't care” gộp quy tắc tương đương. Rule dưới tuổi S43 gộp bốn tổ hợp nên còn năm rule.
- **Cause–effect graphing:** mã hóa Boolean predicate và output rồi suy test case. S44 chấp nhận ký tự đầu A hoặc D, ký tự hai là digit; effect gồm cập nhật file và message X12/X13 độc lập.
- **State transition:** test cặp state/event, transition, event sai và chuỗi dài hơn. Bốn PIN scenario ở S45 bao phủ bảy valid transition nhưng chưa bao phủ mọi event không hợp lệ.
- **Pairwise:** bao phủ từng cặp parameter value mà không xét mọi tổ hợp đầy đủ. Ví dụ browser/OS/language S46 dùng chín hàng thay 18 tổ hợp. Chưa bao phủ mọi tương tác bậc cao.
- **Use-case/scenario testing:** đi theo business flow thành công/ngoại lệ. Error guessing dựa kinh nghiệm, exploratory charter và checklist bổ sung kỹ thuật có hệ thống (S47–S48).

> [!note] Supplementary — ghi rõ precondition
> Binary search cần sequence có thứ tự bên cạnh điều kiện không rỗng mà nguồn ghi. Nếu empty/unsorted input vi phạm contract, thống nhất caller chịu trách nhiệm hay implementation phải từ chối. Không tự bịa expected outcome cho case chưa đặc tả.

## 5. White-box design và coverage

Control Flow Graph (CFG) có node basic-block/statement, edge control flow và decision node. White-box test nhắm path, statement và decision (S51–S53).

Với một CFG liên thông, một entry/exit, cyclomatic complexity là:

$$
V(G)=E-N+2.
$$

Với decision node nhị phân, $V(G)=P+1$. S53–S54 đếm 11 edge, 9 node, được 4. Predicate `i == 10` lặp khiến một số graph path không khả thi: chỉ ba complete path thực sự xảy ra. Unreachable code ngăn full statement coverage nếu vẫn tính trong mẫu số. Loop tạo nhiều path; basis-path coverage không phải all-path coverage (S59).

| Criterion | Nghĩa vụ (S55–S56) |
| --- | --- |
| Statement | Chạy từng statement được tính |
| Branch/decision | Đi qua từng outcome của decision |
| Condition | Mỗi atomic condition có outcome true và false |
| Condition/decision | Đạt cả condition lẫn branch |
| MC/DC | Chứng tỏ từng condition tự làm đổi decision |
| Path | Chạy complete control-flow path trong scope đã chọn |

Với $A\land B$, bộ chứng minh MC/DC là `(T,T)`, `(F,T)`, `(T,F)`: đổi A khi B giữ true, rồi đổi B khi A giữ true. Logical condition coverage riêng có thể bỏ một decision outcome (S56).

> [!note] Supplementary — bảng logic khác short-circuit execution
> Trong `A and B`, B không được evaluate nếu A false. Truth assignment trên giấy không nhất thiết là condition outcome đã quan sát. Coverage theo tool cần tính short-circuit. Cũng phải khởi tạo `x` trong sketch S56 trước khi xem là chương trình chạy được; nhánh false nếu không sẽ để giá trị chưa xác định.

Ví dụ `grade` ở S57–S58 có bảy statement đánh số, ba binary decision. S58 ghi input 90 và 60 chạy năm trong bảy statement và ba trong sáu branch outcome. Thêm −5 và 30 bao phủ bảy statement và sáu outcome. Để test cả hai invalid-range condition, thêm input vượt cận trên; branch coverage riêng không bắt buộc input này.

> [!note] Supplementary — chênh lệch branch coverage ở S58
> Chạy code cho **bốn**, không phải ba, branch outcome khác nhau với 90 và 60: D1=false, D3=true, D3=false và D5=true. Vì vậy branch coverage ban đầu là $4/6 \approx 66.7\%$, trong khi S58 in 50%. Statement coverage vẫn là $5/7 \approx 71.4\%$. Đoạn kiểm tra bên dưới dùng outcome quan sát được thay vì lặp lại phép tính trong slide.

> [!note] Supplementary — chạy kiểm tra số học trong slide
> Đoạn sau tính lại S9, S46, S53–S58 và score năm mutant S73. Hàm score là ví dụ giảng dạy, không phải điểm thật của sinh viên. Instrumentation theo quy ước statement đánh số của slide.
>
> ```python
> from itertools import combinations
>
> # Recompute the lecture's exhaustive-input and pairwise examples.
> seconds_per_year = 365.25 * 24 * 60 * 60
> print("Exhaustive years:", round(2**64 / 10**9 / seconds_per_year))
> rows = [
>     ("Chrome", "Windows", "EN"), ("Chrome", "macOS", "VI"),
>     ("Chrome", "Linux", "EN"), ("Firefox", "Windows", "VI"),
>     ("Firefox", "macOS", "EN"), ("Firefox", "Linux", "VI"),
>     ("Edge", "Windows", "EN"), ("Edge", "macOS", "VI"),
>     ("Edge", "Linux", "EN"),
> ]
> pairs = {(i, row[i], j, row[j]) for row in rows
>          for i, j in combinations(range(3), 2)}
> assert len(pairs) == 3*3 + 3*2 + 3*2
> print("All combinations, pairwise rows, value pairs:", 3*3*2, len(rows), len(pairs))
>
> # Mark exactly the seven statement labels and three decisions of S57.
> def grade(score, statements, branches):
>     statements.add(1)
>     invalid = score < 0 or score > 100
>     branches.add((1, invalid))
>     if invalid:
>         statements.add(2)
>         return "invalid"
>     statements.add(3)
>     high = score >= 80
>     branches.add((3, high))
>     if high:
>         statements.add(4)
>         return "A"
>     statements.add(5)
>     passed = score >= 50
>     branches.add((5, passed))
>     if passed:
>         statements.add(6)
>         return "Pass"
>     statements.add(7)
>     return "Fail"
>
> for cases in [(90, 60), (90, 60, -5, 30)]:
>     statements, branches = set(), set()
>     expected = {90: "A", 60: "Pass", -5: "invalid", 30: "Fail"}
>     for score in cases:
>         assert grade(score, statements, branches) == expected[score]
>     print(f"Coverage: {len(statements)}/7 statements, {len(branches)}/6 branches")
> # Execute the five mutants described on S73 against specification oracles.
> def result_for(score, mutant="original"):
>     lower = score <= 0 if mutant == "M1" else score < 0
>     invalid = (lower and score > 100) if mutant == "M5" else (lower or score > 100)
>     if invalid:
>         return "invalid"
>     high = score > 80 if mutant == "M2" else score >= 80
>     if high:
>         return "" if mutant == "M4" else "A"
>     threshold = 51 if mutant == "M3" else 50
>     return "Pass" if score >= threshold else "Fail"
>
> mutants = ["M1", "M2", "M3", "M4", "M5"]
> base = [(90, "A"), (60, "Pass"), (-5, "invalid"), (30, "Fail")]
> killed = {m for m in mutants if any(result_for(x, m) != y for x, y in base)}
> assert killed == {"M4", "M5"}
> strong = base + [(0, "Fail"), (50, "Pass"), (80, "A")]
> assert all(any(result_for(x, m) != y for x, y in strong) for m in mutants)
> print("CFG:", 11 - 9 + 2, "Mutation score:", f"{len(killed)/len(mutants):.0%}")
> print("MC/DC:", [(a, b, a and b) for a, b in [(True, True), (False, True), (True, False)]])
> # Exhaustive years: 585
> # All combinations, pairwise rows, value pairs: 18 9 21
> # Coverage: 5/7 statements, 4/6 branches
> # Coverage: 7/7 statements, 6/6 branches
> # CFG: 4 Mutation score: 40%
> # MC/DC: [(True, True, True), (False, True, False), (True, False, False)]
> ```

## 6. Unit test, TDD và BDD

Mẫu xUnit bốn bước là **setup → exercise → verify → teardown**. Unit test tốt nhanh, isolated, repeatable, automated và self-checking (S16, S63).

S64 dùng pytest fixture, parameterization và exception assertion; S65 trình bày JUnit annotation cho test, lifecycle hook, parameterized test và tag. Shared fixture giảm lặp nhưng không được tạo order dependence. Fake/stub có thể cô lập external dependency.

**TDD** theo red → green → refactor: test fail làm lộ hành vi thiếu, cài đủ để pass rồi cải thiện design trong khi test vẫn green (S66). **BDD** giúp trao đổi hành vi qua Given–When–Then và cộng tác business/developer/tester (S67). Cả hai không bỏ nhu cầu kiểm tra oracle theo specification.

> [!note] Supplementary — ví dụ boundary độc lập, chạy được
> Ví dụ xUnit bằng standard library xét biên 18–60, không import lời giải lab hoặc thêm dependency. Input `blocked` cung cấp business rule bổ sung được nêu tường minh trong ví dụ.
>
> ```python
> import unittest
>
> # Independent study example; not a triangle, shipping or UI lab solution.
> def can_borrow(age, blocked):
>     if not 18 <= age <= 60:
>         return False
>     return not blocked
>
> class BorrowTests(unittest.TestCase):
>     def test_boundaries(self):
>         for age, expected in [(17, False), (18, True), (19, True),
>                               (59, True), (60, True), (61, False)]:
>             with self.subTest(age=age):
>                 self.assertEqual(can_borrow(age, False), expected)
>
>     def test_blocked(self):
>         self.assertFalse(can_borrow(30, True))
>
> suite = unittest.defaultTestLoader.loadTestsFromTestCase(BorrowTests)
> result = unittest.TestResult()
> suite.run(result)
> assert result.wasSuccessful(), (result.failures, result.errors)
> print("Test methods:", result.testsRun, "Failures:", len(result.failures), "Errors:", len(result.errors))
> # Test methods: 2 Failures: 0 Errors: 0
> ```

## 7. Test adequacy, mutation và flakiness

Coverage nói phần đã execute, không nói assertion có bắt được kết quả sai không. Suite gọi hàm nhưng không kiểm tra có thể coverage cao mà phát hiện lỗi yếu (S71).

Mutation testing đưa thay đổi nhỏ vào chương trình. Mutant **killed** nếu test phát hiện; **surviving** nếu test vẫn pass; **equivalent** nếu hành vi không đổi (S72):

$$
\text{mutation score}=\frac{\text{killed mutants}}{\text{total mutants}-\text{equivalent mutants}}.
$$

Suite đủ branch ở S73 diệt hai trong năm mutant, score 40%. Boundary test tại 0, 50, 80 diệt ba mutant còn lại được liệt kê, đạt 100% **với tập mutant đó**, không chứng minh suite hoàn hảo.

Flaky test đổi kết quả khi code không đổi vì timing, order, randomness, network, concurrency hoặc state rò rỉ. Ưu tiên condition-based wait, fixture độc lập, time/seed kiểm soát và resource cô lập (S74). Test smell gồm assertion roulette, eager test, mystery guest, sleep, conditional test logic, giá trị khó hiểu và test rỗng/trùng (S75).

## 8. Non-functional testing

S77 tách **load** (nhu cầu dự kiến), **stress** (vượt năng lực/phục hồi), **spike**, **soak/endurance** và **scalability**. Đo latency percentile, throughput, error, concurrency và resource; average riêng có thể giấu request chậm. S78 so JMeter, k6 và Locust, không bắt buộc một tool duy nhất.

S79–S80 phân biệt awareness list như OWASP Top 10 với security requirement/test có hệ thống. **SAST** inspect source/bytecode; **DAST** xét app chạy từ bên ngoài; **SCA** kiểm tra dependency và vulnerability/license đã biết. Mỗi cách có blind spot khác. Security testing cần được cho phép.

Accessibility dùng hành vi perceivable, operable, understandable, robust; keyboard, screen-reader và zoom check bổ trợ automated tool (S81). Usability test quan sát user đại diện làm task, đo success, time, error, satisfaction (S82). Threshold và gợi ý sampling của nguồn là ví dụ học tập, không phải release policy môn học.

## 9. AI assistance và automation

AI có thể giúp phân tích requirements, đề xuất case/data/code, sửa locator và triage failure. Pipeline là **context/spec → generate → build/run → lọc hành vi hữu ích → human review → regression suite**. Ví dụ S85–S90 minh họa khả năng; tỷ lệ thành công nguồn nêu không bảo đảm cho dự án mới.

Rủi ro gồm API ảo, assertion giữ nguyên bug, oracle yếu, nondeterminism, lộ privacy/IP và tin quá mức. Kiểm expected value theo requirements, chạy lại khi cần và đánh giá phát hiện fault. Review healed locator để không giấu UI regression thật (S87–S92).

Tự động hóa regression/API/data-driven check ổn định, lặp lại, giá trị cao. Giữ exploratory/usability ở nơi phán đoán con người hữu ích (S93). Test pyramid ưu tiên nhiều unit check nhanh, một số integration check và ít E2E chậm. Cypress, Katalon, Selenium, Playwright thuộc ecosystem khác nhau; recording không assertion chưa phải test (S94–S98). Không đưa lab starter code hoặc lời giải.

## 10. Test management

Test plan ghi scope, item, approach, entry/exit criteria, environment/data/tool, role, milestone, risk và deliverable (S100). Requirements Traceability Matrix nối requirement với case/status, lộ requirement chưa test và hỗ trợ change-impact analysis (S101).

Defect lifecycle có new → assigned/open → fixed → retest → verified/closed, với nhánh rejected, deferred, reopened. Report cần bước tái hiện, environment, expected/actual và evidence. **Severity** là mức tác động; **priority** là mức khẩn cấp (S102–S103).

Risk-based testing phân effort theo likelihood và impact (S104). S105 đưa gate/metric minh họa:

- Execution progress: executed/planned.
- Pass rate: passed/executed.
- Defect density: defect trên đơn vị size.
- DRE: defect tìm trước release chia tổng defect tìm trước và sau release.
- Leakage: defect tìm ở production/tổng defect tìm được trong scope đo đã nêu.
- Verified requirements coverage: requirement có bằng chứng pass/tất cả requirement.

> [!note] Supplementary — định nghĩa mẫu số và scope
> “Có test”, “đã chạy test” và “pass” là các tuyên bố coverage khác nhau. Ghi cách dùng và thời gian quan sát trong report. Pass rate cao vẫn có thể đi kèm nhiều test chưa chạy; một case pass chưa chắc verify đủ mọi mặt requirement. Threshold S105 không phải quy tắc acceptance phổ quát.

## Các nhầm lẫn và phân biệt quan trọng

- Test level và test type là hai chiều khác nhau.
- 100% branch coverage không suy ra đủ condition, path hoặc boundary coverage.
- Mutant sống có thể chỉ ra thiếu assertion, thiếu input hoặc hành vi tương đương.
- Pairwise testing không chạy mọi tương tác nhiều parameter.
- Test do AI sinh và recording vẫn cần oracle có cơ sở.

## Tóm tắt

Bắt đầu từ requirements/risk; đặc tả case và oracle cụ thể; kết hợp black-box design với structural feedback; tự động hóa check hữu ích; đánh giá assertion và flakiness; giữ human review cùng quyết định rủi ro rõ ràng.

## Câu hỏi ôn tập

1. Smoke khác regression testing thế nào?
2. Vì sao condition coverage có thể không đạt branch coverage?
3. Vì sao S73 vẫn cần boundary test sau branch coverage?
4. SAST, DAST và SCA khác nhau ra sao?
5. Vì sao pass rate cao có thể che readiness thấp?

> [!question]- Trả lời ngắn
> 1. Smoke kiểm build rộng/nông; regression tìm tác động ngoài ý muốn lên hành vi cũ.
> 2. Atomic condition có thể thay đổi nhưng decision kết hợp chưa từng nhận một outcome.
> 3. Test hiện tại đi qua branch nhưng chưa phân biệt predicate biên bị đổi.
> 4. Lần lượt phân tích source/bytecode, hệ thống chạy và dependency.
> 5. Mẫu số có thể bỏ test chưa chạy, requirement thiếu hoặc rủi ro lớn chưa xử lý.

## Tài liệu tham khảo

- `LN09 - Software Testing.pdf`, S1–S109 (private course material; original kept outside the repository).
- `CS300 – Elements of Software Engineering - Syllabus.pdf`, §2–§5, §8.
- Ian Sommerville, *Software Engineering*, 10th ed., Pearson, 2016 (syllabus RT2; adapted material credited in the slides).
