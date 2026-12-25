# Bộ công cụ Python

Phần lớn điểm coding bị mất do chọn sai cấu trúc dữ liệu hoặc xử lý sai dữ liệu vào, không phải do không biết thuật toán. Chương này liệt kê các thành phần được dùng lặp lại ở mọi chương sau.

## Cấu trúc dữ liệu nên dùng

<span class="caption" id="table-0-6"><a class="caption-label" href="#table-0-6">Bảng 0-6</a>: Cấu trúc dữ liệu nên dùng trong Python</span>

| Nhu cầu | Công cụ | Lý do |
| --- | --- | --- |
| Hàng đợi | `deque` với `popleft()` | Thao tác $O(1)$. Với `list.pop(0)` mỗi lần lấy tốn $O(n)$, khiến BFS thành $O(n^2)$. |
| Min-heap | `heapq.heappush`, `heappop` với bộ `(khoảng_cách, đỉnh)` | Bộ tuple được so sánh theo phần tử đầu tiên. |
| Max-heap | đẩy `-x` vào `heapq` | `heapq` chỉ cài đặt min-heap. |
| Giá trị vô cùng | `INF = float('inf')` | Với cạnh âm, luôn kiểm tra `d[u] != INF` trước khi nới lỏng. |
| Đỉnh tùy ý | dict: `graph = {'s': ['a'], 'a': []}` | Đề cho đỉnh là chuỗi hoặc số bất kỳ, không phải $0,\dots,n-1$. Đỉnh là *khóa* của dict nên phải hashable (tuple được, list thì không). |
| Danh sách kề | `{v: [] for v in V}` | Khởi tạo đủ khóa cho cả đỉnh cô lập. Với đỉnh $0,\dots,n-1$ mới dùng `[[] for _ in range(n)]`; `[[]] * n` tạo $n$ tham chiếu tới cùng một list. |
| Chưa thăm | `dist[v] is None` hoặc `v not in seen` | Không viết `if not dist[v]`: khoảng cách $0$ cũng có giá trị sai (falsy). |
| Đệ quy sâu | `sys.setrecursionlimit(10**6)` hoặc viết bản lặp | DFS trên đồ thị dạng đường dài dễ tràn ngăn xếp gọi hàm. |
| Tập con | bitmask: `mask >> i & 1`, `mask \| (1 << i)` | Quy hoạch động Held–Karp, đếm đường Hamilton. |

## Các dạng dữ liệu vào trong đề

<span class="caption" id="table-0-7"><a class="caption-label" href="#table-0-7">Bảng 0-7</a>: Các dạng dữ liệu vào thường gặp</span>

| Dạng | Ví dụ | Dùng ở |
| --- | --- | --- |
| Danh sách kề, không trọng số | `{0: [1, 2], 1: [0, 3], 4: []}` | BFS, DFS, Euler |
| Danh sách kề, có trọng số | `{'s': [('a', 4), ('b', 1)], 't': []}` | Dijkstra, Prim |
| Danh sách đỉnh và danh sách cạnh | `V = ['s', 'a']`, `E = [('s', 'a', 4)]` | Bellman–Ford, Floyd–Warshall, Kruskal, Fleury |
| Mạng (dict lồng dict) | `{'s': {'a': 3, 'b': 2}, 't': {}}` | Ford–Fulkerson, Edmonds–Karp |

Đề thường quy ước “mọi đỉnh đều là khóa của `graph`”; do đó đỉnh cô lập vẫn xuất hiện trong kết quả (thường với giá trị `None`). Mọi đoạn mã trong sách dùng dict, nên chạy đúng với đỉnh là số, chuỗi hoặc tuple.

## Mã minh họa

Đoạn mã dưới đây gom các thao tác nền tảng: ba dạng đỉnh, chuyển đổi giữa các dạng dữ liệu vào, và khởi tạo các mảng khoảng cách. Phần chú thích cuối mỗi dòng giải thích lý do chọn cách viết.

<figure class="listing" id="listing-0-1"><pre><code data-code="toolkit"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-0-1">Đoạn mã 0-1</a>: Các thao tác nền tảng với dict</span></figcaption></figure>

<figure class="fig trace demo" data-trace="normalize,sort_key,vertices_of"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 0-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

## Vì sao dùng dict thay cho mảng

Nhiều tài liệu viết thuật toán đồ thị với mảng: `dist = [INF] * n`, `adj = [[] for _ in range(n)]`. Cách viết đó ngầm giả định đỉnh là các số nguyên $0,1,\dots,n-1$. Đề thi thường không cho như vậy: đỉnh có thể là chuỗi (`'s'`, `'a'`), số bắt đầu từ $1$, số cách quãng (`10`, `20`), hoặc tuple (tọa độ trên lưới). **Dict nhận mọi giá trị hashable làm khóa**, nên cùng một đoạn mã chạy đúng với tất cả các trường hợp trên, và không cần đổi gì khi đề đổi cách đặt tên đỉnh.

Hai đoạn mã dưới đây cho thấy mảng hỏng ngay khi đỉnh không phải $0,\dots,n-1$. Cả hai đã được chạy để xác nhận lỗi.

```python,panics
graph = {'s': ['a', 'b'], 'a': ['t'], 'b': ['t'], 't': []}
dist = [INF] * len(graph)
dist['s'] = 0
# TypeError: a list needs an int index
```

```python,panics
# vertices from 1
graph = {1: [2, 3], 2: [4], 3: [4], 4: []}
adj = [[] for _ in range(len(graph))]
# IndexError at u = 4
for u in graph:
    adj[u] = graph[u]
```

<span class="caption" id="table-0-8"><a class="caption-label" href="#table-0-8">Bảng 0-8</a>: Chuyển mẫu viết bằng mảng sang dict</span>

| Cần lưu | Viết bằng mảng | Viết bằng dict |
| --- | --- | --- |
| Khoảng cách | `dist = [INF] * n` | `dist = {v: INF for v in graph}` |
| Đỉnh cha | `par = [-1] * n` | `par = dict.fromkeys(graph)` (gốc có cha `None`) |
| Đã thăm | `seen = [False] * n` | `seen = set()` hoặc `v not in par` |
| Danh sách kề | `adj = [[] for _ in range(n)]` | `adj = {v: [] for v in V}`; với dữ liệu có sẵn dùng `normalize(graph)` |
| Cha trong Union–Find | `p = list(range(n))` | `p = {x: x for x in V}` |
| Ma trận khoảng cách | `d = [[INF] * n for _ in range(n)]` | `d = {u: {v: INF for v in V} for u in V}` |
| Duyệt mọi đỉnh | `for v in range(n)` | `for v in graph` (hoặc `sorted(graph, key=sort_key)` nếu cần thứ tự cố định) |

### Khi nào vẫn cần chỉ số

Có ba trường hợp mà chỉ số nguyên thật sự cần: nhân ma trận kề (đếm đường đi độ dài $k$), quy hoạch động theo tập con bằng bitmask (Held–Karp), và heap cài trên mảng. Khi đó **không chuyển cả đồ thị sang mảng từ đầu**; chỉ đánh số tạm các đỉnh, tính trên chỉ số, rồi dịch kết quả về đỉnh gốc. Hai hàm dưới đây làm đúng việc đó. Chúng dùng `normalize` và `sort_key` của [Đoạn mã 0-1](#listing-0-1), nên đỉnh lẫn số và chuỗi vẫn sắp xếp được.

<figure class="listing" id="listing-0-2"><pre><code data-code="relabel"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-0-2">Đoạn mã 0-2</a>: Đánh số tạm các đỉnh và dịch kết quả về đỉnh gốc</span></figcaption></figure>

<figure class="fig trace demo" data-trace="compact,restore"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 0-2: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

Ví dụ: chạy BFS bằng mảng trên đồ thị có đỉnh chuỗi rồi dịch về đỉnh gốc cho đúng kết quả của bản dict (`None` cho đỉnh cô lập `'z'`).

```python
def bfs_on_arrays(adj, s, n):
    # a BFS written for vertices 0..n-1
    dist = [None] * n
    dist[s] = 0
    q = deque([s])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] is None:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist

g = {'s': ['a', 'b'], 'a': ['t'], 'b': ['t'], 't': [], 'z': []}
# names == ['a', 'b', 's', 't', 'z']
names, idx, adj = compact(g)
print(restore(names, bfs_on_arrays(adj, idx['s'], len(names))))
# {'a': 1, 'b': 1, 's': 0, 't': 2, 'z': None}
```

> **Kiểm tra nhanh khi viết mã**
>
> - Không có `range(n)` chạy trên đỉnh; mảng phụ được khởi tạo theo đỉnh, không theo số đỉnh.
> - Kết quả là dict khóa theo đỉnh gốc và có đủ mọi đỉnh, kể cả đỉnh cô lập.
> - Không sửa đồ thị vào; thứ tự duyệt cố định khi đề yêu cầu một kết quả cụ thể.
> - Cần chỉ số thì đánh số tạm (`compact`) và dịch ngược (`restore`), không tự gán chỉ số rải rác trong mã.

> **Các lỗi thường gặp**
>
> - Quên cạnh ngược khi đồ thị vô hướng.
> - Đồ thị không liên thông nhưng chỉ chạy thuật toán từ một đỉnh.
> - Đánh số đỉnh từ $1$ nhưng dùng mảng đánh số từ $0$. Cách tránh: dùng dict với đỉnh là khóa.
> - Đẩy `(dist, node)` vào heap khi các đỉnh có kiểu lẫn lộn: nếu hai khoảng cách bằng nhau, Python so sánh tiếp đỉnh và báo `TypeError`. Thêm bộ đếm phá hòa: `(dist, next(tie), node)`.
> - Sửa trực tiếp dữ liệu vào (`graph`, `capacity`) thay vì sao chép trước.
> - Không nêu quy ước phá hòa khi đề yêu cầu một kết quả cụ thể.

## Ví dụ về lỗi thường gặp

Các khối mã dưới đây cố ý sai; quả ớt cho biết mã sai theo cách nào (xem bảng ký hiệu ở Lời nói đầu). Nếu chưa khai báo hằng `INF` thì hàm không chạy được:

```python,does_not_compile
def dijkstra(graph, s):
    dist = {v: INF for v in graph}
    # NameError: name 'INF' is not defined
    ...
```

Khi đẩy `(khoảng cách, đỉnh)` vào heap, hai khoảng cách bằng nhau khiến Python so sánh tiếp hai đỉnh. Nếu các đỉnh có kiểu khác nhau, phép so sánh ném ngoại lệ:

```python,panics
pq = []
heapq.heappush(pq, (1, 'A'))
heapq.heappush(pq, (1, 2))
# TypeError: '<' not supported between instances of 'int' and 'str'
```

Bộ đếm phá hòa trong Đoạn mã 3-1 (bản ghi có dạng `(khoảng_cách, bộ_đếm, đỉnh)`) ngăn tình huống này, vì bộ đếm không bao giờ bằng nhau giữa hai bản ghi.
