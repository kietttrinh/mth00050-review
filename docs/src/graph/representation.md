# Đồ thị và cách biểu diễn

## Định nghĩa

Một **đồ thị** (graph) $G=(V,E)$ gồm một tập hữu hạn các **đỉnh** (vertex) $V=\\{v_1,\dots,v_n\\}$ và một tập các **cạnh** (edge) $E=\\{e_1,\dots,e_m\\}$. Có hai loại cạnh.

- **Vô hướng** (undirected): mỗi cạnh là một tập $\\{A,B\\}$; thứ tự hai đầu mút không quan trọng.
- **Có hướng** (directed): mỗi cạnh là một cặp có thứ tự $(A,B)$, khác với $(B,A)$. Đỉnh $A$ gọi là đỉnh đầu và đỉnh $B$ gọi là đỉnh đuôi; cạnh có hướng còn được gọi là cung.

Hai cạnh có cùng cặp đầu mút gọi là **song song**; cạnh có hai đầu mút trùng nhau gọi là **khuyên** (loop). Đồ thị không có cạnh song song và không có khuyên gọi là **đồ thị đơn**. Khi mỗi cạnh $e$ mang thêm một số thực $w(e)$ ta được **đồ thị có trọng số**.

## Ba cách biểu diễn

- **Danh sách kề** (adjacency list): với mỗi đỉnh $u$, lưu danh sách các đỉnh kề với $u$.
- **Ma trận kề** (adjacency matrix): ma trận vuông $M$ cấp $n$ với $M_{ij}$ là số cạnh đi từ $x_i$ đến $x_j$; với đồ thị đơn các phần tử chỉ nhận giá trị $0$ hoặc $1$.
- **Danh sách cạnh** (edge list): danh sách các cặp $(u,v)$, kèm trọng số nếu có.

<span class="caption" id="table-1-1"><a class="caption-label" href="#table-1-1">Bảng 1-1</a>: So sánh ba cách biểu diễn đồ thị</span>

| Biểu diễn | Bộ nhớ | Kiểm tra cạnh $uv$ | Liệt kê láng giềng của $u$ |
| --- | --- | --- | --- |
| Danh sách kề | $O(n+m)$ | $O(\deg u)$ | $O(\deg u)$ |
| Ma trận kề | $O(n^2)$ | $O(1)$ | $O(n)$ |
| Danh sách cạnh | $O(m)$ | $O(m)$ | $O(m)$ |

Đồ thị thưa ($m\ll n^2$) nên dùng danh sách kề, vì phần lớn thuật toán duyệt chỉ cần liệt kê láng giềng. Đồ thị dày, hoặc bài toán cần tra cạnh liên tục (Floyd–Warshall), phù hợp với ma trận kề. Kruskal chỉ cần danh sách cạnh vì nó sắp xếp toàn bộ cạnh theo trọng số.

Ma trận kề còn có một tính chất đại số: phần tử $(M^k)\_{ij}$ bằng số cách đi (walk) độ dài $k$ từ $x_i$ đến $x_j$ (xem [mục 1.1](paths-connectivity.md)).

## Phòng thí nghiệm đồ thị

Công cụ dưới đây nhận danh sách cạnh và in ra mọi biểu diễn, bậc của từng đỉnh và lũy thừa ma trận kề. Dữ liệu mẫu là ví dụ Euler gồm $9$ cạnh đã dùng trên lớp, trong đó có hai cạnh song song $DH$.

<div class="tool" id="lab">
<div class="pt-head">Danh sách cạnh, mỗi dòng một cạnh $u\ v$</div>
<div class="row lab-top">
<div class="lab-ctl">
<textarea aria-label="Danh sách cạnh" id="lab-in" spellcheck="false">A B
B C
C A
C D
C H
D G
G H
D H
D H</textarea>
<label><input id="lab-dir" type="checkbox"/> Có hướng ($u \to v$)</label>
<label>Lũy thừa $k$: <input id="lab-k" max="8" min="1" style="width:64px" type="number" value="2"/></label>
<button class="vz-btn" id="lab-go" type="button">Tính lại</button>
</div>
<div class="lab-graph" id="lab-graph"></div>
</div>
<div class="out" id="lab-out"></div>
<p class="tiny">Với đồ thị vô hướng, khuyên đóng góp $1$ vào đường chéo ma trận kề và $2$ vào bậc.</p>
</div>

## Cài đặt

Đề thi cho đỉnh là chuỗi hoặc số bất kỳ, nên mọi biểu diễn dưới đây dùng dict với đỉnh là khóa. Khi cần ma trận, ta đánh số tạm các đỉnh bằng `enumerate` rồi ánh xạ ngược lại.

<figure class="listing" id="listing-1-1"><pre><code data-code="repr"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-1-1">Đoạn mã 1-1</a>: Chuyển đổi giữa các biểu diễn, bậc, lũy thừa ma trận và kiểm tra hai phía</span></figcaption></figure>

<figure class="fig trace demo" data-trace="edges_to_adj,adj_to_edges,to_matrix,from_matrix,degrees,handshake_ok,mat_mul,count_walks,is_bipartite"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 1-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - `edges_to_adj` thêm cả hai chiều cho cạnh vô hướng; khuyên $u=v$ xuất hiện hai lần trong `adj[u]` nên đóng góp $2$ vào bậc, khớp với quy ước ở trên.
> - `to_matrix` dùng `+=` thay cho `= 1` để đếm đúng cạnh song song.
> - `count_walks` dùng lũy thừa nhanh (bình phương liên tiếp), tốn $O(n^3\log k)$ thay vì $O(kn^3)$ của cách nhân từng bước.

<div class="jumps" data-ex="ex-repr"></div>
