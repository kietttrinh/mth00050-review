# Edmonds–Karp

## Thuật toán

Edmonds–Karp là Ford–Fulkerson với một ràng buộc duy nhất: đường tăng luồng được tìm bằng **BFS**, do đó luôn là đường có **ít cung nhất** trong đồ thị thặng dư. Ràng buộc này đủ để thời gian chạy không còn phụ thuộc vào giá trị của sức chứa.

> **Edmonds–Karp$(G,s,t)$**
>
> 1. Khởi tạo $G_f$ và $\text{flow}\leftarrow0$.
> 2. Dùng BFS từ $s$ trên các cung có $c_f>0$, lưu cha của mỗi đỉnh. Nếu không tới được $t$, dừng.
> 3. Truy vết ngược từ $t$ để lấy đường $P$ và tính $b=\min_{(u,v)\in P}c_f(u,v)$.
> 4. Cập nhật $c_f(u,v)\leftarrow c_f(u,v)-b$ và $c_f(v,u)\leftarrow c_f(v,u)+b$ trên $P$; $\text{flow}\leftarrow\text{flow}+b$.
> 5. Quay lại bước 2.

<figure class="fig trace" data-trace="ek" id="figure-8-2"><figcaption><span class="caption"><a class="caption-label" href="#figure-8-2">Hình 8-2</a>: Theo dõi <code>max_flow</code> với BFS (Edmonds–Karp)</span></figcaption></figure>

## Phân tích

> **Độ phức tạp $O(nm^{2})$**
>
> Gọi $\delta_f(v)$ là khoảng cách (số cung) từ $s$ đến $v$ trong $G_f$. Hai sự kiện làm nên kết quả:
>
> 1. Khoảng cách $\delta_f(v)$ không bao giờ giảm qua các lần tăng luồng.
> 2. Trong mỗi lần tăng luồng có ít nhất một cung **tới hạn** (cung có $c_f=b$, bị bão hòa). Một cung $(u,v)$ chỉ có thể trở thành tới hạn lại sau khi $\delta_f(u)$ tăng thêm ít nhất $2$. Vì $\delta_f(u)\le n$ nên mỗi cung tới hạn tối đa $O(n)$ lần.
>
> Có $O(m)$ cung (kể cả cung ngược), mỗi cung tới hạn $O(n)$ lần, suy ra tối đa $O(nm)$ lần tăng luồng. Mỗi lần tăng tốn một lần BFS $O(m)$. Tổng cộng $O(nm^{2})$. Đây là chặn trên cho mọi sức chứa thực không âm.

> **So sánh với Ford–Fulkerson**
>
> Khi $|f^{\*}|$ nhỏ hơn $nm$ rất nhiều, Ford–Fulkerson với DFS có thể nhanh hơn trong thực tế; khi sức chứa lớn hoặc không nguyên, Edmonds–Karp có chặn trên đảm bảo còn Ford–Fulkerson thì không. Ở mức độ cài đặt, hai thuật toán chỉ khác một dòng: lấy phần tử đầu hàng đợi (BFS) hay đỉnh ngăn xếp (DFS).

> **Dễ nhầm**
>
> Thuật toán thay thế Ford–Fulkerson là Edmonds–Karp với **BFS**, không phải với DFS. Nếu ghi chú ghi “Edmonds–Karp dùng DFS” thì đó là nhầm lẫn: DFS chính là cách tìm đường làm Ford–Fulkerson có các hạn chế đã nêu ở [chương trước](ford-fulkerson.md).

## Cài đặt

Dùng hàm `max_flow(capacity, s, t)` ở [Đoạn mã 8-1](ford-fulkerson.md) với tham số mặc định `bfs=True`.

```python
cap = {'s': {'a': 10, 'b': 10}, 'a': {'b': 2, 't': 8}, 'b': {'t': 10}, 't': {}}
# flow == 18
flow, res = max_flow(cap, 's', 't')
# the total capacity of the arcs in the cut is also 18
S, cut = min_cut(cap, res, 's')
```

> **Lỗi thường gặp**
>
> - Dùng `list.pop(0)` làm hàng đợi: tốn $O(n)$ mỗi lần; phải dùng `collections.deque`.
> - Chọn đường theo trọng số nhỏ nhất thay vì ít cung nhất; Edmonds–Karp không dùng trọng số khi chọn đường.
> - Nhầm $O(nm^{2})$ với $O(nm)$: $O(nm)$ là số lần tăng luồng, chưa tính chi phí mỗi BFS.

<div class="quiz" data-bank="edmonds-karp"></div>

<div class="jumps" data-ex="ex-flow"></div>
