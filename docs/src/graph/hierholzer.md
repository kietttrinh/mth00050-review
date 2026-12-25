# Hierholzer

## Ý tưởng

Từ một đỉnh có bậc chẵn, nếu đi theo các cạnh chưa dùng thì chỉ có thể bị kẹt tại chính đỉnh xuất phát (mọi đỉnh khác luôn còn một cạnh để ra khi đã vào bằng một cạnh). Kết quả của một lần đi như vậy là một chu trình đóng, nhưng có thể chưa dùng hết cạnh. Các cạnh còn sót lại tạo thành những chu trình con xuất phát từ các đỉnh nằm trên chu trình đã có; thuật toán ghép chúng vào đúng chỗ.

### Dạng nối chu trình con (cách trình bày trên lớp)

1. Từ $v_x=C$, đi tùy ý đến khi quay về $C$; ở ví dụ 1 ta được $C\to D\to G\to H\to C\to B\to A\to C$. Tập cạnh chưa dùng $UE=\\{DH,HD\\}$.
2. Quay lui dọc chu trình, đẩy các cạnh vào ngăn xếp theo thứ tự $AC,BA,CB,HC$, và dừng tại đỉnh đầu tiên còn cạnh thuộc $UE$; ở đây là $v_i=H$.
3. Từ $H$, tìm chu trình chỉ dùng cạnh trong $UE$: $H\to D\to H$.
4. Khi $UE$ rỗng, lấy lần lượt các cạnh trong ngăn xếp ghép vào kết quả ($HC,CB,BA,AC$); nếu chưa rỗng thì quay lại bước 2.

Kết quả: $C\to D\to G\to H\to D\to H\to C\to B\to A\to C$, đủ $9$ cạnh.

### Dạng ngăn xếp đỉnh (dùng trong bài thực hành)

Dạng này tương đương và dễ cài đặt hơn.

> **Hierholzer$(G,s)$**
>
> 1. $\text{stack}\leftarrow[s]$; $\text{kết\\\_quả}\leftarrow[\\,]$.
> 2. Chừng nào ngăn xếp khác rỗng: gọi $v$ là đỉnh trên cùng.
> 3. Nếu $v$ còn cạnh chưa dùng $(v,w)$: đánh dấu cạnh đã dùng và đẩy $w$ vào ngăn xếp.
> 4. Ngược lại: lấy $v$ ra khỏi ngăn xếp và thêm vào $\text{kết\\\_quả}$.
> 5. Đảo ngược $\text{kết\\\_quả}$.

<figure class="fig trace" data-trace="hier" id="figure-4-1"><figcaption><span class="caption"><a class="caption-label" href="#figure-4-1">Hình 4-1</a>: Theo dõi <code>_hierholzer</code> trên đồ thị ví dụ 1, xuất phát từ $C$</span></figcaption></figure>

Cạnh xanh lá: đã đi nhưng chưa chốt. Cạnh xanh dương: đã chốt vào kết quả. Hai cạnh song song $DH$ được vẽ cong.

## Phân tích

> **Vì sao phải đảo kết quả**
>
> Một đỉnh chỉ được ghi vào kết quả khi nó đã hết cạnh, tức là các đỉnh được ghi theo thứ tự từ cuối chu trình về đầu. Các chu trình con được chèn đúng chỗ vì chúng được xử lý (lấy ra khỏi ngăn xếp) trước khi quay về đỉnh bên dưới trong ngăn xếp.

> **Độ phức tạp $O(m)$**
>
> Mỗi cạnh bị đánh dấu dùng đúng một lần. Nếu mỗi đỉnh có một con trỏ vào danh sách kề chỉ tiến, không lùi, tổng công việc quét kề là $O(m)$. Mỗi đỉnh được đẩy vào và lấy ra khỏi ngăn xếp một số lần bằng số cạnh được dùng để đến nó, tổng cộng $m+1$ lần đẩy. Do đó thời gian là $O(m)$ (cộng $O(n)$ để khởi tạo). Với đồ thị có hướng, thuật toán không đổi, chỉ bỏ bước xóa chiều ngược.

## Cài đặt

<figure class="listing" id="listing-4-2"><pre><code data-code="euler"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-4-2">Đoạn mã 4-2</a>: Hierholzer cho đồ thị vô hướng và có hướng, đường đi và chu trình</span></figcaption></figure>

<figure class="fig trace demo" data-trace="odd_vertices,euler_circuit,euler_path,euler_circuit_directed"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 4-2: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - Mã sao chép đồ thị vào `adj` vì thuật toán *xóa* cạnh; sửa trực tiếp đầu vào là lỗi phổ biến.
> - `adj[u].pop()` lấy một cạnh chưa dùng và `adj[v].remove(u)` xóa chiều ngược (đồ thị vô hướng). Phép `remove` tốn $O(\deg v)$ nên tổng thời gian có thể lớn hơn $O(m)$ trên đồ thị dày; để đạt đúng $O(m)$, dùng chỉ số cạnh và mảng đánh dấu như ở cài đặt của Fleury.
> - Điều kiện cuối `len(path) == m + 1` phát hiện trường hợp còn cạnh ở một thành phần liên thông khác.
> - `euler_path` chọn đỉnh bậc lẻ làm điểm xuất phát; với chu trình có thể xuất phát từ đỉnh bất kỳ có cạnh.

> **Lỗi thường gặp**
>
> - Quên đảo ngược kết quả, hoặc ghi đỉnh lúc đẩy vào ngăn xếp thay vì lúc lấy ra.
> - Khi xóa cạnh vô hướng, chỉ xóa một chiều.
> - Không kiểm tra điều kiện Euler ([Đoạn mã 4-1](euler.md)) trước khi chạy: thuật toán vẫn trả về một dãy đỉnh, nhưng dãy đó không phải đường đi Euler.

Hàm lõi `_hierholzer` xoá cạnh khỏi `adj` trong khi chạy. Nếu truyền thẳng đồ thị gốc thay cho bản sao, dữ liệu vào bị phá hủy:

```python,not_desired_behavior
g = {'A': ['B', 'C'], 'B': ['A', 'C'], 'C': ['A', 'B']}
print(_hierholzer(g, 'A'))
# ['A', 'C', 'B', 'A']
print(g)
# {'A': [], 'B': [], 'C': []}: every edge has been deleted
```

Vì vậy `euler_circuit` dựng `adj` là bản sao của đồ thị trước khi gọi hàm lõi.

<div class="quiz" data-bank="hierholzer"></div>

<div class="jumps" data-ex="ex-euler"></div>
