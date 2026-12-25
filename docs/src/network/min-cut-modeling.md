# Lát cắt cực tiểu và mô hình hóa

## Tìm lát cắt cực tiểu

Sau khi thuật toán luồng dừng, gọi $S$ là tập các đỉnh còn tới được từ $s$ trong đồ thị thặng dư và $T=V\setminus S$. Các cung của đồ thị gốc đi từ $S$ sang $T$ đều bão hòa, và tổng sức chứa của chúng bằng $|f^{\*}|$ (định lý ở [chương 8](flow-networks.md)). Hàm `min_cut` ở Đoạn mã 8-1 cài đặt đúng thủ tục này.

> **Lát cắt cực tiểu không duy nhất**
>
> Có thể có nhiều lát cắt cùng sức chứa cực tiểu. Cách lấy tập đỉnh tới được từ $s$ cho lát cắt có phía $S$ nhỏ nhất; lấy tập đỉnh không tới được $t$ ngược lại cho phía $S$ lớn nhất.

## Quy về bài toán luồng

Nhiều bài toán không có dạng mạng luồng ngay từ đầu nhưng quy được về luồng cực đại bằng cách xây dựng mạng phù hợp.

### Ghép cặp cực đại trên đồ thị hai phía

Cho đồ thị hai phía với hai tập $L$, $R$. Thêm nguồn $s$ nối tới mọi đỉnh của $L$, đích $t$ nhận từ mọi đỉnh của $R$, đặt sức chứa $1$ cho mọi cung. Luồng nguyên cực đại bằng kích thước của ghép cặp cực đại. Lý do: sức chứa $1$ ở các cung từ $s$ và đến $t$ buộc mỗi đỉnh tham gia nhiều nhất một cạnh được chọn; tính nguyên của luồng đảm bảo mỗi cạnh được chọn hoàn toàn hoặc không.

### Sức chứa trên đỉnh

Nếu mỗi đỉnh $v$ có sức chứa $c(v)$, tách $v$ thành hai đỉnh nối bằng một cung có sức chứa $c(v)$. Phần tiếp theo trình bày chi tiết, cùng với cách tiếp cận thứ hai là sửa thuật toán: xem [Mạng có sức chứa trên đỉnh](#mang-co-suc-chua-tren-dinh).

### Nhiều nguồn và nhiều đích

Thêm siêu nguồn $s^{\*}$ nối tới mọi nguồn với sức chứa vô hạn (hoặc bằng cung cấp của nguồn), và siêu đích $t^{\*}$ tương tự.

### Đường đi rời nhau theo cạnh

Số đường đi từ $s$ đến $t$ không dùng chung cạnh bằng luồng cực đại khi mọi cạnh có sức chứa $1$ (định lý Menger). Với đồ thị vô hướng, thay mỗi cạnh bằng hai cung ngược chiều có sức chứa $1$.

## Mạng có sức chứa trên đỉnh {#mang-co-suc-chua-tren-dinh}

> **Phần có thể được hỏi**
>
> Đây là phần khó của chủ đề luồng và có thể xuất hiện trong đề; mức độ này chưa được xác nhận. Nên nắm cả hai cách giải, và dùng cách tách đỉnh khi cần cài đặt.

Giả sử ngoài sức chứa $c(u,v)$ của các cung, mỗi đỉnh trung gian $v\ne s,t$ còn có sức chứa $c(v)$: tổng luồng đi qua $v$ không được vượt quá $c(v)$,
$$\sum_{u}f(u,v)\le c(v).$$
Thuật toán luồng chuẩn không giải được trực tiếp, vì nó chỉ kiểm tra sức chứa từng cung. Ràng buộc này không thuộc về cung nào: luồng vào $v$ có thể đến từ nhiều cung, và mỗi cung riêng lẻ vẫn còn sức chứa trong khi đỉnh đã đầy. Có hai hướng giải.

### Cách 1: đổi thuật toán

Giữ nguyên đồ thị, nhưng bổ sung việc kiểm soát đỉnh vào thuật toán tăng luồng. Ngoài luồng $f(u,v)$ trên từng cung, lưu thêm $\text{through}(v)=\sum_u f(u,v)$, lượng luồng đang đi qua $v$. Có ba thay đổi so với Edmonds–Karp:

1. **Đường đi được phép đi qua $v$ khi còn chỗ.** Đi *làm tăng* luồng qua $v$ chỉ hợp lệ nếu $c(v)-\text{through}(v)>0$.
2. **Nút cổ chai tính cả đỉnh.** $b$ là giá trị nhỏ nhất của sức chứa thặng dư trên các cung và của $c(v)-\text{through}(v)$ trên các đỉnh mà đường làm tăng luồng qua.
3. **Cập nhật $\text{through}(v)$ sau khi đẩy $b$ đơn vị.** Một đường tăng luồng có thể vào $v$ bằng cung thuận hoặc bằng cung ngược (hủy luồng), và rời $v$ cũng theo một trong hai cách. Luồng qua $v$ **tăng** $b$ nếu vào và ra đều bằng cung thuận, **giảm** $b$ nếu vào và ra đều bằng cung ngược, và **không đổi** trong hai trường hợp còn lại.

Quy tắc thứ ba cho thấy điều khó nhất: thuật toán tìm đường phải **nhớ đỉnh được vào bằng cung nào**, nên không thể chỉ tìm kiếm trên các đỉnh $v$. Cách cài đặt gọn là tìm kiếm trên các trạng thái $(v,\text{in})$ và $(v,\text{out})$. Trạng thái $(v,\text{in})$ nghĩa là đã tới $v$ bằng một cung thuận và chưa dùng sức chứa của $v$; trạng thái $(v,\text{out})$ nghĩa là sắp rời $v$. Có bốn loại bước đi:

- $(v,\text{out})\to(w,\text{in})$ theo cung $(v,w)$ còn sức chứa thặng dư: tăng $f(v,w)$.
- $(v,\text{in})\to(v,\text{out})$ nếu $c(v)-\text{through}(v)>0$: dùng sức chứa của $v$, tăng $\text{through}(v)$.
- $(v,\text{in})\to(u,\text{out})$ nếu $f(u,v)>0$: hủy luồng trên cung $(u,v)$.
- $(v,\text{out})\to(v,\text{in})$ nếu $\text{through}(v)>0$: trả lại sức chứa của $v$, giảm $\text{through}(v)$.

Hàm dưới đây dùng BFS trên các trạng thái này (nên vẫn là Edmonds–Karp), lấy $b$ là giá trị nhỏ nhất của bốn loại sức chứa thặng dư dọc đường, rồi cập nhật theo loại bước đi. Nó không sửa `capacity` và trả về giá trị luồng, luồng trên từng cung và $\text{through}$.

<figure class="listing" id="listing-8-2"><pre><code data-code="flow_node_search"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-8-2">Đoạn mã 8-2</a>: Luồng cực đại với sức chứa trên đỉnh bằng cách sửa bước tìm đường</span></figcaption></figure>

<figure class="fig trace demo" data-trace="max_flow_node_search"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 8-2: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Hai cách thực chất là một**
>
> Các trạng thái $(v,\text{in})$, $(v,\text{out})$ của phép tìm kiếm chính là hai đỉnh của đồ thị đã tách ở Cách 2, và $c(v)-\text{through}(v)$ chính là sức chứa thặng dư của cung nội bộ. Cách 1 làm điều đó ngay trong lúc tìm đường mà không dựng đồ thị mới; vì vậy hai hàm luôn cho cùng giá trị luồng.

### Cách 2: đổi đồ thị

Thay mỗi đỉnh $v$ (khác $s,t$) bằng hai đỉnh $v_{\text{in}}$, $v_{\text{out}}$ nối bằng một cung $v_{\text{in}}\to v_{\text{out}}$ có sức chứa $c(v)$. Mọi cung $(u,v)$ cũ được thay bằng cung $u_{\text{out}}\to v_{\text{in}}$ với sức chứa $c(u,v)$. Khi đó mọi luồng đi qua $v$ phải đi qua cung mới, nên sức chứa của nó chính là giới hạn của đỉnh, và **giữ nguyên toàn bộ thuật toán luồng**.

<figure class="fig" id="figure-8-3"><svg aria-label="Tách đỉnh v thành v-in và v-out nối bằng một cung có sức chứa c(v)" class="gsvg" role="img" viewBox="0 0 700 220">
<defs><marker id="ah83" markerHeight="9" markerWidth="9" orient="auto" refX="8" refY="4.5"><path d="M0,0 L9,4.5 L0,9 z" style="fill:var(--muted);stroke:none"></path></marker></defs>
<g style="marker-end:url(#ah83)">
<line x1="58" x2="132" y1="66" y2="100"></line><line x1="58" x2="132" y1="154" y2="120"></line>
<line x1="168" x2="242" y1="100" y2="66"></line><line x1="168" x2="242" y1="120" y2="154"></line>
<line x1="388" x2="438" y1="66" y2="94"></line><line x1="388" x2="438" y1="154" y2="126"></line>
<line x1="484" x2="566" y1="110" y2="110"></line>
<line x1="612" x2="642" y1="94" y2="68"></line><line x1="612" x2="642" y1="126" y2="152"></line>
</g>
<g><circle cx="40" cy="60" r="18"></circle><text x="40" y="65">u</text></g>
<g><circle cx="40" cy="160" r="18"></circle><text x="40" y="165">u′</text></g>
<g><circle cx="150" cy="110" r="18"></circle><text x="150" y="115">v</text></g>
<g><circle cx="260" cy="60" r="18"></circle><text x="260" y="65">w</text></g>
<g><circle cx="260" cy="160" r="18"></circle><text x="260" y="165">w′</text></g>
<text x="150" y="150">c(v)</text>
<g><circle cx="370" cy="60" r="18"></circle><text x="370" y="65">u</text></g>
<g><circle cx="370" cy="160" r="18"></circle><text x="370" y="165">u′</text></g>
<g><circle cx="460" cy="110" r="24"></circle><text x="460" y="115">v<tspan dy="4" style="font-size:10px">in</tspan></text></g>
<g><circle cx="590" cy="110" r="24"></circle><text x="590" y="115">v<tspan dy="4" style="font-size:10px">out</tspan></text></g>
<g><circle cx="660" cy="60" r="18"></circle><text x="660" y="65">w</text></g>
<g><circle cx="660" cy="160" r="18"></circle><text x="660" y="165">w′</text></g>
<text x="525" y="100">c(v)</text>
<text x="150" y="25">Trước</text><text x="520" y="25">Sau</text>
</svg><figcaption><span class="caption"><a class="caption-label" href="#figure-8-3">Hình 8-3</a>: Tách đỉnh $v$: mọi cung vào $v$ trỏ tới $v_{\text{in}}$, mọi cung ra xuất phát từ $v_{\text{out}}$, và cung giữa hai đỉnh mới mang sức chứa $c(v)$.</span></figcaption></figure>

Đoạn mã dưới đây thực hiện phép biến đổi rồi gọi lại `max_flow` của Đoạn mã 8-1. Đỉnh được đặt tên là cặp `(v, 'in')` và `(v, 'out')`, nên kiểu của đỉnh gốc không ảnh hưởng. Hàm `bottleneck_vertices` cho biết đỉnh nào nằm trong lát cắt cực tiểu, tức đỉnh nào thực sự giới hạn luồng.

<figure class="listing" id="listing-8-3"><pre><code data-code="flow_node"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-8-3">Đoạn mã 8-3</a>: Luồng cực đại với sức chứa trên đỉnh bằng cách tách đỉnh</span></figcaption></figure>

<figure class="fig trace demo" data-trace="max_flow_node_cap,bottleneck_vertices"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 8-3: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

Ví dụ (cả hai hàm cho cùng kết quả): mạng dùng ở trên với $c(a)=5$ và $c(b)=7$. Tổng luồng ra khỏi $\\{a,b\\}$ không thể vượt quá $5+7=12$, và $12$ đạt được ($s\to a\to t$ năm đơn vị, $s\to b\to t$ bảy đơn vị), nên kết quả là $12$ thay vì $18$ và lát cắt cực tiểu gồm hai cung nội bộ của $a$ và $b$. Nếu chỉ $a$ bị giới hạn ở mức $3$, đỉnh $b$ vẫn nhận tối đa $10$, nên kết quả là $13$ và chỉ $a$ nằm trong lát cắt.

```python
cap = {'s': {'a': 10, 'b': 10}, 'a': {'b': 2, 't': 8}, 'b': {'t': 10}, 't': {}}
flow, res = max_flow_node_cap(cap, {'a': 5, 'b': 7}, 's', 't')
print(flow, bottleneck_vertices(res, {'a': 5, 'b': 7}, 's'))
# 12 ['a', 'b']
flow, res = max_flow_node_cap(cap, {'a': 3}, 's', 't')
print(flow, bottleneck_vertices(res, {'a': 3}, 's'))
# 13 ['a']

# Listing 8-2: same value
flow, f, through = max_flow_node_search(cap, {'a': 5, 'b': 7}, 's', 't')
print(flow, through['a'], through['b'])
# 12 5 7
```

<span class="caption" id="table-8-2"><a class="caption-label" href="#table-8-2">Bảng 8-2</a>: Hai cách giải bài toán sức chứa trên đỉnh</span>

| Tiêu chí | Cách 1: đổi thuật toán | Cách 2: đổi đồ thị |
| --- | --- | --- |
| Ý tưởng | theo dõi luồng qua từng đỉnh trong lúc tăng luồng | tách $v$ thành $v_{\text{in}}\to v_{\text{out}}$ với sức chứa $c(v)$ |
| Thuật toán luồng | sửa bước tìm đường và nút cổ chai (Đoạn mã 8-2) | dùng nguyên `max_flow` (Đoạn mã 8-3) |
| Cỡ bài toán | $n$ đỉnh, $m$ cung | $2n$ đỉnh, $m+n$ cung: cùng bậc độ phức tạp |
| Rủi ro | dễ sai khi đường đi vào hoặc ra bằng cung ngược; cần trạng thái $(v,\text{in})$, $(v,\text{out})$ | thấp; chỉ cần đặt tên đỉnh mới không trùng nhau |
| Khi nào dùng | đề yêu cầu giữ nguyên đồ thị, hoặc cần luồng trên từng cung gốc và $\text{through}$ | mặc định |

## Cài đặt

```python
def max_matching(left, right, edges):
    # also in Listing 8-1
    cap = {'S': {u: 1 for u in left}, 'T': {}}
    for u in left:
        cap[u] = {}
    for v in right:
        cap[v] = {'T': 1}
    for u, v in edges:
        cap[u][v] = 1
    return max_flow(cap, 'S', 'T')[0]
```

Tên `'S'` và `'T'` không được trùng với tên đỉnh có sẵn; nếu trùng, đổi sang một giá trị khác như `('src',)`.

> **Độ phức tạp**
>
> Với ghép cặp, luồng nguyên cực đại không vượt quá $\min(|L|,|R|)$ nên Ford–Fulkerson tốn $O\bigl(m\cdot\min(|L|,|R|)\bigr)$; thuật toán chuyên dụng Hopcroft–Karp đạt $O(m\sqrt{n})$ nhưng nằm ngoài phạm vi của sách.

<div class="quiz" data-bank="flow-node"></div>

<div class="jumps" data-ex="ex-flow"></div>
