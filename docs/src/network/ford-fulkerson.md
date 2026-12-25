# Ford–Fulkerson

## Thuật toán

Ford–Fulkerson là phương pháp tăng luồng được mô tả ở [chương trước](flow-networks.md), với việc tìm đường tăng luồng bằng **DFS** trên đồ thị thặng dư. Thứ tự duyệt các cung kề quyết định đường nào được chọn, nên các bước trung gian phụ thuộc vào thứ tự đó, còn giá trị luồng cuối cùng thì không.

> **Ford–Fulkerson$(G,s,t)$**
>
> 1. Khởi tạo đồ thị thặng dư $G_f$ bằng $G$ (cung ngược có sức chứa $0$); $\text{flow}\leftarrow0$.
> 2. Dùng DFS tìm một đường $P$ từ $s$ đến $t$ chỉ đi qua các cung có $c_f>0$. Nếu không có, dừng.
> 3. $b\leftarrow\min_{(u,v)\in P}c_f(u,v)$.
> 4. Với mỗi cung $(u,v)\in P$: $c_f(u,v)\leftarrow c_f(u,v)-b$ và $c_f(v,u)\leftarrow c_f(v,u)+b$.
> 5. $\text{flow}\leftarrow\text{flow}+b$; quay lại bước 2.

<figure class="fig trace" data-trace="ff" id="figure-8-1"><figcaption><span class="caption"><a class="caption-label" href="#figure-8-1">Hình 8-1</a>: Theo dõi <code>max_flow</code> với DFS (Ford–Fulkerson)</span></figcaption></figure>

## Phân tích

> **Độ phức tạp**
>
> Với sức chứa nguyên, mỗi đường tăng luồng làm tăng giá trị luồng ít nhất $1$, nên số vòng lặp tối đa là $|f^{\*}|$; mỗi vòng DFS tốn $O(n+m)=O(m)$ nếu mọi đỉnh đều có cạnh. Do đó thời gian là $O\bigl(m\\,|f^{\*}|\bigr)$. Đây là thời gian **giả đa thức**: nó phụ thuộc vào giá trị của sức chứa, không chỉ kích thước đồ thị.

> **Trường hợp xấu**
>
> Xét mạng gồm $s\to a$, $s\to b$, $a\to t$, $b\to t$ mỗi cung có sức chứa $M$ lớn và cung $a\to b$ có sức chứa $1$. Nếu DFS luôn chọn đường $s\to a\to b\to t$ rồi đường $s\to b\to a\to t$ (qua cung ngược), mỗi vòng chỉ tăng được $1$ đơn vị và thuật toán cần $2M$ vòng thay vì $2$. Với sức chứa không nguyên, thuật toán thậm chí có thể không dừng. Edmonds–Karp loại bỏ hiện tượng này bằng cách chọn đường ngắn nhất.

## Hạn chế của Ford–Fulkerson

Phương pháp Ford–Fulkerson luôn cho đáp án đúng khi nó dừng, nhưng việc dừng và tốc độ dừng không được đảm bảo tốt:

1. **Thời gian giả đa thức.** Số vòng lặp có thể tỉ lệ với giá trị sức chứa, không chỉ với kích thước đồ thị: hai cung có sức chứa $10^{9}$ cùng một cung giữa có sức chứa $1$ có thể buộc thuật toán chạy $2\cdot10^{9}$ vòng (xem ghi chú “Trường hợp xấu”).
2. **Hiệu năng phụ thuộc thứ tự duyệt.** DFS không cam kết gì về độ dài của đường tăng luồng, nên một đầu vào đối nghịch luôn có thể ép mỗi vòng chỉ tăng được một đơn vị.
3. **Sức chứa không nguyên.** Với sức chứa vô tỉ, ví dụ kinh điển cho thấy thuật toán có thể không bao giờ dừng, và dãy giá trị luồng hội tụ về một số nhỏ hơn luồng cực đại.

> **Cách khắc phục: Edmonds–Karp**
>
> Chỉ cần chọn đường tăng luồng có **ít cung nhất**, tức thay DFS bằng **BFS**. Đó là [Edmonds–Karp](edmonds-karp.md): số lần tăng luồng tối đa $O(nm)$ và thời gian $O(nm^{2})$, không phụ thuộc vào giá trị sức chứa, và đúng cho cả sức chứa thực. Cần nhớ cho đúng: **DFS là của Ford–Fulkerson, BFS là của Edmonds–Karp**.

## Cài đặt

Hàm `max_flow` dưới đây dùng chung cho Ford–Fulkerson và Edmonds–Karp; tham số `bfs=False` chọn duyệt kiểu ngăn xếp.

<figure class="listing" id="listing-8-1"><pre><code data-code="flow"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-8-1">Đoạn mã 8-1</a>: Luồng cực đại, lát cắt cực tiểu và ghép cặp trên đồ thị hai phía</span></figcaption></figure>

<figure class="fig trace demo" data-trace="min_cut,max_matching"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 8-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - `capacity[u][v]` là dict hai tầng; đỉnh có thể là số, chuỗi hay tuple. Hàm không sửa `capacity` mà làm việc trên bản sao `res`.
> - Vòng `for u in capacity` bổ sung cung ngược với sức chứa $0$ để mọi cung $(u,v)$ đều có $(v,u)$ trong `res`; nhờ vậy bước cập nhật `res[v][u] += b` không bao giờ gặp khóa thiếu.
> - `par` vừa là bảng cha để truy vết đường đi, vừa là tập đỉnh đã thăm.
> - Hàm trả về `res` để `min_cut` dùng lại: tập đỉnh còn tới được từ $s$ trong `res` là phía $S$ của lát cắt cực tiểu.

> **Lỗi thường gặp**
>
> - Đánh dấu đã thăm theo *cạnh* thay vì theo *đỉnh* trong DFS làm tăng thời gian mỗi vòng.
> - Dùng đệ quy cho DFS trên đồ thị lớn gây tràn ngăn xếp; bản trên dùng ngăn xếp tường minh.
> - Lấy giá trị luồng bằng tổng sức chứa các cung ra khỏi $s$: đó chỉ là chặn trên.

<div class="quiz" data-bank="ford-fulkerson"></div>

<div class="jumps" data-ex="ex-flow"></div>
