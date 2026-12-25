# Fleury

## Cầu và điều kiện chọn cạnh

Một **cầu** của đồ thị liên thông là cạnh mà khi bỏ đi làm đồ thị mất liên thông ([mục 1.2](special-graphs.md)). Thuật toán Fleury xây dựng đường đi Euler từng cạnh một, theo nguyên tắc: **không đi qua cầu nếu còn lựa chọn khác**. Lý do là sau khi đi qua một cầu thì không thể quay lại phần đồ thị ở phía bên kia, nên các cạnh còn lại ở phía đó sẽ không bao giờ được dùng.

> **Fleury$(G)$**
>
> 1. Kiểm tra điều kiện định lý Euler (liên thông và điều kiện bậc).
> 2. Chọn đỉnh xuất phát $u$: bất kỳ nếu tìm chu trình; đỉnh bậc lẻ (vô hướng) hoặc đỉnh có $d^{+}>d^{-}$ (có hướng) nếu tìm đường đi.
> 3. Tại đỉnh hiện tại $u$, chọn một cạnh chưa dùng $(u,v)$: nếu $u$ chỉ còn một cạnh thì lấy cạnh đó; nếu không, chọn một cạnh **không phải cầu** của đồ thị gồm các cạnh còn lại.
> 4. Đi theo cạnh đó đến $v$ và xóa cạnh khỏi đồ thị. Lặp lại bước 3 cho đến khi hết cạnh.

Các lựa chọn cạnh khác nhau cho các đường đi Euler khác nhau. Bản có hướng trong slide dùng cùng quy tắc, với điều kiện “bỏ cạnh $(u,v)$ không làm mất liên thông các cạnh còn lại”.

## Ví dụ 1 trên lớp

Đồ thị $9$ cạnh ở [Chương 4](euler.md), xuất phát từ $C$. Trace trên bảng như sau.

<span class="caption" id="table-4-4"><a class="caption-label" href="#table-4-4">Bảng 4-4</a>: Các bước của Fleury trên đồ thị ví dụ</span>

| Bước | Từ | Cạnh chọn | Ghi chú |
| --- | --- | --- | --- |
| 1 | $C$ | $CD$ | không là cầu (nằm trên chu trình $C$–$D$–$G$–$H$) |
| 2 | $D$ | $DH$ | một trong hai cạnh song song, không là cầu |
| 3 | $H$ | $HD$ | $HC$ là cầu, vì là đường nối duy nhất giữa tam giác $ABC$ và $\\{D,G,H\\}$ nên bị loại; $HD$ và $HG$ đều không là cầu, trace chọn $HD$ |
| 4–9 | $D$ | $DG,GH,HC,CB,BA,AC$ | ở $D$, $G$, $H$ chỉ còn một cạnh; khi về $C$ còn lại tam giác nên hai chiều đều hợp lệ, trace chọn $CB$ |

Chu trình Euler: $C\to D\to H\to D\to G\to H\to C\to B\to A\to C$. Minh họa bên dưới thực hiện đúng quy tắc này, thử các cạnh theo thứ tự liệt kê trong danh sách cạnh của ví dụ.

<figure class="fig trace" data-trace="fleury" id="figure-4-2"><figcaption><span class="caption"><a class="caption-label" href="#figure-4-2">Hình 4-2</a>: Theo dõi <code>fleury</code> trên đồ thị ví dụ 1 với cùng thứ tự cạnh</span></figcaption></figure>

Xanh dương: cạnh đã đi. Cam nét đứt: các cạnh ứng viên tại đỉnh hiện tại. Đỏ nét đứt: cạnh là cầu, bị bỏ qua. Xanh lá: cạnh vừa được chọn.

## Phân tích

> **Độ phức tạp $O(m^2)$**
>
> Đường đi gồm $m$ bước. Ở mỗi bước phải kiểm tra tính chất cầu của một số cạnh ứng viên bằng một lần duyệt đồ thị tốn $O(m)$. Tại mỗi đỉnh có nhiều hơn một cạnh còn lại, nhiều nhất một cạnh là cầu, nên mỗi bước kiểm tra tối đa hai cạnh. Tổng cộng $O(m^2)$, chậm hơn Hierholzer $O(m)$; vì vậy trong thực tế dùng Hierholzer, còn Fleury có giá trị minh họa ý tưởng.

## Cài đặt

Cài đặt dưới đây nhận danh sách đỉnh và danh sách cạnh nên xử lý đúng cạnh song song và khuyên. Cạnh được xét theo thứ tự trong danh sách; đổi thứ tự cạnh sẽ cho một đường đi Euler khác nhưng vẫn hợp lệ.

<figure class="listing" id="listing-4-3"><pre><code data-code="fleury"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-4-3">Đoạn mã 4-3</a>: Fleury trên đa đồ thị vô hướng</span></figcaption></figure>

> **Giải thích mã**
>
> - `inc[v]` lưu *chỉ số* các cạnh tại $v$, nhờ đó hai cạnh song song là hai phần tử khác nhau và việc “xóa cạnh” chỉ là đặt `used[i] = True`.
> - `is_bridge(i, u)` bỏ tạm cạnh `i` rồi kiểm tra đầu mút còn lại có còn tới được từ `u` hay không, bằng một lần DFS trên các cạnh chưa dùng.
> - Nếu `u` chỉ còn một cạnh thì lấy cạnh đó; trường hợp này cạnh đó có thể là cầu nhưng không còn lựa chọn khác.
> - Kiểm tra mở đầu (số đỉnh bậc lẻ bằng $0$ hoặc $2$) cùng với việc phát hiện “kẹt” ở giữa chừng thay cho bước kiểm tra liên thông riêng.

Ví dụ gọi hàm với dữ liệu ví dụ, xuất phát từ $C$:

```python
edges = [('C','D'), ('D','H'), ('D','H'), ('D','G'), ('G','H'),
         ('H','C'), ('C','B'), ('B','A'), ('A','C')]
fleury('ABCDGH', edges, 'C')
# ['C','D','H','D','G','H','C','B','A','C']
```

> **Lỗi thường gặp**
>
> - Kiểm tra cầu theo cặp đỉnh thay vì theo chỉ số cạnh: với cạnh song song kết luận sai.
> - Coi cạnh duy nhất còn lại tại một đỉnh là “cầu cấm đi”, làm thuật toán kẹt ở bước cuối.
> - Đường đi hở (không phải chu trình) phải bắt đầu ở đỉnh bậc lẻ.

<div class="quiz" data-bank="fleury"></div>

<div class="jumps" data-ex="ex-euler"></div>
