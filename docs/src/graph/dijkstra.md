# Dijkstra

## Điều kiện và ý tưởng

Thuật toán Dijkstra giải bài toán đường đi ngắn nhất từ một nguồn $s$ khi **mọi trọng số $w(u,v)\ge0$**. Thuật toán duy trì một tập $S$ các đỉnh đã **cố định** (nhãn $d[v]$ đã bằng $\delta(s,v)$) và lặp:

> **Dijkstra$(G,s)$**
>
> 1. $d[v]\leftarrow\infty$, $p[v]\leftarrow\text{null}$ với mọi $v$; $d[s]\leftarrow0$; $S\leftarrow\varnothing$.
> 2. Chừng nào $S\neq V$: chọn $u\notin S$ có $d[u]$ nhỏ nhất và đặt $S\leftarrow S\cup\\{u\\}$.
> 3. Với mỗi cung $(u,v)$ có $v\notin S$: nếu $d[u]+w(u,v)\<d[v]$ thì $d[v]\leftarrow d[u]+w(u,v)$ và $p[v]\leftarrow u$.

Khi cần một đích duy nhất, có thể dừng ngay khi đích được chọn ở bước 2. Mảng $p$ (đỉnh cha, “Previous”) cho phép dựng lại đường đi bằng cách lần ngược từ đích về nguồn.

## Ví dụ nhỏ: bảng ba cột

Đồ thị có bốn đỉnh $A,B,C,D$ với các cạnh $AB=3$, $AD=1$, $DB=1$, $DC=4$; nguồn là $A$. Bảng của slide gồm ba cột (Vertex, Distance, Previous) và hai tập Unvisited, Visited.

<span class="caption" id="table-3-2"><a class="caption-label" href="#table-3-2">Bảng 3-2</a>: Bảng ba cột của Dijkstra trên đồ thị bốn đỉnh</span>

| Bước | Đỉnh được chọn | Cập nhật | $d(B),p(B)$ | $d(C),p(C)$ | $d(D),p(D)$ |
| --- | --- | --- | --- | --- | --- |
| 0 | — | khởi tạo, $d(A)=0$ | $\infty,-$ | $\infty,-$ | $\infty,-$ |
| 1 | $A$ | $B$: $0+3=3$; $D$: $0+1=1$ | $3,A$ | $\infty,-$ | $1,A$ |
| 2 | $D$ | $B$: $1+1=2<3$; $C$: $1+4=5$ | $2,D$ | $5,D$ | $1,A$ |
| 3 | $B$ | không cải thiện được đỉnh nào | $2,D$ | $5,D$ | $1,A$ |
| 4 | $C$ | — | $2,D$ | $5,D$ | $1,A$ |

Kết quả: $A\to D\to B$ có độ dài $2$ ngắn hơn cạnh trực tiếp $AB=3$, và $A\to D\to C$ có độ dài $5$.

## Ví dụ trên lớp: đồ thị mười đỉnh

Bảng trên lớp mỗi hàng ghi nhãn sau một lần chọn; mỗi ô là cặp (khoảng cách, đỉnh cha), dấu $\ast$ đánh dấu ô nhỏ nhất của hàng (đỉnh được chọn và cố định), và “—” nghĩa là đỉnh đã cố định. Hàng thứ $i$ là nhãn sau khi cập nhật bởi đỉnh được chọn ở hàng $i-1$. Minh họa dưới đây tái hiện đúng bảng đó theo từng bước, từ nguồn $A$ đến đích $G$.

<figure class="fig trace" data-trace="dijkstra" id="figure-3-1"><figcaption><span class="caption"><a class="caption-label" href="#figure-3-1">Hình 3-1</a>: Theo dõi <code>dijkstra</code> trên đồ thị mười đỉnh: nguồn $A$, đích $G$</span></figcaption></figure>

Kết quả: lần ngược theo đỉnh cha, $G\leftarrow H\leftarrow J\leftarrow B\leftarrow A$, nên đường đi ngắn nhất là $A\to B\to J\to H\to G$ với độ dài $5+2+3+6=16$. Khoảng cách từ $A$ đến các đỉnh còn lại là $C:2$, $D:4$, $B:5$, $J:7$, $E:9$, $H:10$, $I:11$, $F:15$. Vì $G$ là đỉnh được chọn cuối cùng nên ở ví dụ này không thể dừng sớm.

## Phân tích

> **Tính đúng đắn**
>
> Bất biến: mọi đỉnh trong $S$ có $d[v]=\delta(s,v)$. Giả sử $u\notin S$ có nhãn nhỏ nhất. Mọi đường đi từ $s$ đến $u$ phải rời $S$ tại một cung $(x,y)$ với $y\notin S$; do $d[y]\ge d[u]$ theo cách chọn $u$ và phần còn lại của đường đi có trọng số không âm, độ dài đường đi này không nhỏ hơn $d[u]$. Vậy $d[u]=\delta(s,u)$ và bất biến được giữ khi thêm $u$ vào $S$. Điều kiện $w\ge0$ chỉ được dùng ở bước “phần còn lại không âm”.

> **Phản ví dụ với cạnh âm**
>
> Xét $s\to a$ có trọng số $2$, $s\to b$ có trọng số $3$ và $b\to a$ có trọng số $-2$. Dijkstra cố định $a$ với $d[a]=2$ trước khi xét $b$, nhưng đường $s\to b\to a$ chỉ dài $1$. Giả định “đã cố định thì không đổi” bị phá vỡ, nên thuật toán trả kết quả sai; với dữ liệu có cạnh âm phải dùng Bellman–Ford.

Phản ví dụ này có thể kiểm tra bằng bản $O(n^2)$ ở Đoạn mã 3-1, bản không bao giờ cập nhật đỉnh đã cố định:

```python,not_desired_behavior
g = {'s': [('a', 2), ('b', 3)], 'a': [], 'b': [('a', -2)]}
dist, _ = dijkstra_table(g, 's')
print(dist['a'])
# prints 2, but the path s -> b -> a has length 1
```

Bản dùng heap trong cùng đoạn mã tình cờ cho đáp án đúng ở ví dụ này, vì nó cho phép đưa một đỉnh trở lại heap. Không được dựa vào điều đó: Dijkstra chỉ được chứng minh đúng khi mọi trọng số không âm, và với cạnh âm thời gian chạy của bản heap có thể tăng rất nhanh.

> **Độ phức tạp**
>
> - **Bản mảng.** $n$ lần chọn min, mỗi lần quét $O(n)$, cộng tổng chi phí nới lỏng $O(m)$: $O(n^2+m)=O(n^2)$. Phù hợp với đồ thị dày.
> - **Bản heap nhị phân.** Mỗi lần nới lỏng thành công đẩy một bản ghi vào heap; có tối đa $m$ bản ghi, mỗi thao tác tốn $O(\log m)=O(\log n)$. Tổng $O\bigl((n+m)\log n\bigr)$. Phù hợp với đồ thị thưa.
> - Dòng `if du > d[u]: continue` loại các bản ghi cũ trong heap; thiếu dòng này thuật toán vẫn đúng nhưng chậm hơn.

## Cài đặt

<figure class="listing" id="listing-3-1"><pre><code data-code="dijkstra"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-3-1">Đoạn mã 3-1</a>: Dijkstra bằng heap và bản $O(n^2)$ in từng bước khớp với bảng trên lớp</span></figcaption></figure>

<figure class="fig trace demo" data-trace="dijkstra_table,to_none"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 3-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - Heap chứa bộ ba `(khoảng_cách, bộ_đếm, đỉnh)`. Bộ đếm phá hòa nên Python không bao giờ phải so sánh hai đỉnh với nhau, tránh `TypeError` khi đỉnh có kiểu không so sánh được.
> - Đỉnh không tới được từ nguồn giữ nguyên nhãn vô cùng; khi đề yêu cầu thì đổi sang `None` ở bước trả kết quả.
> - Mã không sửa `graph` đầu vào; mọi trạng thái nằm trong `d` và `par`.

> **Lỗi thường gặp**
>
> - Áp dụng Dijkstra khi có cạnh âm.
> - Quên bỏ qua bản ghi cũ trong heap, hoặc cập nhật đỉnh đã cố định.
> - Không nêu quy ước phá hòa khi đề yêu cầu một đường đi cụ thể: khi hai đường có cùng độ dài, kết quả phụ thuộc thứ tự duyệt kề.

<div class="quiz" data-bank="dijkstra"></div>

<div class="jumps" data-ex="ex-dijkstra"></div>
