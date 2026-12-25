# Bậc, đường đi và liên thông

## Bậc và bổ đề bắt tay

Trong đồ thị vô hướng, **bậc** $\deg(v)$ của đỉnh $v$ là số cạnh chứa $v$, trong đó mỗi khuyên được tính $2$. Trong đồ thị có hướng, $d^{+}(v)$ là số cạnh có $v$ làm đỉnh đầu và $d^{-}(v)$ là số cạnh có $v$ làm đỉnh đuôi; ký hiệu trên bảng là $d_{\text{out}}=d^{+}$ và $d_{\text{in}}=d^{-}$.

> **Bổ đề bắt tay**
>
> $$\sum_{v\in V}\deg(v)=2m\quad(\text{vô hướng}),\qquad \sum_{v\in V}d^{+}(v)=\sum_{v\in V}d^{-}(v)=m\quad(\text{có hướng}).$$

Lý do: mỗi cạnh vô hướng có hai đầu mút nên bị đếm hai lần trong tổng bậc; mỗi cạnh có hướng đóng góp đúng $1$ vào tổng $d^{+}$ và đúng $1$ vào tổng $d^{-}$. Hệ quả: tổng bậc luôn chẵn, do đó **số đỉnh bậc lẻ luôn chẵn**. Hệ quả này là nền tảng của điều kiện Euler ở [Chương 4](euler.md).

## Walk, trail, path, circuit, cycle

Một **cách đi** (walk) là dãy đỉnh và cạnh xen kẽ $v_0,e_1,v_1,\dots,e_k,v_k$ trong đó $e_i$ nối $v_{i-1}$ với $v_i$; $k$ là độ dài. Các loại đường đi chuyên biệt được phân biệt theo việc cho phép lặp cạnh, lặp đỉnh và yêu cầu đóng hay không.

<span class="caption" id="table-1-2"><a class="caption-label" href="#table-1-2">Bảng 1-2</a>: Phân loại walk, trail, path, circuit và cycle</span>

| Loại | Lặp cạnh | Lặp đỉnh | Đóng ($v_0=v_k$) | Cần $\ge1$ cạnh |
| --- | --- | --- | --- | --- |
| Walk (cách đi) | được | được | tùy ý | không |
| Trail | không | được | tùy ý | không |
| Path (đường đi đơn) | không | không | không (trừ độ dài $0$) | không |
| Circuit (chu trình) | không | được | bắt buộc | có |
| Cycle (chu trình đơn) | không | không (trừ đỉnh đầu bằng đỉnh cuối) | bắt buộc | có |

> **Cần phân biệt khi làm bài**
>
> Bảng trên bảng chỉ có bốn dòng và gộp circuit với cycle. Trong slide, “cách đi” là walk, “đường đi” là cách đi có các cạnh phân biệt (tức trail), và “chu trình” là đường đi đóng (tức circuit). Khi đề dùng từ “đường đi”, cần xác định nghĩa đang dùng và ghi rõ quy ước trong bài làm.

## Liên thông

Đồ thị vô hướng $G$ là **liên thông** (connected) nếu với mọi cặp đỉnh $u,v\in V$ tồn tại đường đi từ $u$ đến $v$. Quan hệ “tồn tại đường đi” là quan hệ tương đương; các lớp tương đương là các **thành phần liên thông**. Đồ thị liên thông có đúng một thành phần. Số thành phần liên thông có thể tính bằng cách chạy BFS hoặc DFS từ mỗi đỉnh chưa thăm (xem [Chương 2](bfs-dfs.md)), trong thời gian $O(n+m)$.

## Đếm cách đi bằng lũy thừa ma trận

Gọi $A$ là ma trận kề. Ta có
$$(A^{2})\_{ij}=\sum_{k=1}^{n}A_{ik}A_{kj}.$$
Mỗi số hạng $A_{ik}A_{kj}$ khác không khi và chỉ khi có cạnh $i\to k$ và $k\to j$; do đó tổng đếm số cách đi độ dài $2$ từ $i$ đến $j$ theo đỉnh trung gian $k$. Bằng quy nạp theo $k$, $(A^{k})\_{ij}$ là số cách đi độ dài $k$ từ $i$ đến $j$. Nếu tính bằng lũy thừa nhanh thì chi phí là $O(n^{3}\log k)$.

> **Ví dụ**
>
> Đồ thị có ba đỉnh $1,2,3$ và các cạnh vô hướng $12$, $23$. Ma trận kề và bình phương của nó là
> $$A=\begin{pmatrix}0&1&0\\\1&0&1\\\0&1&0\end{pmatrix},\qquad A^{2}=\begin{pmatrix}1&0&1\\\0&2&0\\\1&0&1\end{pmatrix}.$$
> Phần tử $(A^2)\_{22}=2$ đếm hai cách đi độ dài $2$ từ đỉnh $2$ về chính nó: $2\to1\to2$ và $2\to3\to2$.

Hàm `count_walks` trong [Đoạn mã 1-1](representation.md) cài đặt phép tính này.

<div class="jumps" data-ex="ex-repr"></div>
