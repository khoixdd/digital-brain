---
title: Seminar Khôi phục chữ trong ảnh bằng mô hình khuếch tán — Text-Aware Image Restoration (TeReDiff)
note_id: natural-language-processing-research-seminars-text-recovery-images-diffusion-models
lang: vi
type: article
order: 209
sources:
  - "Research on Text Recovery in Images Using Diffusion Models (TeReDiff) (local teaching source) (slides 1–24)"
created: 2026-12-15
modified: 2026-12-15
content_status: complete
review_status: unreviewed
translation_status: current
source_revision: "11fa8d947fbd"
tags:
  - natural-language-processing
  - seminar
  - nlp
  - diffusion-models
  - text-restoration
  - ocr
  - lecture
publish: true
subject: natural-language-processing
source_type: lecture-derived
copyright_review: pending
visibility: default
---

> [!info] Cách đọc ghi chú này
> **Nguồn.** Bài trình bày seminar phân tích bài báo **TeReDiff** (*Text-Aware Image Restoration with Diffusion Models*, Jaewon Min et al., 2025, `arXiv:2506.09993v2`, 24 slide, tài liệu giảng dạy nội bộ) **(S1–S24)**. **(S14)** nghĩa là "slide 14". Các slide sơ đồ và ảnh minh họa kết quả (S1–S2, S9–S17, S19, S21, S23) đã được kết xuất thành ảnh và kiểm tra trực tiếp. Mã nhóm đã được lược bỏ.
> **Nội dung gốc và phần bổ sung.** Văn bản thường bám sát nội dung slide, giải thích từng bước dễ hiểu kèm dẫn chiếu số slide. Các khối **Bổ sung (Supplementary)** giải thích trực giác và kèm đoạn Python chạy kiểm chứng mọi con số và hàm mất mát trên slide.
> **Trạng thái duyệt.** Được biên soạn từ slide seminar và chưa được chủ sở hữu duyệt lại.

## Tổng quan

Nếu đưa một tấm ảnh biển báo giao thông bị mờ qua mô hình khôi phục ảnh khuếch tán thông thường, bức ảnh đầu ra trông rất sắc nét — nhưng chữ **`taxi`** có thể lặng lẽ biến thành dãy số **`126`** **(S2, S23)**. Vì sao? Bởi mô hình phục hồi ảnh tổng quát tối ưu cho kết cấu *trông giống thật*, chứ không kiểm tra **đúng từng chữ cái hay chính tả**.

Bài seminar này trình bày bài báo **TeReDiff** (Min et al., 2025) cho bài toán **Khôi phục ảnh nhận thức văn bản (Text-Aware Image Restoration — TAIR)**: phục hồi rõ nét toàn bộ khung cảnh *đồng thời giữ đúng chính tả từng chữ trong ảnh* **(S1, S3)**. Để làm được điều đó, nhóm tác giả xây dựng bộ dữ liệu **SA-Text** (`105.330` vùng ảnh) và nối chặt bộ **phục hồi ảnh khuếch tán** (`ControlNet` + `Stable Diffusion 2.1 U-Net`) với bộ **nhận dạng chữ trong cảnh** (`TESTR`) qua việc chia sẻ đặc trưng đa tỷ lệ, tạo prompt động ở từng bước khử nhiễu và huấn luyện kết hợp ba giai đoạn **(S8–S17)**.

**Mục tiêu học tập.** Sau khi đọc ghi chú này, bạn cần nắm được:

- Giải thích **ảo giác chữ–ảnh (text–image hallucination)** và lý do cả hai hướng **siêu phân giải vùng chữ cắt rời** (`TSRN`, `TATT`, `DiffTSR`) lẫn **khuếch tán toàn cảnh thông thường** (`DiffBIR`) đều gặp bế tắc trên TAIR **(S2–S7)**.
- Lần theo quy trình lọc dữ liệu ba bước tạo bộ **SA-Text** (`105.330` mẫu từ `SA-1B`): phát hiện hai lượt, đồng thuận hai mô hình VLM (`Qwen2.5-VL` + `OVIS2`) và lọc độ nét bằng `Qwen2.5-VL` **(S8–S11)**.
- Giải thích ba cơ chế gắn kết của **TeReDiff** — **chia sẻ đặc trưng đa nhiệm**, **huấn luyện chung ba giai đoạn** ($L = L_{\text{diff}} + \lambda(L_{\text{enc}} + L_{\text{dec}})$) và **dẫn hướng prompt động** từ bước khử nhiễu $t$ sang $t-1$ **(S12–S17)**.
- Đọc hiểu mức vượt trội của **TeReDiff** so với **DiffBIR** trên ảnh nhiễu tổng hợp (`SA-Text`), ảnh thật (`RealSR`/`DRealSR`), chỉ số chất lượng ảnh (`SSIM`/`LPIPS`), đánh giá của người dùng (`98,5%` chữ / `89,0%` ảnh) và thí nghiệm bỏ từng thành phần **(S18–S23)**.

## 1. Động lực và các hướng tiếp cận trước đó: Vì sao khôi phục chữ trong ảnh lại khó

Hãy xem một biển báo làn đường bị mờ có chữ **`taxi Only`** **(S2)**. Mô hình khuếch tán toàn cảnh `DiffBIR` phục hồi ra một tấm biển nhìn rất sắc, nhưng lại biến chữ thành **`126 Oniy`** thay vì `taxi Only` — đủ khiến hệ thống dẫn đường hiểu sai loại xe được đi vào làn **(S2, S23)**. Hiện tượng này gọi là **ảo giác chữ–ảnh (text–image hallucination)**: các nét chữ trông rất thật nhưng ghép thành sai từ **(S2)**.

Các nghiên cứu trước đó chia thành **hai nhánh chính**, và nhánh nào cũng hở một mảng lớn **(S3–S6)**:

| Hướng tiếp cận | Bài báo tiêu biểu | Cách hoạt động | Hạn chế cốt lõi | Slide |
| --- | --- | --- | --- | --- |
| **1. Siêu phân giải vùng chữ cắt rời** | `TSRN` (học thứ tự và biên chữ cái), `TATT` (căn chỉnh bằng bộ đọc huấn luyện sẵn), `DiffTSR` (khử nhiễu song song ảnh cắt và biểu diễn chữ) | Cắt sát vào hộp chứa từng từ rồi chỉ làm nét phần chữ cắt ra đó | Bị mù trước bối cảnh xung quanh — không tận dụng được manh mối từ mặt tiền cửa hàng hay phần còn lại của cảnh | S3–S5 |
| **2. Khuếch tán khôi phục toàn cảnh** | `DiffBIR` (phục hồi ảnh chung); các biến thể có dẫn chữ: `TextSR`, `UniT` (dùng từ dự đoán), `TADiSR` (định vị chữ), `TiGeSR` (phục hồi nét chữ trước) | Khôi phục cả bức ảnh cùng lúc nhờ các mẫu thị giác học được | Dễ vẽ ra nét sắc nhưng sai mặt chữ (`taxi` → `126`), hoặc đoán nhầm từ biểu tượng xung quanh (thấy hình xe buýt nên đoán thành `bus` trong khi hộp chữ ghi `taxi`) | S3, S6–S7 |

Điều này cũng bộc lộ một **đánh đổi giữa ngữ cảnh và độ trung thực** **(S7)**: cảnh nền giúp suy đoán chữ bị mờ, nhưng một biểu tượng dễ gây hiểu nhầm (như hình xe buýt nằm ngay phía trên hộp chữ `taxi`) lại dụ bộ đọc đoán sai. Lọc bỏ các từ nghi ngờ (`TGSR`) giúp tăng precision nhưng lại làm giảm nhẹ recall — cho thấy mô hình cần cả **ảnh rõ nét ghép cặp** lẫn **nhãn từ được kiểm chứng kỹ** **(S7)**.

## 2. Bộ dữ liệu SA-Text: Quy trình lọc 3 giai đoạn từ SA-1B

Muốn huấn luyện và đánh giá khôi phục chữ cho chuẩn, ta cần những bức ảnh gốc sắc nét đi kèm tọa độ đa giác và chính tả chính xác của từng từ **(S7–S8)**. Xuất phát từ `SA-1B`, nhóm tác giả thiết kế **quy trình lọc 3 giai đoạn** để tạo **105.330 vùng ảnh** kích thước `512 x 512` **(S8–S11)**:

```mermaid
flowchart LR
    S1["Stage 1: Two-pass Detection<br/>Scan scene -> crop 512x512 patches -> re-detect small text"] --> S2["Stage 2: Dual-VLM Consensus<br/>Read box with Qwen2.5-VL + OVIS2 -> keep exact matches only"]
    S2 --> S3["Stage 3: Sharpness Filter<br/>Qwen2.5-VL classifies blur L1/L2/L3 -> keep Level 3 only"]
```

*Chú thích: Quy trình xây dựng bộ dữ liệu SA-Text gồm 3 giai đoạn trên Slide 8–11 (Giai đoạn 1: phát hiện hai lượt và cắt patch `512x512`; Giai đoạn 2: đối chiếu đồng thuận giữa Qwen2.5-VL và OVIS2; Giai đoạn 3: lọc chỉ giữ ảnh sắc nét Mức 3, thu về 105.330 mẫu).*

1. **Giai đoạn 1 — Tìm chữ nhỏ bằng lượt phát hiện thứ hai** **(S9)**: khi quét cả bức ảnh lớn một lượt, bộ phát hiện bắt được số cửa lớn (`305`) nhưng bỏ sót số nhỏ bên cạnh (`304`). Quy trình cắt các vùng `512 x 512` chứa ít nhất một cụm chữ rồi **chạy lại bộ phát hiện thêm một lượt trên chính vùng ảnh thu nhỏ đó** — lúc này mô hình tìm ra luôn cả `304` cạnh `305` **(S9)**.
2. **Giai đoạn 2 — Chỉ giữ nhãn khi hai VLM đọc giống hệt nhau** **(S10)**: hai mô hình ngôn ngữ–thị giác (**`Qwen2.5-VL`** và **`OVIS2`**) đọc độc lập từng hộp chữ cắt ra. Nếu hai bên đọc lệch (một bên ra `"307"`, bên kia ra `"304"`), mẫu đó bị **loại bỏ**; chỉ khi cả hai đọc khớp hoàn toàn (cùng đọc `"306"`), cặp vị trí–nhãn mới được giữ lại **(S10)**.
3. **Giai đoạn 3 — Loại bỏ ảnh đích bị mờ** **(S11)**: một VLM có thể vẫn đoán đúng chữ kể cả khi ảnh mờ, khiến tấm ảnh đó không đủ chuẩn làm ảnh đích sắc nét để học khôi phục. Vì vậy `Qwen2.5-VL` được yêu cầu phân mỗi mảnh ảnh vào ba mức: `Level 1` (*rất mờ*), `Level 2` (*hơi rõ, còn mờ nhẹ*), và `Level 3` (*rất rõ và sắc nét*). Mức 1 và 2 bị bỏ, chỉ giữ **`Level 3`** làm ảnh đích huấn luyện **(S11)**.

## 3. Kiến trúc, huấn luyện và suy luận của TeReDiff

**TeReDiff** xử lý ảo giác chữ–ảnh bằng cách kết hợp bộ khôi phục ảnh và bộ đọc chữ trong một vòng phản hồi khép kín dựa trên **ba cơ chế cốt lõi** **(S12–S13)**:

1. **Chia sẻ đặc trưng đa nhiệm** — thay vì chạy thêm một mạng `ResNet-50` riêng chỉ để đọc chữ, bộ đọc sử dụng trực tiếp các bản đồ đặc trưng đa tỷ lệ lấy từ decoder của U-Net khôi phục ảnh **(S12, S15)**.
2. **Huấn luyện kết hợp** — sai số nhận dạng và định vị chữ truyền ngược về các đặc trưng U-Net dùng chung, buộc mạng khuếch tán học tái tạo nét chữ chuẩn xác thay vì vẽ bừa kết cấu giống chữ **(S12, S16)**.
3. **Dẫn hướng prompt văn bản động** — những từ bộ đọc nhận ra ở bước khử nhiễu $t$ được ghép thành prompt mới $p_{t-1}$ để hướng dẫn ngay bước khử nhiễu kế tiếp $t-1$, giúp chữ rõ dần qua từng bước **(S12, S17)**.

### 3.1 Bộ khôi phục khuếch tán và bộ đọc dùng chung đặc trưng

- **Khối khôi phục ảnh (S14):** Ảnh mờ đầu vào $I_{\text{lq}}$ đi qua mô-đun tiền xử lý giảm suy hao nhẹ (`SwinIR`) rồi qua `VAE encoder` thành điều kiện $c$. Lúc huấn luyện, ảnh sạch đích (`HQ image`) được mã hóa thành $z_0$ và cộng nhiễu Gauss thành $z_t$. **`ControlNet (DiffBIR)`** nhận $c_t = \text{concat}(z_t, c)$, bước thời gian $t$ và prompt $p_t$, cung cấp dẫn hướng không gian giúp **`U-Net (SD 2.1)`** giữ đúng vị trí từng con chữ khi dự đoán nhiễu $\hat{\epsilon}_t$ **(S14)**.
- **Bộ đọc chữ dùng chung đặc trưng (`TESTR`, S15):** Thay cho `ResNet-50`, TeReDiff gom **bốn bản đồ đặc trưng từ decoder của U-Net**, căn chỉnh và xếp chồng qua tầng tích chập thành tensor dùng chung $F \in \mathbb{R}^{9{,}472 \times 256}$, đưa vào bộ mã hóa dùng deformable attention (**kiến trúc `TESTR`**). Hai bộ giải mã song song phát ra **100 truy vấn mỗi nhánh** — **Detection decoder** dự đoán đa giác 16 điểm $d^{(i)}$ và **Recognition decoder** dự đoán tối đa 25 ký tự $r^{(i)}$ — và chỉ giữ các cặp $(d^{(i)}, r^{(i)})$ có độ tự tin trên $0.5$ **(S15)**.

### 3.2 Quy trình huấn luyện kết hợp ba giai đoạn

| Giai đoạn huấn luyện | Phần được cập nhật | Phần giữ đóng băng | Mục tiêu / Vai trò | Slide |
| --- | --- | --- | --- | --- |
| **1. Huấn luyện bộ khôi phục** | `U-Net` + `ControlNet` | Bộ đọc (`TESTR`) | Dùng prompt văn bản dự đoán nhiễu và cực tiểu hóa $L_{\text{diff}}$ | S16 |
| **2. Huấn luyện bộ đọc** | Encoder & decoder `TESTR` | Bộ khôi phục (`U-Net` + `ControlNet`) | Sau khi khớp Hungary, cực tiểu hóa mất mát vị trí và chữ $L_{\text{enc}} + L_{\text{dec}}$ | S16 |
| **3. Tinh chỉnh đồng thời** | Cả bộ khôi phục và bộ đọc | Không đóng băng phần nào | Giảm learning rate từ $10^{-4}$ xuống $10^{-5}$; lỗi đọc chữ nay cập nhật thẳng đặc trưng U-Net dùng chung | S16 |

Hàm mất mát kết hợp ở giai đoạn 3 gắn thành phần đọc chữ với trọng số $\lambda = 0.01$ **(S16)**:

$$
L = L_{\text{diff}} + \lambda\,(L_{\text{enc}} + L_{\text{dec}}), \qquad \lambda = 0.01
$$

### 3.3 Dẫn hướng bằng prompt văn bản động khi suy luận

```mermaid
flowchart LR
    U["Diffusion Restoration<br/>U-Net + ControlNet"] --> T["Text-Spotting Module<br/>TESTR encoder + decoders"]
    T --> P["Prompt Builder<br/>Prompter({r(i)})"]
    P -->|Prompt pt-1 feeds next denoising step t-1| U
```

*Chú thích: Vòng lặp suy luận động giữa các bước khử nhiễu ở Slide 17 (Min et al., 2025, Fig. 5(c) & Fig. 6 — bộ khôi phục truyền đặc trưng cho TESTR; Prompter ghép các từ dự đoán thành prompt $p_{t-1}$ quay lại dẫn hướng bước $t-1$).*

Tại bước $t$, bộ đọc quan sát đặc trưng U-Net hiện tại và đoán ra cụm từ chẳng hạn **`LOUIS VUITTON`** trên biển hiệu **(S17)**. `Prompter({r^(i)})` biến các từ đoán được thành câu prompt $p_{t-1}$ đưa ngược vào bước $t-1$ — giúp mô hình khuếch tán tô lại đúng nét chữ cần thiết, đồng thời cho phép bộ đọc tự sửa những chữ còn ngập ngừng ở các bước sau khi ảnh sạch dần **(S17)**.

## 4. Kết quả thực nghiệm, chất lượng ảnh và phân tích thành phần

TeReDiff được so sánh trực tiếp với **`DiffBIR`** trên hai bộ chuẩn bằng hai mô hình OCR độc lập (**`ABCNet v2`** và **`TESTR`**, trong đó chỉ số F1 đầu–cuối đòi hỏi đúng **cả** vị trí hộp chữ lẫn từng ký tự) **(S18)**:

- **Bộ `SA-Text`** **(S18–S19)**: kiểm thử `1.000` ảnh giữ riêng ở ba mức suy hao tổng hợp từ nhẹ (`Mild`), vừa (`Moderate`) tới nặng (`Severe`).

| Mức suy hao | `DiffBIR` (`TESTR` F1, không lexicon) | `TeReDiff` (`TESTR` F1, không lexicon) | Mức tăng | Slide |
| --- | --- | --- | --- | --- |
| **Mild (Nhẹ)** | `25.51` | **`28.19`** | `+2.68` | S19 |
| **Moderate (Vừa)** | `21.64` | **`26.39`** | `+4.75` | S19 |
| **Severe (Nặng)** | `15.61` | **`19.92`** | `+4.31` | S19 |

Dù mức `Severe` tăng thêm tới `+4.31` điểm, điểm F1 đầu–cuối vẫn nằm dưới `20`, phản ánh giới hạn thực tế khi ảnh bị phá quá nặng **(S19)**.

- **Bộ `Real-Text` (ảnh chụp mờ tự nhiên từ `RealSR` và `DRealSR`)** **(S18, S20)**:

| Thiết lập từ điển (Lexicon) | `DiffBIR` (`TESTR` F1) | `TeReDiff` (`TESTR` F1) | Mức vượt `DiffBIR` | Slide |
| --- | --- | --- | --- | --- |
| **None (không lexicon)** | `39.27` | **`49.39`** | **`+10.12`** | S20 |
| **Full lexicon** | `46.11` | **`56.45`** | **`+10.34`** | S20 |

Slide 20 còn chỉ ra một chi tiết rất đáng chú ý: khi không dùng lexicon, ảnh mờ gốc ban đầu vốn đã đạt **`47.08`** F1 với `TESTR`. Nói cách khác, **`DiffBIR` làm khả năng đọc *tụt xuống* `39.27` (`-7.81` điểm)** vì vẽ nhầm nét thành chữ khác, trong khi **`TeReDiff` cải thiện thực sự vượt lên `49.39` (`+2.31` so với ảnh gốc và `+10.12` so với DiffBIR)** **(S20)**.

- **Độ trung thực ảnh và đánh giá của con người (`SA-Text` & khảo sát)** **(S21)**:
  - **SSIM** (tương đồng cấu trúc, cao hơn là tốt hơn) tăng từ **`0.4965` → `0.5717`**.
  - **LPIPS** (khoảng cách tri giác, thấp hơn là tốt hơn) giảm từ **`0.3636` → `0.2828`**.
  - Khảo sát **21 người** trên `10` cặp ảnh (`5` mẫu `SA-Text` nặng + `5` mẫu `Real-Text`): **`98,5%`** chọn `TeReDiff` về **chất lượng chữ** và **`89,0%`** chọn `TeReDiff` về **chất lượng ảnh chung** so với `DiffBIR` **(S21)**.

### Đóng góp thực sự của từng cải tiến (Ablations trên SA-Text Level 2, S22)

1. **Huấn luyện chung giúp ích ngay cả khi *không* dùng prompt động:** tinh chỉnh cả hai nhánh ở Giai đoạn 3 kéo F1 phát hiện chữ từ **`59.99` → `67.50` (`+7.51`)** **(S22)**.
2. **Câu prompt tự nhiên tốt hơn gắn thẻ rời:** đặt các từ dự đoán vào một câu mô tả kéo F1 đọc chữ từ **`24.26` → `26.39` (`+2.13`)** **(S22)**.
3. **Bộ đọc nội bộ vs. `LLaVA` bên ngoài:** dùng `LLaVA` ở Giai đoạn 1 đạt `24.76` so với `26.39` của bộ đọc nội bộ ở Giai đoạn 3 (slide lưu ý có hai yếu tố cùng thay đổi là nguồn prompt và giai đoạn huấn luyện) **(S22)**.
4. **Dư địa cải tiến còn lớn:** nếu cấp sẵn **từ chuẩn thật (ground-truth words)** ở Giai đoạn 3, F1 tăng vọt lên **`33.31` (`+6.92` trên `26.39`)**, cho thấy cải thiện độ chính xác bộ đọc sớm vẫn mang lại tiềm năng lớn **(S22)**.

Trong ví dụ tổng kết (Slide 23), `TeReDiff` phục hồi chuẩn xác **`taxi Only`**, dù các chữ quá nhỏ và nền rối vẫn dễ gây lỗi — một tấm biển sắc nét vẫn có thể sai mặt chữ **(S23)**.

> [!note] Bổ sung (Supplementary) — kiểm chứng các chênh lệch số liệu và trọng số mất mát bằng Python
> Đoạn Python chuẩn dưới đây đối chiếu toàn bộ các hiệu số trên Slide 16 và 19–22 (SA-Text, Real-Text, độ tụt của DiffBIR dưới ảnh gốc mờ, ablation và trọng số $\lambda = 0.01$):
>
> ```python
> # Verify TeReDiff score deltas (S19-S22) and joint loss weighting (S16)
> sa_text = [("Mild", 25.51, 28.19), ("Moderate", 21.64, 26.39), ("Severe", 15.61, 19.92)]
> for lvl, db, tr in sa_text:
>     print(f"SA-Text {lvl:8s}: {tr:.2f} - {db:.2f} = {tr - db:+.2f}")
>
> for lex, db, tr in [("None", 39.27, 49.39), ("Full", 46.11, 56.45)]:
>     print(f"Real-Text ({lex:4s}): {tr:.2f} - {db:.2f} = {tr - db:+.2f}")
>
> lq_input = 47.08
> print(f"vs LQ raw input (47.08): DiffBIR={39.27 - lq_input:+.2f}, TeReDiff={49.39 - lq_input:+.2f}")
> print(f"Ablations (S22): joint_det={67.50 - 59.99:+.2f}, prompt={26.39 - 24.26:+.2f}, gt_room={33.31 - 26.39:+.2f}")
> print(f"Quality (S21): SSIM={0.5717 - 0.4965:+.4f}, LPIPS={0.2828 - 0.3636:+.4f}")
> print(f"Joint loss example (lam=0.01): {0.0840 + 0.01 * (0.52 + 1.18):.4f}")
> # SA-Text Mild    : 28.19 - 25.51 = +2.68
> # SA-Text Moderate: 26.39 - 21.64 = +4.75
> # SA-Text Severe  : 19.92 - 15.61 = +4.31
> # Real-Text (None): 49.39 - 39.27 = +10.12
> # Real-Text (Full): 56.45 - 46.11 = +10.34
> # vs LQ raw input (47.08): DiffBIR=-7.81, TeReDiff=+2.31
> # Ablations (S22): joint_det=+7.51, prompt=+2.13, gt_room=+6.92
> # Quality (S21): SSIM=+0.0752, LPIPS=-0.0808
> # Joint loss example (lam=0.01): 0.1010
> ```

## Những hiểu lầm thường gặp và các điểm cần phân biệt

- **Chữ sắc nét $\neq$ khôi phục đúng:** `DiffBIR` vẽ ra những con số sắc gọn (`126`) từ chữ mờ `taxi`, khiến điểm đọc OCR trên `Real-Text` tụt hẳn **`7.81` điểm dưới ảnh mờ chưa đụng tới** (`39.27` so với `47.08`) **(S2, S20, S23)**.
- **Ảnh đọc được mặt chữ chưa chắc làm ảnh đích tốt:** Giai đoạn 3 của `SA-Text` cố ý loại bỏ `Level 1` và `Level 2` dù VLM đọc đúng, vì huấn luyện trên ảnh đích bị mờ sẽ làm mạng học tạo nét nhòe **(S11)**.
- **Bộ đọc của TeReDiff không chạy ResNet-50 riêng:** `TESTR` dùng thẳng bản đồ đặc trưng đa tỷ lệ từ decoder của U-Net ($F \in \mathbb{R}^{9{,}472 \times 256}$), nhờ vậy gradient đọc chữ ở Giai đoạn 3 chỉnh sửa trực tiếp chính biểu diễn bên trong U-Net **(S15–S16)**.
- **Ngữ cảnh cảnh vật là con dao hai lưỡi:** bối cảnh xung quanh giúp đoán chữ mờ, nhưng biểu tượng xe buýt ngay trên chữ `taxi` dễ đánh lừa mô hình đoán thành `bus` **(S7, S23)**.
- **Khoảng cách tới prompt lý tưởng:** dù dùng prompt động ở Giai đoạn 3 (`26.39` F1), thay bằng từ chuẩn thật đạt tới `33.31` — chứng tỏ độ chính xác của bộ đọc ở bước trung gian vẫn là nút thắt cổ chai bên cạnh chữ quá nhỏ và nền nhiễu **(S22–S23)**.

## Tóm tắt

- **Khôi phục ảnh nhận thức văn bản (TAIR)** vừa làm rõ toàn bộ bức ảnh vừa bảo toàn đúng chính tả từng từ, tránh **ảo giác chữ–ảnh** như biến `taxi` thành `126` **(S2–S3)**.
- **SA-Text** (`105.330` vùng `512 x 512` từ `SA-1B`) đảm bảo dữ liệu sạch qua ba bước: phát hiện hai lượt để bắt chữ nhỏ, yêu cầu hai VLM (`Qwen2.5-VL` + `OVIS2`) đọc trùng khớp, và lọc giữ đúng ảnh rõ nét `Level 3` **(S8–S11)**.
- **TeReDiff** nối `SwinIR + ControlNet + SD 2.1 U-Net` với bộ đọc `TESTR` qua đặc trưng U-Net dùng chung ($F \in \mathbb{R}^{9{,}472 \times 256}$), huấn luyện ba giai đoạn ($L = L_{\text{diff}} + 0.01(L_{\text{enc}} + L_{\text{dec}})$) và cập nhật prompt động từ bước $t$ sang $t-1$ **(S14–S17)**.
- So với `DiffBIR`, TeReDiff vượt ở mọi mức độ `SA-Text` (`+2.68 / +4.75 / +4.31`), thắng **`+10.12` / `+10.34`** trên `Real-Text` (tránh tụt điểm dưới ảnh gốc mờ), cải thiện `SSIM`/`LPIPS` và đạt **98,5%** ưu tiên của người đánh giá về chất lượng chữ **(S19–S21)**.

## Câu hỏi ôn tập và câu hỏi vấn đáp có thể gặp

1. **Hiện tượng *ảo giác chữ–ảnh (text–image hallucination)* ở Slide 2 là gì, và vì sao cả siêu phân giải chữ cắt rời (`TSRN`, `TATT`, `DiffTSR`) lẫn khuếch tán toàn cảnh thông thường (`DiffBIR`) đều chưa giải quyết trọn vẹn bài toán TAIR?**
2. **Ở Slide 7, vì sao ngữ cảnh trong ảnh vừa giúp ích vừa có thể gây hại khi khôi phục chữ? Hãy lấy ví dụ biển báo giao thông trên slide.**
3. **Giải thích vì sao từng giai đoạn trong ba bước tạo bộ `SA-Text` (phát hiện hai lượt, đồng thuận `Qwen2.5-VL + OVIS2` và lọc độ nét `Level 3`) đều bắt buộc. Điều gì sẽ hỏng nếu bỏ Giai đoạn 1 hoặc Giai đoạn 3?**
4. **TeReDiff tránh dùng thêm mạng `ResNet-50` cho bộ đọc chữ bằng cách nào, và điều gì truyền ngược qua lớp đặc trưng chung ở Giai đoạn 3?**
5. **Lần theo ba giai đoạn huấn luyện của TeReDiff (`L = L_diff + 0.01(L_enc + L_dec)`). Vì sao không huấn luyện chung cả hai từ bước 0 với learning rate lớn ngay lập tức?**
6. **Giải thích vòng lặp suy luận động từ bước $t$ sang bước $t-1$ ở Slide 17 (`LOUIS VUITTON`). Vì sao bộ đọc vẫn có thể tự sửa kết quả qua các bước sau?**
7. **Trên bộ `Real-Text` không dùng lexicon (Slide 20), ảnh mờ gốc đạt `47.08`, `DiffBIR` đạt `39.27` còn `TeReDiff` đạt `49.39`. Vì sao `DiffBIR` còn *tệ hơn* cả ảnh mờ chưa phục hồi?**
8. **Nhìn vào bảng ablation ở Slide 22, khoảng cách giữa bộ đọc nội bộ (`26.39`) và từ chuẩn thật (`33.31`) cho thấy điều gì, và vì sao cần thận trọng khi so sánh `LLaVA` Giai đoạn 1 (`24.76`) với bộ đọc nội bộ Giai đoạn 3 (`26.39`)?**

> [!question]- Đáp án ngắn
> 1. **Ảo giác chữ–ảnh** là khi mô hình vẽ ra nét chữ rất sắc và tự nhiên nhưng ghép thành từ sai nghĩa (`taxi` → `126`) **(S2, S23)**. Siêu phân giải vùng chữ cắt rời thiếu manh mối từ toàn bộ mặt tiền hay cảnh nền (`TSRN`, `TATT`, `DiffTSR`, **S5**), trong khi khuếch tán toàn cảnh không dẫn hướng sẽ ưu tiên kết cấu đẹp mà bỏ qua mặt chữ (`DiffBIR`, **S3, S6**).
> 2. Cảnh vật xung quanh giúp thu hẹp phán đoán khi chữ bị nhòe, nhưng biểu tượng gây hiểu nhầm (như hình xe buýt đặt ngay trên ô chữ `taxi`) dễ khiến mô hình đoán nhầm thành `bus` **(S7)**.
> 3. Bỏ **Giai đoạn 1** sẽ sót các chữ nhỏ như số phòng `304` cạnh `305` **(S9)**; bỏ **Giai đoạn 2** để lọt nhãn đọc sai giữa hai VLM (`307` vs. `304`) **(S10)**; bỏ **Giai đoạn 3** khiến ảnh mờ `Level 1/2` (mà VLM vẫn đoán được chữ) trở thành ảnh đích huấn luyện, làm mô hình học tạo ra nét nhòe **(S11)**.
> 4. TeReDiff lấy thẳng **bốn bản đồ đặc trưng từ decoder của U-Net** ($F \in \mathbb{R}^{9{,}472 \times 256}$) đưa vào encoder deformable-attention của `TESTR` **(S15)**. Ở Giai đoạn 3 (`lr = 10^-5`), **gradient từ lỗi định vị và nhận dạng chữ** truyền ngược về U-Net để buộc U-Net giữ hình dáng chữ chuẩn xác **(S12, S16)**.
> 5. Giai đoạn 1 train `U-Net + ControlNet` (đóng băng bộ đọc); Giai đoạn 2 train `TESTR` với khớp Hungary (đóng băng bộ khôi phục); Giai đoạn 3 fine-tune cả hai với learning rate hạ từ $10^{-4} \rightarrow 10^{-5}$ và $\lambda = 0.01$ **(S16)**. Huấn luyện riêng trước giúp gradient nhiễu từ bộ đọc mới khởi tạo không phá hỏng đặc trưng khuếch tán ban đầu.
> 6. Tại bước $t$, `TESTR` đọc đặc trưng U-Net hiện tại (`LOUIS VUITTON`) và `Prompter` tạo prompt $p_{t-1}$ dẫn hướng khử nhiễu bước $t-1$ **(S17)**. Khi quá trình khử nhiễu làm rõ dần nét chữ qua các bước, biên chữ sắc hơn giúp `TESTR` sửa lại các ký tự nhận diện sai trước đó **(S17)**.
> 7. Bộ đọc OCR (`TESTR`) vốn đọc được tương đối nhiều chữ trên ảnh mờ gốc (`47.08` F1), còn `DiffBIR` lại bịa ra những nét sắc *nhưng sai mặt chữ* (`126`, `Oniy`), chủ động biến vùng chữ còn đoán được thành thông tin sai hoàn toàn rõ nét (`39.27`, kém gốc `-7.81` điểm) **(S2, S20, S23)**.
> 8. Cấp từ chuẩn thật kéo F1 tăng thêm `+6.92` (`26.39 -> 33.31`), cho thấy chất lượng dự đoán từ ở bước trung gian vẫn còn nhiều dư địa cải thiện **(S22)**. Phép so `LLaVA` Giai đoạn 1 (`24.76`) với bộ đọc nội bộ Giai đoạn 3 (`26.39`) thay đổi **cùng lúc hai yếu tố** (nguồn prompt và giai đoạn huấn luyện) nên không thể kết luận mức chênh `+1.63` đến riêng từ bộ tạo prompt **(S22)**.

## Tài liệu tham khảo

- Slide seminar: `Research on Text Recovery in Images Using Diffusion Models (TeReDiff)` (tài liệu giảng dạy nội bộ, slide 1–24; tài liệu môn học riêng tư, không công bố).
- Min et al. (2025). *TeReDiff: Text-Aware Image Restoration with Diffusion Models* (`arXiv:2506.09993v2`).
- Các công trình liên quan dẫn trên S5–S7 & S24: `TSRN` (Wang et al., 2020), `TATT` (Ma et al., 2022), `DiffTSR` (Zhang et al., 2024), `DiffBIR` (Lin et al., 2024), `TextSR` (Ye et al., 2025), `UniT` (Kim et al., 2025), `TADiSR` (Hu et al., 2025), `TiGeSR` (Luo et al., 2026), `Reading the Unreadable` (Lee et al., 2026) và `TGSR` (Hu et al., 2026).

Quay lại [[vi/Library/natural-language-processing/research-seminars/index|Natural Language Processing Seminar]] · [[vi/Library/natural-language-processing/index|Natural Language Processing]].
