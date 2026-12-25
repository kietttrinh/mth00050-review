# Tổng hợp các thuật toán thực hành

Chương này gom chín thuật toán của nhóm thực hành vào một bảng so sánh, rồi nêu những điều kiện và lỗi cài đặt cần kiểm tra trước khi nộp bài. Mỗi dòng dẫn về chương có phần giải thích đầy đủ.

## Bảng tóm tắt

<span class="caption" id="table-9-1"><a class="caption-label" href="#table-9-1">Bảng 9-1</a>: Tóm tắt các thuật toán</span>

| Thuật toán | Bài toán | Điều kiện áp dụng | Cấu trúc dữ liệu | Thời gian |
| --- | --- | --- | --- | --- |
| [BFS](../graph/bfs-dfs.md) | đường đi ít cạnh nhất, duyệt theo mức | đồ thị không trọng số | hàng đợi (`deque`) | $O(n+m)$ |
| [DFS](../graph/bfs-dfs.md) | thành phần liên thông, chu trình, thứ tự duyệt | mọi đồ thị | ngăn xếp hoặc đệ quy | $O(n+m)$ |
| [Hierholzer](../graph/hierholzer.md) | đường đi và chu trình Euler | liên thông và điều kiện bậc | ngăn xếp, con trỏ kề | $O(m)$ |
| [Fleury](../graph/fleury.md) | đường đi và chu trình Euler | như Hierholzer | danh sách cạnh, kiểm tra cầu | $O(m^{2})$ |
| [Dijkstra](../graph/dijkstra.md) | đường ngắn nhất từ một nguồn | mọi trọng số $\ge0$ | min-heap | $O((n+m)\log n)$; bản mảng $O(n^{2})$ |
| [Prim](../tree/prim.md) | cây khung nhỏ nhất | vô hướng, liên thông | min-heap | $O(m\log n)$; bản mảng $O(n^{2})$ |
| [Kruskal](../tree/kruskal.md) | cây khung nhỏ nhất | vô hướng | sắp xếp cạnh, Union–Find | $O(m\log m)$ |
| [Ford–Fulkerson](../network/ford-fulkerson.md) | luồng cực đại | sức chứa không âm | đồ thị thặng dư, DFS | $O(m\\,\|f^{\*}\|)$ |
| [Edmonds–Karp](../network/edmonds-karp.md) | luồng cực đại | sức chứa không âm | đồ thị thặng dư, BFS | $O(nm^{2})$ |

## Chọn thuật toán theo dữ kiện của đề

<span class="caption" id="table-9-2"><a class="caption-label" href="#table-9-2">Bảng 9-2</a>: Chọn thuật toán theo dữ kiện của bài</span>

| Dữ kiện | Lựa chọn | Lý do |
| --- | --- | --- |
| đường ngắn nhất, không trọng số | BFS | số cạnh là độ dài; mỗi đỉnh được thăm đúng một lần theo mức |
| đường ngắn nhất, trọng số $\ge0$ | Dijkstra | nhãn của đỉnh nhỏ nhất chưa cố định đã tối ưu |
| trọng số có thể âm | Bellman–Ford | Dijkstra mất tính đúng khi có cạnh âm |
| cây khung, đồ thị dày | Prim bản mảng $O(n^{2})$ | không cần sắp xếp $m\approx n^{2}$ cạnh |
| cây khung, đồ thị thưa hoặc cho sẵn danh sách cạnh | Kruskal | chi phí chủ yếu là sắp xếp $O(m\log m)$ |
| đi qua mọi cạnh đúng một lần | Hierholzer | tuyến tính; Fleury chỉ khi đề yêu cầu |
| luồng, cần chặn trên thời gian | Edmonds–Karp | không phụ thuộc giá trị sức chứa |
| luồng, đỉnh cũng có sức chứa | tách mỗi đỉnh thành $v_{\text{in}}\to v_{\text{out}}$ rồi chạy Edmonds–Karp | ràng buộc trên đỉnh trở thành ràng buộc trên cung; xem [Mạng có sức chứa trên đỉnh](../network/min-cut-modeling.md#mang-co-suc-chua-tren-dinh) |

## Kiểm tra trước khi nộp bài

- **Đồ thị rỗng, một đỉnh, không liên thông.** Hàm có trả về kết quả hợp lý, hay phát sinh lỗi khóa hoặc trả về dãy sai?
- **Đỉnh không có trong danh sách kề.** Một đỉnh chỉ xuất hiện ở phía đích của cạnh có thể thiếu khóa trong dict; chuẩn hóa đầu vào bằng `setdefault` khi cần.
- **Cạnh song song và khuyên.** Xử lý cạnh theo chỉ số khi bài đòi hỏi (Euler); đồ thị vô hướng ghi mỗi cạnh hai lần trong danh sách kề.
- **Không sửa đầu vào.** Thuật toán nào xóa cạnh (Hierholzer, Fleury) phải làm việc trên bản sao.
- **Phá hòa.** Nếu đề yêu cầu một kết quả cụ thể khi có nhiều đáp án, đọc kỹ quy ước (thứ tự từ điển, thứ tự xuất hiện) và cài đúng như vậy.
- **Giá trị “vô cực”.** Dùng `float('inf')` và kiểm tra trước khi cộng; đổi sang `None` hay giá trị khác nếu đề quy định.
- **Kiểu trả về.** Danh sách hay tuple, đỉnh hay chỉ số, có bao gồm đỉnh xuất phát ở cuối chu trình hay không.

## Ba khung cài đặt tái sử dụng

Phần lớn thuật toán trong nhóm thực hành là biến thể của một trong ba khung sau.

### Khung duyệt (BFS, DFS)

```python
def traverse(graph, s, bfs=True):
    seen, order = set(), []
    frontier = deque([s])
    while frontier:
        u = frontier.popleft() if bfs else frontier.pop()
        # a vertex may be pushed several times
        if u in seen: continue
        seen.add(u)
        order.append(u)
        for v in graph[u]:
            if v not in seen:
                frontier.append(v)
    return order
```

Đánh dấu `seen` lúc lấy ra khỏi hàng đợi hoặc ngăn xếp cho kết quả đúng ở cả hai chế độ: với DFS, đỉnh đẩy vào trước vẫn có thể được đi tới sâu hơn qua đường khác, nên đánh dấu lúc đẩy vào sẽ làm thứ tự duyệt không còn là thứ tự DFS. Với BFS, cách này chỉ làm hàng đợi dài hơn (xem [Chương 2](../graph/bfs-dfs.md)).

### Khung tham lam theo heap (Dijkstra, Prim)

```python
def greedy(graph, s, key):
    # key(du, w) = du + w (Dijkstra) or w (Prim)
    best, heap, tie = {}, [(0, 0, s)], count(1)
    while heap:
        d, _, u = heappop(heap)
        # stale entry
        if u in best: continue
        best[u] = d
        for v, w in graph[u]:
            if v not in best:
                heappush(heap, (key(d, w), next(tie), v))
    return best
```

Khung này chỉ cho giá trị; muốn truy vết đường đi hoặc cạnh cây, lưu thêm cha khi đẩy vào heap, như trong các đoạn mã tương ứng.

### Khung tăng đường (luồng)

Tìm đường trên đồ thị thặng dư (không phải đồ thị chính), tính nút cổ chai, cập nhật hai chiều; chọn BFS hay DFS để tìm đường là điểm khác biệt duy nhất giữa Edmonds–Karp (BFS) và Ford–Fulkerson (DFS).
