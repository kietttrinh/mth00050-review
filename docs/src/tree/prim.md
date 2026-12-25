# Prim

## Ý tưởng

Prim nuôi một cây từ một đỉnh xuất phát $s$. Gọi $CV$ là tập đỉnh đã thuộc cây và $CE$ là tập cạnh đã chọn (ở bước 2 trên bảng ghi $CE$ là đỉnh và $CV$ là cạnh, nhưng bước 3 lại dùng $u\in CV$ và thêm $v$ vào $CV$; vì vậy sách dùng cách gọi này).

> **Prim$(G,s)$**
>
> 1. $CV\leftarrow\\{s\\}$; $CE\leftarrow\varnothing$.
> 2. Lặp $n-1$ lần: chọn cạnh $e=(u,v)$ có trọng số nhỏ nhất với $u\in CV$ và $v\in V\setminus CV$.
> 3. Thêm $e$ vào $CE$ và thêm $v$ vào $CV$.

<figure class="fig trace" data-trace="prim" id="figure-7-2"><figcaption><span class="caption"><a class="caption-label" href="#figure-7-2">Hình 7-2</a>: Theo dõi <code>prim</code> trên đồ thị mười đỉnh, xuất phát từ $A$</span></figcaption></figure>

## Trace trên đồ thị ví dụ

Xuất phát từ $A$; số trong ngoặc là trọng số. Cột “cạnh ứng viên” gồm các cạnh có một đầu trong $CV$ và một đầu ngoài $CV$.

<span class="caption" id="table-7-2"><a class="caption-label" href="#table-7-2">Bảng 7-2</a>: Các bước của Prim trên đồ thị ví dụ</span>

| Bước | Cạnh ứng viên | Chọn | $CV$ sau bước |
| --- | --- | --- | --- |
| 1 | $AC(2),\ AD(4),\ AB(5)$ | $AC(2)$ | $A,C$ |
| 2 | $CD(3),\ AD(4),\ AB(5)$ | $CD(3)$ | thêm $D$ |
| 3 | $DB(3),\ AB(5),\ DJ(5),\ DE(7)$ | $DB(3)$ | thêm $B$ |
| 4 | $BJ(2),\ DJ(5),\ DE(7)$ | $BJ(2)$ | thêm $J$ |
| 5 | $JE(2),\ JH(3),\ JI(4),\ DE(7)$ | $JE(2)$ | thêm $E$ |
| 6 | $JH(3),\ JI(4),\ EF(7),\ EH(8)$ | $JH(3)$ | thêm $H$ |
| 7 | $JI(4),\ HF(5),\ HG(6),\ HI(7),\ EF(7)$ | $JI(4)$ | thêm $I$ |
| 8 | $HF(5),\ HG(6),\ EF(7)$ | $HF(5)$ | thêm $F$ |
| 9 | $FG(5),\ HG(6)$ | $FG(5)$ | thêm $G$ |

Tổng trọng số: $2+3+3+2+2+3+4+5+5=29$.

## Phân tích

> **Độ phức tạp**
>
> - **Bản mảng.** Lưu với mỗi đỉnh ngoài cây khoảng cách tới cây; $n$ lần chọn đỉnh gần nhất, mỗi lần quét $O(n)$, tổng $O(n^2)$. Phù hợp với đồ thị dày.
> - **Bản heap.** Mỗi cạnh đẩy tối đa một bản ghi vào heap; thời gian $O(m\log n)$. Phù hợp với đồ thị thưa.

> **Điểm giống Dijkstra**
>
> Prim và Dijkstra có cùng khung cài đặt (heap chứa các đỉnh ứng viên, lấy ra đỉnh nhỏ nhất, cập nhật láng giềng). Khác biệt duy nhất là khóa: Dijkstra dùng $d[u]+w(u,v)$ (độ dài đường đi từ nguồn), còn Prim chỉ dùng $w(u,v)$ (cạnh nối với cây).

## Cài đặt

<figure class="listing" id="listing-7-1"><pre><code data-code="prim"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-7-1">Đoạn mã 7-1</a>: Prim bằng heap</span></figcaption></figure>

> **Giải thích mã**
>
> - Heap chứa `(trọng_số, bộ_đếm, đỉnh, cha)`; một đỉnh có thể được đẩy nhiều lần, và bản ghi cũ bị bỏ qua nhờ điều kiện `if u in seen` khi lấy ra.
> - Vòng lặp dừng khi `len(seen) == len(graph)`; nếu hàng đợi cạn trước đó thì đồ thị không liên thông và `tree` có ít hơn $n-1$ cạnh.
> - Đồ thị vô hướng phải ghi mỗi cạnh hai lần trong danh sách kề.

> **Lỗi thường gặp**
>
> - Chọn cạnh nhẹ nhất toàn đồ thị thay vì cạnh nhẹ nhất *nối cây với ngoài cây* (đó là Kruskal).
> - Cộng dồn khoảng cách như Dijkstra thay vì chỉ dùng trọng số cạnh.
> - Khi nhiều cạnh cùng trọng số, kết quả có thể khác nhau nhưng tổng không đổi; nếu đề yêu cầu một cây cụ thể, cần quy ước phá hòa (ví dụ theo thứ tự từ điển của đỉnh).

<div class="quiz" data-bank="prim"></div>

<div class="jumps" data-ex="ex-mst"></div>
