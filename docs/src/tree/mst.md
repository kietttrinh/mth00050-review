# Cây khung nhỏ nhất

## Định nghĩa

Cho đồ thị vô hướng, liên thông, có trọng số $G=(V,E)$. Một **cây khung** (spanning tree) là đồ thị con $T=(V,E')$ với $E'\subseteq E$ mà $T$ là một cây và chứa mọi đỉnh của $G$; do đó $T$ có đúng $n-1$ cạnh. **Cây khung nhỏ nhất** (minimum spanning tree, MST) là cây khung có tổng trọng số
$$w(T)=\sum_{e\in E'}w(e)$$
nhỏ nhất. MST có thể không duy nhất, nhưng tổng trọng số của nó thì duy nhất.

## Đồ thị ví dụ trên lớp

Đồ thị có $n=10$ đỉnh $A,\dots,J$ nên MST có $9$ cạnh. Các cạnh và trọng số (suy từ bảng Kruskal trên lớp):

<span class="caption" id="table-7-1"><a class="caption-label" href="#table-7-1">Bảng 7-1</a>: Các cạnh của đồ thị ví dụ xếp theo trọng số</span>

| Trọng số | $2$ | $3$ | $4$ | $5$ | $6$ | $7$ | $8$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Cạnh | $AC$, $BJ$, $JE$ | $CD$, $DB$, $JH$ | $AD$, $JI$ | $DJ$, $AB$, $FG$, $FH$ | $GH$ | $EF$, $HI$, $DE$ | $EH$ |

Minh họa sau chạy hai thuật toán trên đồ thị này; cả hai cho tổng trọng số $29$.

<figure class="fig trace" data-trace="prim,kruskal" id="figure-7-1"><figcaption><span class="caption"><a class="caption-label" href="#figure-7-1">Hình 7-1</a>: Theo dõi <code>prim</code> và <code>kruskal</code> trên cùng một đồ thị</span></figcaption></figure>

## Hai chiến lược tham lam

- [**Prim**](prim.md) nuôi một cây từ một đỉnh xuất phát; mỗi bước chọn cạnh nhẹ nhất nối một đỉnh trong cây với một đỉnh ngoài cây.
- [**Kruskal**](kruskal.md) sắp xếp mọi cạnh theo trọng số tăng dần và nhận lần lượt từng cạnh nếu nó không tạo chu trình với các cạnh đã chọn; việc kiểm tra dựa trên cấu trúc [Union–Find](union-find.md).

> **Tính chất lát cắt (cut property)**
>
> Chia tập đỉnh thành hai phần không rỗng $(A,B)$ bất kỳ. Nếu $e$ là một cạnh nhẹ nhất trong các cạnh đi qua lát cắt này thì tồn tại một MST chứa $e$. Prim luôn chọn cạnh nhẹ nhất qua lát cắt (trong cây $|$ ngoài cây); Kruskal chọn cạnh nhẹ nhất có hai đầu thuộc hai thành phần khác nhau, tức là cạnh nhẹ nhất qua một lát cắt nào đó. Vì vậy mọi lựa chọn của hai thuật toán đều an toàn.

## Các tính chất thường được hỏi

- **Tính duy nhất.** Nếu mọi cạnh có trọng số phân biệt thì MST duy nhất. Nếu có trọng số trùng nhau thì MST có thể không duy nhất, và Prim, Kruskal có thể cho các tập cạnh khác nhau (nhưng cùng tổng trọng số).
- **Cạnh nhẹ nhất duy nhất tại một đỉnh.** Nếu một cạnh là cạnh nhẹ nhất duy nhất kề một đỉnh $v$ thì nó thuộc mọi MST (áp dụng tính chất lát cắt với lát cắt $(\\{v\\},V\setminus\\{v\\})$).
- **Giảm trọng số một cạnh ngoài MST.** MST đổi khi và chỉ khi trọng số mới nhỏ hơn trọng số lớn nhất trên đường đi giữa hai đầu mút của cạnh đó trong MST hiện tại.
- **Tăng trọng số một cạnh trong MST.** MST đổi khi và chỉ khi tồn tại một cạnh ngoài MST nối hai phần của cây (sau khi bỏ cạnh đó) với trọng số nhỏ hơn trọng số mới.
- **Tính chất nút cổ chai.** Đường đi duy nhất giữa $u$ và $v$ trên MST cực tiểu hóa trọng số cạnh lớn nhất trong mọi đường đi giữa $u$ và $v$. Đường đi ngắn nhất theo tổng trọng số không nhất thiết có tính chất này.
- **Cạnh bắt buộc và cạnh bị cấm.** Cạnh bắt buộc: chạy Kruskal hoặc Prim với cạnh đó được chọn sẵn ở bước đầu. Cạnh bị cấm: chạy lại trên đồ thị đã bỏ cạnh đó (nếu đồ thị còn liên thông) rồi so sánh tổng trọng số với MST gốc.
- **Cây khung lớn nhất.** Sắp xếp cạnh theo trọng số *giảm* dần trong Kruskal.
- **Biến đổi trọng số.** Với $w'=w+c$ hoặc $w'=kw$ ($k>0$), tập các MST không đổi. Với $w'=-w$, MST của $w'$ là cây khung lớn nhất của đồ thị gốc. Với $w'=w^{2}$, tập MST không đổi khi mọi trọng số $\ge0$ (phép bình phương bảo toàn thứ tự), nhưng có thể đổi khi có trọng số âm.

<details class="proof">
<summary>Chứng minh: trọng số phân biệt thì MST duy nhất</summary>

Giả sử có hai MST khác nhau $T_1\ne T_2$. Gọi $e$ là cạnh nhẹ nhất thuộc hiệu đối xứng $T_1\\,\triangle\\,T_2$, chẳng hạn $e\in T_1\setminus T_2$. Thêm $e$ vào $T_2$ tạo ra đúng một chu trình; chu trình này có một cạnh $f\notin T_1$ (nếu không $T_1$ chứa chu trình), tức $f\in T_2\setminus T_1$. Vì $e$ nhẹ nhất trong hiệu đối xứng và các trọng số phân biệt nên $w(f)>w(e)$. Khi đó $T_2-f+e$ là cây khung có tổng nhỏ hơn $w(T_2)$, mâu thuẫn với tính nhỏ nhất của $T_2$.

</details>

<div class="jumps" data-ex="ex-mst"></div>
