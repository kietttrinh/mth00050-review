# Union–Find

## Bài toán

Kruskal cần trả lời nhanh câu hỏi “hai đỉnh đã thuộc cùng một thành phần liên thông của các cạnh đã chọn hay chưa”, và sau đó hợp hai thành phần. Cấu trúc dữ liệu **tập rời nhau** (disjoint set union, DSU, hay Union–Find) quản lý một họ các tập rời nhau với hai thao tác:

- `find(x)`: trả về đại diện (gốc) của tập chứa $x$;
- `union(a, b)`: hợp hai tập chứa $a$ và $b$; trả về `False` nếu hai phần tử đã cùng tập.

Hai phần tử cùng tập khi và chỉ khi `find` trả về cùng một đại diện. Điều này cho phép kiểm tra **cạnh $(u,v)$ có tạo chu trình hay không**: cạnh tạo chu trình khi và chỉ khi $u$ và $v$ đã cùng thành phần.

## Cài đặt bằng rừng cây ngược

Mỗi tập là một cây ngược: mỗi phần tử lưu con trỏ tới cha, gốc trỏ tới chính nó. `find` đi lên theo con trỏ cha đến gốc; `union` nối gốc của tập này làm con của gốc của tập kia. Hai cải tiến làm thao tác gần như hằng số:

- **Nén đường đi** (path compression): trong `find`, cho các nút trên đường đi trỏ thẳng tới gốc (hoặc tới ông nội, như cài đặt dưới đây).
- **Hợp theo hạng** (union by rank): luôn nối cây thấp vào cây cao để chiều cao tăng chậm.

> **Độ phức tạp**
>
> Nếu chỉ áp dụng một trong hai cải tiến, thời gian trung bình mỗi thao tác là $O(\log n)$. Khi áp dụng cả hai, tổng thời gian cho $m$ thao tác là $O\bigl(m\\,\alpha(n)\bigr)$, trong đó $\alpha$ là hàm ngược Ackermann, tăng chậm đến mức $\alpha(n)\le4$ với mọi $n$ thực tế; vì vậy mỗi thao tác coi như $O(1)$ (phần chặn $\alpha(n)$ nằm ngoài tài liệu của lớp).

## Cài đặt

<figure class="listing" id="listing-7-2"><pre><code data-code="dsu"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-7-2">Đoạn mã 7-2</a>: Lớp DSU với nén đường đi và hợp theo hạng</span></figcaption></figure>

<figure class="fig trace demo" data-trace="DSU.__init__,DSU.find,DSU.union"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 7-2: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - `parent` và `rank` là dict nên phần tử có thể thuộc kiểu hashable bất kỳ (số, chuỗi, tuple).
> - `rank` là chặn trên của chiều cao cây, không phải kích thước; nó chỉ tăng khi hai cây cùng hạng được hợp.
> - `find` viết bằng vòng lặp thay vì đệ quy để tránh tràn ngăn xếp khi cây còn cao.

## Ví dụ: các tập trong quá trình chạy Kruskal

Ban đầu mỗi đỉnh là một tập riêng. Các cạnh được xét theo thứ tự tăng dần của trọng số; cột “Tập” cho biết các tập sau mỗi cạnh.

<span class="caption" id="table-7-3"><a class="caption-label" href="#table-7-3">Bảng 7-3</a>: Các tập rời nhau trong quá trình chạy Kruskal</span>

| Cạnh | Trọng số | Kết quả của `union` | Các tập có nhiều hơn một phần tử |
| --- | --- | --- | --- |
| $AC$ | $2$ | nhận | $\\{A,C\\}$ |
| $BJ$ | $2$ | nhận | $\\{A,C\\},\\{B,J\\}$ |
| $JE$ | $2$ | nhận | $\\{A,C\\},\\{B,J,E\\}$ |
| $CD$ | $3$ | nhận | $\\{A,C,D\\},\\{B,J,E\\}$ |
| $DB$ | $3$ | nhận (hợp hai tập) | $\\{A,B,C,D,E,J\\}$ |
| $JH$ | $3$ | nhận | $\\{A,B,C,D,E,H,J\\}$ |
| $AD$ | $4$ | bỏ ($A,D$ cùng tập) | không đổi |
| $JI$ | $4$ | nhận | $\\{A,B,C,D,E,H,I,J\\}$ |
| $DJ$, $AB$ | $5$ | bỏ (cùng tập) | không đổi |
| $FG$ | $5$ | nhận | thêm $\\{F,G\\}$ |
| $FH$ | $5$ | nhận (hợp hai tập) | tất cả $10$ đỉnh |

<div class="quiz" data-bank="dsu"></div>

<div class="jumps" data-ex="ex-mst"></div>
