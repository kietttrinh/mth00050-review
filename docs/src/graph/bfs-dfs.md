# Duyệt đồ thị: BFS và DFS

Duyệt đồ thị là bài toán thăm mọi đỉnh tới được từ một đỉnh nguồn $s$, mỗi đỉnh đúng một lần. Hai thuật toán nền tảng chỉ khác nhau ở cấu trúc dữ liệu lưu các đỉnh đang chờ xử lý.

<span class="caption" id="table-2-1"><a class="caption-label" href="#table-2-1">Bảng 2-1</a>: So sánh BFS và DFS</span>

| Thuật toán | Cấu trúc dữ liệu | Đặc trưng |
| --- | --- | --- |
| **BFS** (breadth-first search) | hàng đợi (FIFO) | thăm theo từng tầng: mọi đỉnh cách nguồn $k$ cạnh được xử lý trước mọi đỉnh cách nguồn $k+1$ cạnh |
| **DFS** (depth-first search) | ngăn xếp (LIFO) hoặc đệ quy | đi sâu theo một nhánh đến khi hết đường rồi quay lui sang nhánh khác |

## Thuật toán

> **BFS$(G,s)$**
>
> 1. Đặt $\mathit{dist}[v]\leftarrow\text{chưa thăm}$ với mọi $v$; $\mathit{dist}[s]\leftarrow0$; đưa $s$ vào hàng đợi $Q$.
> 2. Chừng nào $Q$ khác rỗng: lấy $u$ ở đầu $Q$.
> 3. Với mỗi đỉnh kề $v$ của $u$ chưa thăm: $\mathit{dist}[v]\leftarrow\mathit{dist}[u]+1$, $\mathit{parent}[v]\leftarrow u$, đưa $v$ vào cuối $Q$.

> **DFS$(G,u)$**
>
> 1. Đánh dấu $u$ đã thăm.
> 2. Với mỗi đỉnh kề $v$ của $u$: nếu $v$ chưa thăm thì ghi $\mathit{parent}[v]\leftarrow u$ và gọi DFS$(G,v)$.

Việc đánh dấu “đã thăm” được thực hiện **ngay khi đưa đỉnh vào hàng đợi** ở BFS. Nếu đánh dấu khi lấy ra, một đỉnh có thể bị xếp vào hàng đợi nhiều lần, làm thuật toán chậm đi và ghi sai khoảng cách.

### Cách nhìn như thuật toán dựng cây khung

Cả hai thuật toán dựng ra một cây khung của thành phần liên thông chứa $s$. Đặt $T=\varnothing$ và thêm $s$ vào $T$; ở mỗi bước, chọn một cạnh nối một đỉnh trong $T$ với một đỉnh ngoài $T$ và thêm cạnh đó vào cây. Hai thuật toán chỉ khác nhau ở quy tắc chọn:

- **DFS** chọn cạnh dẫn tới đỉnh ở mức cao nhất, tức đỉnh được thêm vào cây gần đây nhất;
- **BFS** chọn cạnh dẫn tới đỉnh ở mức thấp nhất, tức đỉnh được thêm vào cây sớm nhất.

Ví dụ trên lớp: chu trình năm đỉnh $A$–$B$–$C$–$D$–$E$–$A$. DFS xuất phát từ $A$ cho cây là đường $A$–$B$–$C$–$D$–$E$. BFS xuất phát từ $A$ nhận các cạnh $(A,B)$, $(A,E)$, $(B,C)$, $(E,D)$: $B$ và $E$ nằm ở mức $1$, $C$ và $D$ nằm ở mức $2$.

## Minh họa

Hình dưới chạy BFS và DFS trên cùng một đồ thị mười đỉnh; các láng giềng được xét theo thứ tự chữ cái và trọng số cạnh bị bỏ qua. Chọn thẻ ở đầu khung để đổi thuật toán.

<figure class="fig trace" data-trace="bfs,dfs" id="figure-2-1"><figcaption><span class="caption"><a class="caption-label" href="#figure-2-1">Hình 2-1</a>: Theo dõi <code>bfs</code> và <code>dfs_iter</code> trên đồ thị mười đỉnh, xuất phát từ $A$</span></figcaption></figure>

## Phân tích

> **Độ phức tạp $O(n+m)$**
>
> - Nhờ đánh dấu, mỗi đỉnh vào hàng đợi (hoặc được gọi đệ quy) đúng một lần: $n$ lần xử lý đỉnh.
> - Khi xử lý một đỉnh ta duyệt danh sách kề của nó; mỗi cạnh vô hướng xuất hiện trong đúng hai danh sách nên tổng số lần xét cạnh là $2m$.
> - Tổng cộng $O(n+m)$ với danh sách kề. Với ma trận kề, mỗi đỉnh phải quét cả một hàng $n$ ô, nên tổng là $O(n^2)$.

> **Tính đúng đắn của BFS**
>
> Gọi $\delta(s,v)$ là số cạnh ít nhất trên một đường đi từ $s$ đến $v$. Ta chứng minh bằng quy nạp rằng mọi đỉnh $v$ tới được đều nhận $\mathit{dist}[v]=\delta(s,v)$, và hàng đợi luôn có dạng: các đỉnh với khoảng cách $k$, theo sau là các đỉnh với khoảng cách $k+1$. Đỉnh với khoảng cách $k+1$ chỉ được sinh ra khi xử lý một đỉnh khoảng cách $k$, nên khoảng cách trong hàng đợi không bao giờ xen kẽ. Vì vậy lần đầu tiên một đỉnh được chạm tới cũng là lần chạm tới bằng đường ít cạnh nhất. DFS không có tính chất này, nên chỉ đảm bảo tìm được *một* đường đi hợp lệ.

## Ứng dụng và biến thể

- **Đường đi ngắn nhất theo số cạnh** trên đồ thị không trọng số (hoặc mọi cạnh cùng trọng số): BFS và truy vết bằng $\mathit{parent}$.
- **Thành phần liên thông**: chạy từ mỗi đỉnh chưa thăm; số lần khởi động là số thành phần.
- **Kiểm tra hai phía**: tô màu theo tính chẵn lẻ của $\mathit{dist}$ (xem [mục 1.2](special-graphs.md)).
- **Lưới hai chiều**: đỉnh là tọa độ $(r,c)$, láng giềng là bốn ô kề.
- **BFS đa nguồn**: đưa tất cả các nguồn vào hàng đợi từ đầu.
- **BFS $0$–$1$** (trọng số cạnh chỉ là $0$ hoặc $1$): dùng `deque`, cạnh trọng số $0$ đẩy vào đầu, cạnh trọng số $1$ đẩy vào cuối.
- **BFS trên trạng thái**: đỉnh là một cấu hình (ví dụ Word Ladder).

## Cài đặt

<figure class="listing" id="listing-2-1"><pre><code data-code="bfs"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-2-1">Đoạn mã 2-1</a>: BFS, DFS (lặp và đệ quy), truy vết đường đi, thành phần liên thông và BFS trên lưới</span></figcaption></figure>

<figure class="fig trace demo" data-trace="get_path,dfs_rec,components,bfs_grid"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 2-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - `dist` và `par` được khởi tạo bằng `dict.fromkeys(graph)`, tức mọi giá trị là `None`; điều kiện `dist[v] is None` nghĩa là “chưa thăm”. Không dùng `if not dist[v]` vì khoảng cách $0$ cũng có giá trị sai.
> - `dfs_iter` duyệt `reversed(graph[u])` để thứ tự thăm trùng với bản đệ quy; thiếu `reversed` thì thứ tự bị đảo nhưng kết quả vẫn đúng là một thứ tự DFS hợp lệ.
> - Bản đệ quy ngắn hơn nhưng bị giới hạn độ sâu; với đồ thị dài hàng nghìn đỉnh hãy dùng bản lặp hoặc nâng `sys.setrecursionlimit`.

> **Lỗi thường gặp**
>
> - Chỉ chạy từ một đỉnh trên đồ thị không liên thông, bỏ sót các thành phần khác.
> - Thứ tự thăm phụ thuộc thứ tự trong danh sách kề; nếu đề yêu cầu kết quả xác định, hãy sắp xếp danh sách kề trước.
> - Dùng `list.pop(0)` làm hàng đợi, khiến BFS thành $O(n^2)$.

Bản đệ quy `dfs_rec` dùng một khung ngăn xếp của Python cho mỗi đỉnh nằm trên đường đi hiện tại. Giới hạn mặc định của Python là khoảng $1000$ khung, nên đồ thị dạng đường dài vài nghìn đỉnh làm chương trình dừng với `RecursionError`:

```python,panics
path = {i: [i + 1] if i < 1999 else [] for i in range(2000)}
dfs_rec(path, 0, set(), [])
# RecursionError: maximum recursion depth exceeded
```

Có hai cách khắc phục: dùng bản lặp `dfs_iter`, hoặc nâng giới hạn bằng `sys.setrecursionlimit` như trong Đoạn mã 0-1 khi biết độ sâu tối đa. Giới hạn quá lớn có thể làm trình thông dịch hết bộ nhớ ngăn xếp, nên bản lặp là lựa chọn an toàn hơn.

<div class="quiz" data-bank="bfs"></div>

<div class="quiz" data-bank="dfs"></div>

<div class="jumps" data-ex="ex-bfs"></div>
