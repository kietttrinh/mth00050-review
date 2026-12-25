# Kruskal

## Ý tưởng

Kruskal sắp xếp toàn bộ cạnh theo trọng số tăng dần, rồi xét lần lượt: nhận cạnh nếu hai đầu mút thuộc hai thành phần khác nhau của các cạnh đã chọn (tức không tạo chu trình), và bỏ cạnh trong trường hợp ngược lại.

> **Kruskal$(G)$**
>
> 1. Sắp xếp $E$ theo trọng số tăng dần (giảm dần nếu cần cây khung *lớn* nhất).
> 2. $T\leftarrow\varnothing$; khởi tạo DSU với mỗi đỉnh là một tập.
> 3. Với mỗi cạnh $e=(u,v)$ theo thứ tự: nếu $u$ và $v$ khác tập thì thêm $e$ vào $T$ và hợp hai tập.
> 4. Dừng khi $|T|=n-1$. Nếu hết cạnh mà $|T|\<n-1$ thì đồ thị không liên thông.

<figure class="fig trace" data-trace="kruskal" id="figure-7-3"><figcaption><span class="caption"><a class="caption-label" href="#figure-7-3">Hình 7-3</a>: Theo dõi <code>kruskal</code> trên đồ thị mười đỉnh</span></figcaption></figure>

## Trace trên đồ thị ví dụ

<span class="caption" id="table-7-4"><a class="caption-label" href="#table-7-4">Bảng 7-4</a>: Các bước của Kruskal trên đồ thị ví dụ</span>

| Cạnh | Trọng số | Chọn? | Chu trình tạo ra (với các cạnh đã chọn) |
| --- | --- | --- | --- |
| $AC$ | $2$ | ✓ (1) |  |
| $BJ$ | $2$ | ✓ (2) |  |
| $JE$ | $2$ | ✓ (3) |  |
| $CD$ | $3$ | ✓ (4) |  |
| $DB$ | $3$ | ✓ (5) |  |
| $JH$ | $3$ | ✓ (6) |  |
| $AD$ | $4$ | ✗ | $A$–$C$–$D$–$A$ |
| $JI$ | $4$ | ✓ (7) |  |
| $DJ$ | $5$ | ✗ | $D$–$B$–$J$–$D$ |
| $AB$ | $5$ | ✗ | $A$–$C$–$D$–$B$–$A$ |
| $FG$ | $5$ | ✓ (8) |  |
| $FH$ | $5$ | ✓ (9) |  |

Sau cạnh thứ $9$ thuật toán dừng; các cạnh còn lại ($GH$, $EF$, $HI$, $DE$, $EH$) không cần xét. Dòng $GH$ trên bảng chỉ để minh họa: nó sẽ bị loại vì tạo chu trình $F$–$G$–$H$–$F$. Tổng trọng số $29$, trùng với Prim. Các cạnh cùng trọng số có thể xét theo thứ tự tùy ý; thứ tự chỉ làm đổi cây khi MST không duy nhất.

> **Chu trình phải gồm các cạnh đã chọn**
>
> Khi giải thích vì sao loại một cạnh, chu trình nêu ra phải chỉ gồm các cạnh *đã được chọn*. Với cạnh $AB$, bảng gốc ghi chu trình gồm $AD$, $AB$, $DB$; nhưng $AD$ đã bị loại nên không thuộc các cạnh đã chọn. Chu trình đúng là $A$–$C$–$D$–$B$–$A$, gồm $AC$, $CD$, $DB$ và $AB$. Kết luận loại $AB$ vẫn đúng.

## Phân tích

> **Độ phức tạp $O(m\log m)$**
>
> - Sắp xếp $m$ cạnh tốn $O(m\log m)$, và đây là phần chiếm ưu thế.
> - Mỗi cạnh gọi một lần `union`, tức hai lần `find`, tốn $O(\alpha(n))$ mỗi lần; tổng $O(m\\,\alpha(n))$.
> - Vì $m\le n^{2}$ nên $\log m=O(\log n)$, do đó có thể viết $O(m\log n)$.

## Cài đặt

Kruskal dùng lớp `DSU` của [mục 7.2](union-find.md).

<figure class="listing" id="listing-7-3"><pre><code data-code="kruskal"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-7-3">Đoạn mã 7-3</a>: Kruskal với Union–Find</span></figcaption></figure>

> **Giải thích mã**
>
> - Danh sách cạnh có dạng `(u, v, w)`; `sorted(..., key=lambda e: e[2])` sắp theo trọng số. Sắp xếp của Python ổn định, nên các cạnh cùng trọng số giữ nguyên thứ tự nhập.
> - Giá trị trả về là `(tổng, danh_sách_cạnh)`; nếu `len(tree) < n - 1` thì đồ thị không liên thông và không có cây khung.
> - Muốn cây khung lớn nhất, thêm `reverse=True` vào `sorted`.

> **Lỗi thường gặp**
>
> - Kiểm tra chu trình bằng cách chỉ xem hai đầu mút đã được “thăm” chưa, thay vì xét thành phần liên thông: hai đỉnh đều đã thuộc cây nhưng ở hai thành phần khác nhau vẫn phải nhận cạnh.
> - Quên kiểm tra đồ thị liên thông trước khi kết luận có cây khung.
> - Dừng quá muộn hoặc quá sớm: điều kiện dừng là $|T|=n-1$.

<div class="quiz" data-bank="kruskal"></div>

<div class="jumps" data-ex="ex-mst"></div>
