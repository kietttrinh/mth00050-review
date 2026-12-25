# Bài tập cài đặt

Chín bài dưới đây mô phỏng dạng bài cài đặt: cho một đồ thị bằng dict, yêu cầu viết một hàm. Mỗi bài nêu chữ ký hàm, đầu vào, đầu ra và một ca kiểm thử nhỏ. Sách không đưa lời giải; hãy tự cài đặt từ chương tương ứng, sau đó chạy ca thử và các ca biên (đồ thị rỗng, một đỉnh, không liên thông).

> **Cách làm**
>
> 1. Viết lời giải không xem lại mã mẫu, ghi độ phức tạp ngay dưới hàm.
> 2. Tự viết thêm ít nhất ba ca thử, trong đó có một ca biên.
> 3. So sánh với kết quả của bản trong sách, hoặc với một thuật toán khác cùng giải bài (ví dụ Kruskal đối chiếu Prim).

## Bài 1. Đường đi ít cạnh nhất

`shortest_hops(graph, s, t)` trả về danh sách đỉnh của một đường đi từ `s` đến `t` có ít cạnh nhất, hoặc `None` nếu không có. Đồ thị là dict danh sách kề, không trọng số.

```python
g = {'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': []}
shortest_hops(g, 'A', 'D')
# ['A', 'B', 'D'] or ['A', 'C', 'D']
```

Tham khảo: [BFS](../graph/bfs-dfs.md), truy vết bằng bảng cha.

## Bài 2. Số thành phần liên thông và phát hiện chu trình

`components(graph)` trả về danh sách các tập đỉnh, mỗi tập là một thành phần liên thông của đồ thị vô hướng; `has_cycle(graph)` trả về `True` nếu đồ thị vô hướng có chu trình.

```python
g = {1: [2], 2: [1, 3], 3: [2], 4: [5], 5: [4]}
components(g)
# [{1, 2, 3}, {4, 5}]
has_cycle(g)
# False
```

Tham khảo: [DFS](../graph/bfs-dfs.md), [liên thông](../graph/paths-connectivity.md). Chú ý: cạnh song song là chu trình độ dài $2$.

## Bài 3. Đường đi ngắn nhất từ một nguồn

`dist_from(graph, s)` với `graph[u] = [(v, w), ...]` và mọi $w\ge0$ trả về dict khoảng cách; đỉnh không tới được có giá trị `None`.

```python
g = {'A': [('B', 5), ('C', 2)], 'B': [('D', 1)], 'C': [('B', 1), ('D', 7)], 'D': [], 'E': []}
dist_from(g, 'A')
# {'A': 0, 'B': 3, 'C': 2, 'D': 4, 'E': None}
```

Tham khảo: [Dijkstra](../graph/dijkstra.md).

## Bài 4. Cây khung nhỏ nhất bằng Kruskal

`mst_kruskal(n, edges)` với đỉnh đánh số từ $0$ đến $n-1$ và `edges = [(u, v, w), ...]` trả về cặp `(tổng, danh_sách_cạnh)`, hoặc `None` nếu đồ thị không liên thông.

```python
mst_kruskal(4, [(0, 1, 1), (1, 2, 2), (0, 2, 3), (2, 3, 4)])
# (7, [(0, 1, 1), (1, 2, 2), (2, 3, 4)])
```

Tham khảo: [Kruskal](../tree/kruskal.md) và [Union–Find](../tree/union-find.md).

## Bài 5. Cây khung nhỏ nhất bằng Prim

`mst_prim(graph, s)` cùng yêu cầu như bài 4 nhưng nhận danh sách kề có trọng số của đồ thị vô hướng. Hai hàm phải cho cùng tổng trên mọi đồ thị liên thông.

Tham khảo: [Prim](../tree/prim.md).

## Bài 6. Đường đi Euler

`euler_trail(edges)` với `edges` là danh sách cạnh vô hướng (có thể có cạnh song song) trả về một dãy đỉnh đi qua mọi cạnh đúng một lần, hoặc `None` nếu không tồn tại.

```python
euler_trail([('A', 'B'), ('B', 'C'), ('C', 'A')])
# ['A', 'B', 'C', 'A'] or any valid rotation
euler_trail([('A', 'B'), ('C', 'D')])
# None (disconnected)
```

Tham khảo: [điều kiện Euler](../graph/euler.md), [Hierholzer](../graph/hierholzer.md), [Fleury](../graph/fleury.md).

## Bài 7. Luồng cực đại và lát cắt

`max_flow_value(capacity, s, t)` trả về giá trị luồng cực đại; `min_cut_edges(capacity, s, t)` trả về tập cung của một lát cắt cực tiểu.

```python
cap = {'s': {'a': 3, 'b': 2}, 'a': {'t': 2}, 'b': {'t': 3}, 't': {}}
max_flow_value(cap, 's', 't')
# 4
min_cut_edges(cap, 's', 't')
# {('s', 'b'), ('a', 't')}  (total capacity = 4)
```

Tham khảo: [Edmonds–Karp](../network/edmonds-karp.md), [lát cắt cực tiểu](../network/min-cut-modeling.md).

## Bài 8. Ghép cặp cực đại

`match_count(left, right, edges)` trả về số cặp lớn nhất trong đồ thị hai phía bằng cách quy về luồng.

```python
match_count(['x', 'y'], [1, 2], [('x', 1), ('x', 2), ('y', 1)])
# 2
```

Tham khảo: [mô hình hóa](../network/min-cut-modeling.md).

## Bài 9. Cải thiện thuật toán

Cho đoạn mã Dijkstra dùng `list` để chọn đỉnh có nhãn nhỏ nhất ở mỗi vòng. Hãy (a) xác định độ phức tạp, (b) thay bằng heap, (c) giải thích điều gì thay đổi nếu đồ thị dày với $m\approx n^{2}$. Gợi ý: so sánh $O(n^{2})$ với $O(m\log n)$.

> **Lưu ý**
>
> Sách không bao gồm lời giải của các bài kiểm tra được chấm điểm. Chín bài trên được viết riêng để luyện tập; đừng đối chiếu chúng với đề thật của môn học.
