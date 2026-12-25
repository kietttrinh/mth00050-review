# Chứng minh thường gặp

Các chứng minh dưới đây là những kết quả được dùng làm cơ sở cho thuật toán trong sách. Mỗi chứng minh được viết gọn; bấm vào tiêu đề để mở.

## Đồ thị

<details class="proof">
<summary>Bổ đề bắt tay và số đỉnh bậc lẻ chẵn</summary>

Mỗi cạnh có hai đầu nên đóng góp $2$ vào tổng bậc: $\sum_{v}\deg v=2m$ là số chẵn. Tổng bậc các đỉnh bậc chẵn là số chẵn, nên tổng bậc các đỉnh bậc lẻ cũng chẵn; một tổng các số lẻ chỉ chẵn khi có một số chẵn các số hạng. Vậy số đỉnh bậc lẻ là số chẵn.

</details>

<details class="proof">
<summary>Hai phía khi và chỉ khi không có chu trình độ dài lẻ</summary>

($\Rightarrow$) Trong đồ thị hai phía mỗi cạnh đổi phía, nên một chu trình đóng đổi phía một số chẵn lần, tức có độ dài chẵn. ($\Leftarrow$) Chạy BFS từ mỗi thành phần và tô màu theo tính chẵn lẻ của khoảng cách tới gốc. Nếu một cạnh nối hai đỉnh cùng màu, thì hai đường BFS từ gốc đến hai đỉnh đó có cùng tính chẵn lẻ; đi theo hai đường đến tổ tiên chung gần nhất rồi quay lại bằng cạnh này cho một chu trình có độ dài lẻ, mâu thuẫn.

</details>

<details class="proof">
<summary>Điều kiện Euler (vô hướng, chu trình)</summary>

**Cần.** Mỗi lần chu trình đi qua một đỉnh nó dùng hai cạnh phân biệt, nên bậc mọi đỉnh chẵn. **Đủ.** Từ một đỉnh đi theo các cạnh chưa dùng. Mọi đỉnh có bậc chẵn nên khi vào một đỉnh khác đỉnh xuất phát luôn còn một cạnh để ra; do đó chỉ có thể kẹt tại đỉnh xuất phát, và ta được một chu trình $C$. Nếu còn cạnh chưa dùng, do đồ thị liên thông có một đỉnh của $C$ còn cạnh chưa dùng; đồ thị gồm các cạnh còn lại vẫn có mọi bậc chẵn, nên lặp lại để được chu trình con xuất phát từ đỉnh đó và ghép vào $C$. Quá trình dừng khi hết cạnh.

</details>

<details class="proof">
<summary>Đường đi Euler hở có đúng hai đỉnh bậc lẻ</summary>

Thêm một cạnh nối hai đầu mút $u,v$ của đường đi; đường đi trở thành chu trình Euler của đồ thị mới, nên mọi đỉnh của đồ thị mới có bậc chẵn. Bỏ cạnh vừa thêm làm $\deg u$ và $\deg v$ giảm $1$, nên chúng là hai đỉnh bậc lẻ duy nhất. Chiều ngược lại suy ra bằng cách thêm cạnh nối hai đỉnh bậc lẻ rồi áp dụng điều kiện chu trình.

</details>

<details class="proof">
<summary>Định lý Ore</summary>

Phản chứng: giả sử tồn tại đồ thị thỏa điều kiện nhưng không có chu trình Hamilton; thêm cạnh cho đến khi đồ thị cực đại với tính chất này (thêm cạnh chỉ làm tăng bậc nên điều kiện vẫn đúng). Hai đỉnh không kề $v_1,v_n$ phải tồn tại, và thêm cạnh $v_1v_n$ tạo chu trình Hamilton, nên có đường Hamilton $v_1v_2\ldots v_n$. Đặt $A=\\{i:\\,v_1\sim v_{i+1}\\}$ và $B=\\{i:\\,v_i\sim v_n\\}$, hai tập con của $\\{1,\ldots,n-1\\}$ có $|A|=\deg v_1$ và $|B|=\deg v_n$. Vì $\deg v_1+\deg v_n\ge n>n-1$ nên $A\cap B\neq\varnothing$, tức có $i$ với $v_1\sim v_{i+1}$ và $v_i\sim v_n$. Khi đó $v_1v_{i+1}\ldots v_nv_i\ldots v_1$ là chu trình Hamilton, mâu thuẫn.

</details>

## Cây

<details class="proof">
<summary>Cây có $n$ đỉnh thì có $n-1$ cạnh</summary>

Quy nạp theo $n$. Với $n=1$ có $0$ cạnh. Cây có $n\ge2$ đỉnh có ít nhất hai lá (hai đầu mút của đường đi dài nhất). Bỏ một lá cùng cạnh duy nhất của nó, ta được cây $n-1$ đỉnh, có $n-2$ cạnh theo giả thiết quy nạp. Cộng lại, cây ban đầu có $n-1$ cạnh.

</details>

<details class="proof">
<summary>Cây nhị phân đầy có $L=I+1$</summary>

Đếm cạnh hai cách. Mỗi nút trong có đúng $2$ con nên số cạnh là $2I$. Cây có $L+I$ đỉnh nên số cạnh là $L+I-1$. Từ $L+I-1=2I$ suy ra $L=I+1$.

</details>

<details class="proof">
<summary>Tính chất lát cắt của cây khung nhỏ nhất</summary>

Cho lát cắt $(A,B)$ và cạnh nhẹ nhất $e$ qua lát cắt. Lấy một MST $T$ không chứa $e$. Thêm $e$ vào $T$ tạo một chu trình; chu trình này đi qua lát cắt ở một cạnh khác $e'$ với $w(e')\ge w(e)$. Thay $e'$ bằng $e$ cho một cây khung có tổng không lớn hơn, nên vẫn là MST và chứa $e$.

</details>

<details class="proof">
<summary>Tính đúng của Kruskal và Prim</summary>

Mỗi cạnh được Prim nhận là cạnh nhẹ nhất qua lát cắt (cây hiện tại, phần còn lại). Mỗi cạnh được Kruskal nhận là cạnh nhẹ nhất nối hai thành phần khác nhau, tức cạnh nhẹ nhất qua lát cắt (một thành phần, phần còn lại), vì mọi cạnh nhẹ hơn đã được xét và bị loại do nằm trong một thành phần. Theo tính chất lát cắt, mỗi lần nhận cạnh vẫn tồn tại một MST chứa tập cạnh đã chọn. Sau $n-1$ lần nhận, tập đã chọn là một cây khung và nó là MST.

</details>

## Đường đi ngắn nhất

<details class="proof">
<summary>Tính đúng của Dijkstra</summary>

Bất biến: mọi đỉnh trong tập đã cố định $F$ có nhãn bằng khoảng cách thật. Chọn $u\notin F$ có nhãn nhỏ nhất. Mọi đường từ $s$ đến $u$ rời $F$ tại một cạnh $(x,y)$ với $x\in F$, $y\notin F$; độ dài phần đường đến $y$ không nhỏ hơn $d[y]\ge d[u]$ (nhãn của $y$ đã được cập nhật qua $x$, và $u$ nhỏ nhất), và phần còn lại không âm vì $w\ge0$. Vậy $d[u]$ là khoảng cách thật, bất biến được giữ khi thêm $u$ vào $F$. Với cạnh âm, phần còn lại có thể âm và lập luận này sụp đổ.

</details>

<details class="proof">
<summary>Bellman–Ford: $n-1$ vòng và chu trình âm</summary>

Sau vòng $i$, mọi đỉnh có đường ngắn nhất dùng không quá $i$ cạnh có nhãn đúng (quy nạp theo $i$). Đường ngắn nhất đơn giản có không quá $n-1$ cạnh nên $n-1$ vòng đủ. Nếu vòng thứ $n$ còn cải thiện được, nhãn chưa hội tụ, tức tồn tại một đường “ngắn hơn” dùng ít nhất $n$ cạnh; đường đó lặp lại một đỉnh, và phần chu trình lặp phải có trọng số âm.

</details>

## Luồng

<details class="proof">
<summary>Luồng cực đại bằng lát cắt cực tiểu</summary>

**Chiều dễ.** Giá trị luồng bằng lượng luồng đi từ $S$ sang $T$ trừ lượng quay về, nên không vượt sức chứa lát cắt $c(S,T)$. **Chiều khó.** Khi hết đường tăng luồng, đặt $S$ là tập đỉnh còn tới được từ $s$ trong đồ thị thặng dư. Mọi cung $S\to T$ đầy ($c_f=0$) và mọi cung $T\to S$ có luồng $0$, nên luồng bằng đúng sức chứa của lát cắt $(S,T)$. Do đó luồng này cực đại và lát cắt này cực tiểu.

</details>

<details class="proof">
<summary>Edmonds–Karp dừng sau $O(nm)$ lần tăng luồng</summary>

Khoảng cách $\delta(v)$ từ $s$ trong đồ thị thặng dư không giảm: một lần tăng luồng chỉ thêm các cung ngược dọc một đường ngắn nhất, và cung ngược $(v,u)$ của cung $(u,v)$ trên đường ngắn nhất có $\delta(u)=\delta(v)-1$ nên không thể rút ngắn khoảng cách nào. Mỗi lần tăng có một cung tới hạn $(u,v)$ bị bão hòa. Để $(u,v)$ lại tới hạn, trước đó cung ngược $(v,u)$ phải nằm trên một đường ngắn nhất, tức $\delta(u)$ đã tăng ít nhất $2$ so với lần đầu. Vì $\delta(u)\le n$, mỗi cung tới hạn không quá $n/2$ lần; với $O(m)$ cung, số lần tăng luồng là $O(nm)$.

</details>
