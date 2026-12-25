# Đường đi ngắn nhất

## Bài toán

Cho đồ thị có hướng $G=(V,E)$ với hàm trọng số $w:E\to\mathbb{R}$. **Trọng số của một đường đi** $p=\langle v_0,v_1,\dots,v_k\rangle$ là tổng $w(p)=\sum_{i=1}^{k}w(v_{i-1},v_i)$. **Khoảng cách ngắn nhất** từ $s$ đến $v$ là
$$\delta(s,v)=\min\\{\\,w(p): p\text{ là đường đi từ }s\text{ đến }v\\,\\},$$
và bằng $+\infty$ nếu $v$ không tới được từ $s$. Nếu có chu trình âm tới được từ $s$ thì có thể giảm trọng số một cách vô hạn bằng cách đi vòng, và $\delta(s,v)=-\infty$ với các đỉnh $v$ tới được từ chu trình đó.

Với đồ thị vô hướng, mỗi cạnh được thay bằng hai cung ngược chiều cùng trọng số; do đó một cạnh vô hướng âm lập tức tạo ra chu trình âm.

## Hai tính chất nền tảng

- **Cấu trúc con tối ưu.** Mọi đoạn con của một đường đi ngắn nhất cũng là đường đi ngắn nhất giữa hai đầu mút của nó.
- **Bất đẳng thức tam giác.** Với mọi cung $(u,v)\in E$: $\delta(s,v)\le\delta(s,u)+w(u,v)$.

Cả ba thuật toán của chương này duy trì một ước lượng $d[v]\ge\delta(s,v)$ và liên tục áp dụng phép **nới lỏng** (relaxation) trên các cung:
$$d[v]\leftarrow\min\bigl(d[v],\ d[u]+w(u,v)\bigr).$$
Chúng khác nhau ở thứ tự nới lỏng, và thứ tự đó quyết định điều kiện áp dụng và độ phức tạp.

## So sánh các thuật toán

<span class="caption" id="table-3-1"><a class="caption-label" href="#table-3-1">Bảng 3-1</a>: So sánh các thuật toán đường đi ngắn nhất</span>

| Thuật toán | Trọng số | Cạnh âm | Chu trình âm | Loại bài toán | Thời gian |
| --- | --- | --- | --- | --- | --- |
| BFS | không | không | không | một nguồn | $O(n+m)$ |
| Dijkstra | có | không | không | một nguồn | $O(n^2)$ hoặc $O((n+m)\log n)$ |
| Bellman–Ford | có | có | phát hiện được | một nguồn | $O(nm)$ |
| Floyd–Warshall | có | có | phát hiện được | mọi cặp đỉnh | $O(n^3)$ |

> **Chưa xác nhận**
>
> Trên bảng, các ô “loại đường đi” của Dijkstra và Bellman–Ford để trống, và có một đường cong từ $A$ đến $D$ ghi “DFS”. Sách hiểu các ô trống là “một nguồn” như BFS, và hình đường cong là ví dụ DFS chỉ tìm được một đường đi chứ không đảm bảo ngắn nhất.

## Chọn thuật toán

Câu hỏi lựa chọn thuật toán xuất hiện thường xuyên trong phần trắc nghiệm. Công cụ dưới đây áp dụng đúng bảng trên.

<div class="tool"><h4>Chọn thuật toán đường đi ngắn nhất</h4>
<div class="row">
<label>Trọng số: <select id="ch-w"><option selected="" value="yes">Có trọng số</option><option value="no">Không (hoặc mọi cạnh bằng nhau)</option></select></label>
<label>Cạnh âm: <select id="ch-neg"><option selected="" value="no">Không có</option><option value="yes">Có</option></select></label>
<label>Cần: <select id="ch-scope"><option selected="" value="one">Từ một nguồn</option><option value="all">Mọi cặp đỉnh</option></select></label>
</div>
<div class="verdict" id="ch-out"></div>
</div>

## Nội dung các mục tiếp theo

- [3.1 Dijkstra](dijkstra.md): một nguồn, trọng số không âm; thuật toán tham lam dùng hàng đợi ưu tiên.
- [3.2 Bellman–Ford](bellman-ford.md): một nguồn, cho phép trọng số âm và phát hiện chu trình âm.
- [3.3 Floyd–Warshall](floyd-warshall.md): mọi cặp đỉnh, quy hoạch động trên tập đỉnh trung gian.

<div class="jumps" data-ex="ex-dijkstra ex-bf ex-fw"></div>
