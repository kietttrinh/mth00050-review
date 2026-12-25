# Bảng độ phức tạp

Ký hiệu: $n=|V|$, $m=|E|$, $|f^{\*}|$ là giá trị luồng cực đại, $h$ là chiều cao cây.

<span class="caption" id="table-A-1"><a class="caption-label" href="#table-A-1">Bảng A-1</a>: Độ phức tạp của các thuật toán</span>

| Thuật toán | Thời gian | Ghi chú |
| --- | --- | --- |
| BFS, DFS | $O(n+m)$ | ma trận kề: $O(n^{2})$ |
| Dijkstra | $O(n^{2})$ hoặc $O\bigl((n+m)\log n\bigr)$ | mọi $w\ge0$ |
| Bellman–Ford | $O(nm)$ | phát hiện chu trình âm |
| Floyd–Warshall | $O(n^{3})$, bộ nhớ $O(n^{2})$ | mọi cặp đỉnh |
| Prim | $O(n^{2})$ hoặc $O(m\log n)$ | mảng cho đồ thị dày, heap cho đồ thị thưa |
| Kruskal | $O(m\log m)$ | sắp xếp chiếm phần lớn |
| Union–Find | $O(\alpha(n))$ mỗi thao tác | nén đường đi và hợp theo hạng |
| Fleury | $O(m^{2})$ | kiểm tra cầu ở mỗi bước |
| Hierholzer | $O(m)$ |  |
| TSP vét cạn | $O(n!)$ |  |
| Held–Karp | $O(2^{n}n^{2})$ | bộ nhớ $O(2^{n}n)$ |
| Ford–Fulkerson | $O(m\\,\|f^{\*}\|)$ | sức chứa nguyên |
| Edmonds–Karp | $O(nm^{2})$ | không phụ thuộc giá trị sức chứa |
| BST: tìm, chèn, xóa | $O(h)$ | $O(\log n)$ khi cân bằng; $O(n)$ khi suy biến |
| Heap: push, pop | $O(\log n)$ | dựng heap $O(n)$ |

## Cách ước lượng nhanh

- Đếm số lần mỗi đỉnh và mỗi cạnh được xử lý; nhân với chi phí mỗi lần xử lý.
- Phép chọn phần tử nhỏ nhất bằng quét mảng tốn $O(n)$; bằng heap tốn $O(\log n)$. Đồ thị dày ($m\approx n^{2}$) thường làm bản mảng không thua bản heap.
- Vòng lặp kép trên các đỉnh cho $n^{2}$; ba vòng lồng nhau cho $n^{3}$ (Floyd–Warshall).
- Trên đồ thị đầy đủ $K_n$ có $m=\dfrac{n(n-1)}{2}$ nên $m^{2}\sim n^{4}/4$ và $m\log m\sim n^{2}\log n$.
