# Mạng và luồng cực đại

## Mạng luồng

Một **mạng luồng** (flow network) là đồ thị có hướng $G=(V,E)$ cùng hàm sức chứa $c:E\to\mathbb{R}\_{\ge0}$ và hai đỉnh phân biệt: **nguồn** $s$ và **đích** $t$. Một **luồng** $f$ gán cho mỗi cung $(u,v)$ một giá trị $f(u,v)$ thỏa hai điều kiện:

1. **Ràng buộc sức chứa**: $0\le f(u,v)\le c(u,v)$ với mọi cung.
2. **Bảo toàn luồng**: với mọi đỉnh $v\ne s,t$,
   $$\sum_{u}f(u,v)=\sum_{w}f(v,w).$$

Giá trị của luồng là lượng ra khỏi nguồn trừ lượng vào nguồn:
$$|f|=\sum_{v}f(s,v)-\sum_{v}f(v,s).$$
Bài toán **luồng cực đại** yêu cầu tìm luồng có $|f|$ lớn nhất.

## Đồ thị thặng dư

Với luồng $f$ hiện tại, **sức chứa thặng dư** của cung $(u,v)$ là
$$c_f(u,v)=c(u,v)-f(u,v),$$
và cung ngược $(v,u)$ có sức chứa thặng dư $c_f(v,u)=f(u,v)$ (đẩy luồng ngược lại tương đương với hủy bớt luồng đã đi). **Đồ thị thặng dư** $G_f$ gồm mọi cung có $c_f>0$. Một đường đi từ $s$ đến $t$ trong $G_f$ gọi là **đường tăng luồng** (augmenting path); **nút cổ chai** của nó là
$$b=\min_{(u,v)\in P}c_f(u,v).$$
Đẩy thêm $b$ đơn vị dọc đường đi làm giảm $c_f$ của các cung thuận $b$ và tăng $c_f$ của các cung ngược $b$.

## Lát cắt và định lý luồng cực đại – lát cắt cực tiểu

Một **$s$–$t$ lát cắt** là phép chia $V=S\cup T$ với $s\in S$ và $t\in T$. **Sức chứa** của lát cắt là tổng sức chứa các cung đi từ $S$ sang $T$:
$$c(S,T)=\sum_{u\in S,\ v\in T}c(u,v).$$
Với mọi luồng và mọi lát cắt, $|f|\le c(S,T)$, vì luồng phải đi qua lát cắt.

> **Định lý luồng cực đại – lát cắt cực tiểu**
>
> Ba mệnh đề sau tương đương: (i) $f$ là luồng cực đại; (ii) $G_f$ không còn đường tăng luồng; (iii) tồn tại lát cắt $(S,T)$ với $|f|=c(S,T)$. Do đó
> $$\max_f|f|=\min_{(S,T)}c(S,T).$$

<details class="proof">
<summary>Chứng minh (ii) ⇒ (iii)</summary>

Giả sử $G_f$ không có đường từ $s$ đến $t$. Đặt $S$ là tập các đỉnh tới được từ $s$ trong $G_f$ và $T=V\setminus S$; khi đó $s\in S$, $t\in T$. Mỗi cung $(u,v)$ với $u\in S$, $v\in T$ phải có $c_f(u,v)=0$, tức $f(u,v)=c(u,v)$; mỗi cung $(v,u)$ từ $T$ về $S$ phải có $f(v,u)=0$ (nếu không, $c_f(u,v)>0$ và $v$ tới được). Vậy luồng đi qua lát cắt đúng bằng $c(S,T)$, tức $|f|=c(S,T)$. Kết hợp với $|f|\le c(S,T)$ cho mọi lát cắt, $f$ cực đại và $(S,T)$ cực tiểu.

</details>

Định lý này cho một cách **kiểm chứng** kết quả: sau khi thuật toán dừng, tập các đỉnh còn tới được từ $s$ trong đồ thị thặng dư chính là $S$ của một lát cắt cực tiểu.

## Ý tưởng chung của các thuật toán

> **Phương pháp Ford–Fulkerson**
>
> 1. Khởi tạo $f\equiv0$.
> 2. Chừng nào $G_f$ còn đường tăng luồng $P$ từ $s$ đến $t$: tính nút cổ chai $b$ và đẩy thêm $b$ đơn vị dọc $P$.
> 3. Trả về $|f|$.

Phương pháp này để ngỏ cách tìm đường. Hai lựa chọn phổ biến:

<span class="caption" id="table-8-1"><a class="caption-label" href="#table-8-1">Bảng 8-1</a>: So sánh các cách tìm đường tăng luồng</span>

| Thuật toán | Cách tìm đường tăng luồng | Thời gian |
| --- | --- | --- |
| [Ford–Fulkerson](ford-fulkerson.md) | DFS (hoặc bất kỳ phép duyệt nào) | $O(m\cdot\|f^{\*}\|)$ với sức chứa nguyên |
| [Edmonds–Karp](edmonds-karp.md) | BFS, tức đường có ít cung nhất | $O(nm^{2})$, không phụ thuộc sức chứa |

Ký hiệu $|f^{\*}|$ là giá trị luồng cực đại. Với sức chứa nguyên, mỗi lần tăng luồng làm giá trị tăng ít nhất $1$ nên số vòng lặp không vượt quá $|f^{\*}|$, và mỗi vòng tốn $O(m)$ để tìm đường.

## Cài đặt: làm việc trên đồ thị thặng dư

Khi viết mã, **mọi thao tác tăng luồng phải thực hiện trên đồ thị thặng dư $G_f$, không trên đồ thị chính $G$**. Đây là chỗ dễ sai nhất của phần cài đặt luồng, vì có hai lý do độc lập:

1. **Cung ngược chỉ tồn tại trong $G_f$.** Đồ thị đầu vào chỉ có các cung $(u,v)$; cung ngược $(v,u)$ với $c_f(v,u)=f(u,v)$ phải được tạo ra. Thiếu chúng, thuật toán không thể rút lại một quyết định đẩy luồng sai và dừng ở một luồng chưa cực đại.
2. **Đồ thị chính phải còn nguyên.** Sức chứa gốc $c$ cần cho việc kiểm chứng ($f\le c$), cho sức chứa của lát cắt, và cho các lần gọi sau với nguồn hoặc đích khác. Nếu trừ trực tiếp trên $G$, các giá trị này biến mất.

Cách làm đúng được cài đặt ở [Đoạn mã 8-1](ford-fulkerson.md): sao chép sức chứa vào `res`, bổ sung cung ngược với sức chứa $0$, rồi chỉ sửa `res`. Hai lỗi ngược lại với cách làm này được minh họa dưới đây; cả hai đoạn mã đã được chạy để xác nhận kết quả.

**Lỗi 1: trừ sức chứa trên đồ thị chính và không có cung ngược.** Mạng dưới đây có luồng cực đại $2$ (qua $s\to a\to d\to t$ và $s\to c\to b\to t$). Tìm đường ngắn nhất theo thứ tự duyệt sẽ chọn $s\to a\to b\to t$ trước, và vì không thể rút lại cung $(a,b)$ nên không còn đường nào nữa.

```python,not_desired_behavior
def greedy_flow(capacity, s, t):
    flow = 0
    while True:
        par = {s: None}
        frontier = deque([s])
        while frontier and t not in par:
            u = frontier.popleft()
            for v, c in capacity[u].items():
                if c > 0 and v not in par:
                    par[v] = u
                    frontier.append(v)
        if t not in par: return flow
        b, v = INF, t
        while v != s:
            b = min(b, capacity[par[v]][v])
            v = par[v]
        v = t
        # main graph modified, no reverse arc
        while v != s:
            capacity[par[v]][v] -= b
            v = par[v]
        flow += b

g = {'s': {'a': 1, 'c': 1}, 'a': {'b': 1, 'd': 1}, 'b': {'t': 1}, 'c': {'b': 1}, 'd': {'t': 1}, 't': {}}
print(greedy_flow(g, 's', 't'))
# prints 1, but the maximum flow is 2
```

**Lỗi 2: không sao chép đồ thị.** Thay đúng một dòng của `max_flow` ở Đoạn mã 8-1 (`res = capacity` thay cho dòng sao chép) vẫn cho giá trị luồng đúng, nhưng làm hỏng dữ liệu vào, nên bước sau đó không còn tính được lát cắt:

```python,not_desired_behavior
def max_flow_inplace(capacity, s, t):
    # no copy: the input graph is overwritten
    res = capacity
    ...
    # the rest is identical to max_flow in Listing 8-1

cap = {'s': {'a': 10, 'b': 10}, 'a': {'b': 2, 't': 8}, 'b': {'t': 10}, 't': {}}
# flow == 18, which is correct
flow, res = max_flow_inplace(cap, 's', 't')
print(cap['s'])
# {'a': 2, 'b': 0}: the original capacities are gone
S, cut = min_cut(cap, res, 's')
print(sum(cap[u][v] for u, v in cut))
# prints 0, but the cut capacity must be 18
```

> **Lỗi thường gặp**
>
> - Quên cung ngược: nếu chỉ dùng cung thuận thì thuật toán có thể dừng ở một luồng chưa cực đại.
> - Cập nhật sai: cung thuận giảm $b$, cung ngược tăng $b$; không đổi một chiều thôi.
> - Nhầm sức chứa với luồng: sức chứa thặng dư là $c-f$, không phải $f$.
> - Khi đồ thị đầu vào có cả $(u,v)$ và $(v,u)$, hai cung này độc lập; cung ngược của $(u,v)$ cộng dồn vào $c_f(v,u)$.

<div class="jumps" data-ex="ex-flow"></div>
