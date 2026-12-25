# Chu trình Hamilton và TSP

## Định nghĩa và độ khó

Một **đường đi Hamilton** là đường đi đơn qua mọi **đỉnh** đúng một lần; **chu trình Hamilton** là đường đi Hamilton quay về đỉnh xuất phát. (Bảng trên lớp viết “trail”, nhưng tên chuẩn là đường đi Hamilton, tức path.) Khác với bài toán Euler, bài toán Hamilton không có điều kiện bậc đơn giản nào vừa cần vừa đủ; bài toán quyết định tương ứng là $\mathrm{NP}$-đầy đủ.

> **Định lý Ore (điều kiện đủ)**
>
> Cho $G$ là đồ thị đơn, vô hướng, với $n\ge3$ đỉnh. Nếu với mọi cặp đỉnh không kề nhau $X,Y$ ta có $\deg X+\deg Y\ge n$, thì $G$ có chu trình Hamilton.

Điều kiện Ore chỉ là điều kiện đủ. Đồ thị vòng $C_6$ có chu trình Hamilton nhưng hai đỉnh không kề nhau có $\deg X+\deg Y=4<6=n$, nên không thỏa điều kiện Ore.

## Bài toán người bán hàng (TSP)

Cho đồ thị đầy đủ có trọng số, bài toán TSP yêu cầu tìm chu trình Hamilton có tổng trọng số nhỏ nhất. Nếu cố định điểm xuất phát thì có $(n-1)!$ tour; mỗi chu trình được đếm hai lần (hai chiều ngược nhau), nên có $\dfrac{(n-1)!}{2}$ chu trình phân biệt.

### Ví dụ trên lớp: $K_4$

Các cạnh $AB=20$, $BC=15$, $CD=30$, $DA=20$ và hai đường chéo $AC$, $BD$ có trọng số $25$ và $40$. Xuất phát từ $A$ có $(4-1)!=6$ tour.

<span class="caption" id="table-5-1"><a class="caption-label" href="#table-5-1">Bảng 5-1</a>: Các tour của $K_4$ xuất phát từ $A$</span>

| Tour từ $A$ | Chi phí | Tour từ $A$ | Chi phí |
| --- | ---: | --- | ---: |
| $ABCDA$ | $20+15+30+20=85$ | $ADCBA$ | $20+30+15+20=85$ |
| $ADBCA$ | $20+40+15+25=100$ | $ACBDA$ | $25+15+40+20=100$ |
| $ABDCA$ | $20+40+30+25=115$ | $ACDBA$ | $25+30+40+20=115$ |

Chi phí tối ưu là $85$, đạt bởi hai tour ngược chiều nhau (cùng một chu trình); số chu trình phân biệt là $\dfrac{3!}{2}=3$. Kết quả không phụ thuộc việc đường chéo nào có trọng số $25$ hay $40$, vì mỗi tour hoặc dùng cả hai đường chéo, hoặc không dùng đường chéo nào.

## Cải thiện bằng quy hoạch động bitmask (Held–Karp)

Chi phí còn lại chỉ phụ thuộc vào **tập đỉnh đã thăm** và **đỉnh đang đứng**, không phụ thuộc thứ tự đã đi. Gọi $dp[S][u]$ là chi phí nhỏ nhất của đường đi xuất phát từ đỉnh $0$, đã thăm đúng tập $S$ và hiện ở $u\in S$. Khi đó
$$dp\bigl[S\cup\\{v\\}\bigr][v]=\min_{u\in S}\Bigl(dp[S][u]+w(u,v)\Bigr),\qquad v\notin S,$$
với $dp[\\{0\\}][0]=0$, và đáp án là $\min_{u}\bigl(dp[V][u]+w(u,0)\bigr)$.

> **Độ phức tạp**
>
> Có $2^{n}\cdot n$ trạng thái, mỗi trạng thái thử tối đa $n$ đỉnh kế tiếp, nên thời gian là $O(2^{n}n^{2})$ so với $O(n!)$ của vét cạn; bộ nhớ $O(2^{n}n)$. Mức tiết kiệm đáng kể nhưng vẫn là hàm mũ.

<div class="tool"><h4>So sánh vét cạn và Held–Karp</h4>
<label>Số đỉnh $n$: <input id="tsp-n" max="25" min="4" type="range" value="12"/> <b id="tsp-nv">12</b></label>
<div id="tsp-out"></div>
</div>

## Cài đặt

<figure class="listing" id="listing-5-1"><pre><code data-code="ham"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-5-1">Đoạn mã 5-1</a>: TSP vét cạn, Held–Karp, quay lui tìm chu trình Hamilton và điều kiện Ore</span></figcaption></figure>

<figure class="fig trace demo" data-trace="tsp_brute,held_karp,hamilton_cycle,ore_condition"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 5-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Lỗi thường gặp**
>
> - Nhầm đường đi Hamilton (qua mọi đỉnh) với đường đi Euler (qua mọi cạnh).
> - Chu trình Hamilton phải quay về đỉnh xuất phát; đường đi Hamilton thì không.
> - Khi cài đặt bitmask, đỉnh xuất phát chỉ được khởi tạo một lần ở $dp[\\{0\\}][0]$.

<div class="jumps" data-ex="ex-ham"></div>
