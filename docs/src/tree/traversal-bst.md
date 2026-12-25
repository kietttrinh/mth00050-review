# Duyệt cây và cây tìm kiếm nhị phân

## Duyệt cây nhị phân

Phép duyệt cây nhị phân thăm mỗi nút đúng một lần. Ba kiểu duyệt đệ quy chỉ khác nhau ở thời điểm thăm nút so với hai cây con.

<span class="caption" id="table-6-2"><a class="caption-label" href="#table-6-2">Bảng 6-2</a>: Các kiểu duyệt cây nhị phân</span>

| Kiểu duyệt | Thứ tự | Kết quả trên cây ví dụ |
| --- | --- | --- |
| Tiền thứ tự (pre-order) | Nút – Trái – Phải | $A\\,B\\,D\\,E\\,C\\,G\\,H$ |
| Trung thứ tự (in-order) | Trái – Nút – Phải | $D\\,B\\,E\\,A\\,G\\,C\\,H$ |
| Hậu thứ tự (post-order) | Trái – Phải – Nút | $D\\,E\\,B\\,G\\,H\\,C\\,A$ |
| Theo mức (level-order) | từng mức, từ trái sang phải | $A\\,B\\,C\\,D\\,E\\,G\\,H$ |

Cây ví dụ có gốc $A$ với hai con $B,C$; $B$ có hai con $D,E$; $C$ có hai con $G,H$. Đây là cây hoàn hảo cao $2$. Duyệt theo mức chính là BFS trên cây, còn tiền thứ tự chính là DFS trên cây.

> **Ba phép duyệt đệ quy**
>
> 1. PreOrder$(x)$: nếu $x\neq\text{null}$ thì thăm $x$; PreOrder$(x.\text{trái})$; PreOrder$(x.\text{phải})$.
> 2. InOrder$(x)$: nếu $x\neq\text{null}$ thì InOrder$(x.\text{trái})$; thăm $x$; InOrder$(x.\text{phải})$.
> 3. PostOrder$(x)$: nếu $x\neq\text{null}$ thì PostOrder$(x.\text{trái})$; PostOrder$(x.\text{phải})$; thăm $x$.

<figure class="fig trace" data-trace="pre,in,post,level" id="figure-6-3"><figcaption><span class="caption"><a class="caption-label" href="#figure-6-3">Hình 6-3</a>: Theo dõi các phép duyệt trên cây ví dụ</span></figcaption></figure>

**Dựng cây từ hai kết quả duyệt.** Phần tử đầu của kết quả pre-order là gốc; vị trí của gốc trong kết quả in-order chia các nút còn lại thành nửa trái và nửa phải; lặp lại cho từng nửa. Một kết quả duyệt đơn lẻ không đủ để xác định cây duy nhất.

## Cây tìm kiếm nhị phân (BST)

Cây tìm kiếm nhị phân là cây nhị phân thỏa điều kiện: với mọi nút $x$, mọi giá trị trong cây con trái nhỏ hơn $x$ và mọi giá trị trong cây con phải lớn hơn $x$ (giả sử các giá trị khác nhau); trên bảng viết “Left $<$ node $<$ Right”. Hệ quả trực tiếp: **duyệt in-order cho dãy tăng dần**.

> **Lỗi thường gặp**
>
> Chỉ so sánh nút với hai con trực tiếp là chưa đủ. Điều kiện phải đúng với **toàn bộ** cây con, nên khi kiểm tra một cây có là BST hay không cần truyền khoảng $(\mathit{lo},\mathit{hi})$ xuống các cây con.

### Các thao tác

- **Tìm kiếm**: so sánh với nút hiện tại, đi sang trái nếu nhỏ hơn và sang phải nếu lớn hơn.
- **Chèn**: đi như tìm kiếm cho đến khi gặp vị trí rỗng và đặt nút mới vào đó.
- **Xóa** có ba trường hợp: nút lá (bỏ đi); nút một con (nối con lên thế chỗ); nút hai con (thay giá trị bằng nút nhỏ nhất của cây con phải, hoặc lớn nhất của cây con trái, rồi xóa nút đó).

> **Độ phức tạp**
>
> Tìm, chèn và xóa đều đi một đường từ gốc xuống nên tốn $O(h)$, với $h$ là chiều cao. Với cây cân bằng $h\approx\log_2 n$; nếu chèn một dãy đã sắp thứ tự, cây suy biến thành danh sách và $h=n-1$, mọi thao tác thành $O(n)$.

## Cài đặt

<figure class="listing" id="listing-6-1"><pre><code data-code="bst"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-6-1">Đoạn mã 6-1</a>: BST, các phép duyệt (đệ quy và lặp), kiểm tra BST và dựng cây từ pre-order và in-order</span></figcaption></figure>

<figure class="fig trace demo" data-trace="Node.__init__,insert,search,delete,preorder,inorder,postorder,inorder_iter,height,is_bst,build_from_pre_in"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 6-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

<div class="jumps" data-ex="ex-tree"></div>
