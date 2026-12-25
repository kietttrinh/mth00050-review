# Đường đi và chu trình Euler

## Định nghĩa

Một **đường đi Euler** (Euler trail) của đồ thị $G$ là đường đi đi qua mọi **cạnh** đúng một lần; nếu nó quay về đỉnh xuất phát thì gọi là **chu trình Euler** (Euler circuit). Bài toán Hamilton có hình thức tương tự nhưng yêu cầu đi qua mọi **đỉnh** đúng một lần (xem [Chương 5](hamilton-tsp.md)). Hai bài toán khác nhau về độ khó: kiểm tra và tìm đường đi Euler thuộc lớp $\mathrm{P}$, còn bài toán quyết định “có chu trình Hamilton hay không” là $\mathrm{NP}$-đầy đủ, nên chưa có thuật toán thời gian đa thức nào được biết.

## Định lý Euler

Cho đồ thị $G$ liên thông (khi kiểm tra liên thông, bỏ qua các đỉnh cô lập).

<span class="caption" id="table-4-1"><a class="caption-label" href="#table-4-1">Bảng 4-1</a>: Điều kiện tồn tại chu trình và đường đi Euler</span>

|  | Chu trình Euler | Đường đi Euler (không đóng) |
| --- | --- | --- |
| **Vô hướng** | mọi đỉnh có bậc chẵn | đúng hai đỉnh bậc lẻ; đường đi nối hai đỉnh này |
| **Có hướng** | $d^{+}(v)=d^{-}(v)$ với mọi $v$ | đúng hai đỉnh có $d^{+}\ne d^{-}$: đỉnh bắt đầu có $d^{+}-d^{-}=1$, đỉnh kết thúc có $d^{-}-d^{+}=1$, các đỉnh còn lại có $d^{+}=d^{-}$ |

> **Lý do của điều kiện cần**
>
> Mỗi lần đường đi đi qua một đỉnh không phải đầu mút, nó vào bằng một cạnh và ra bằng một cạnh khác, nên hai cạnh được dùng hết. Do đó mọi đỉnh ở giữa đường đi phải có bậc chẵn. Với chu trình, đỉnh xuất phát cũng có bậc chẵn vì cạnh đầu tiên và cạnh cuối cùng được ghép cặp. Với đường đi hở, đúng hai đầu mút có bậc lẻ. Chứng minh điều kiện đủ được trình bày ở chương [Chứng minh thường gặp](../review/proofs.md).

## Hai ví dụ trên lớp

### Ví dụ 1 (vô hướng, có cạnh song song)

Đồ thị gồm $9$ cạnh: $AB$, $BC$, $CA$, $CD$, $CH$, $DG$, $GH$ và hai cạnh song song $DH$. Các đỉnh $A$, $B$, $G$ có bậc $2$; các đỉnh $C$, $D$, $H$ có bậc $4$. Mọi bậc đều chẵn và đồ thị liên thông nên tồn tại chu trình Euler.

### Ví dụ 2 (có hướng, có khuyên)

Tập cạnh $\\{AB, AC, CC, CD, BD, DA, DE, BC, CE, EB, EF, FE\\}$, trong đó $CC$ là khuyên. Khuyên đóng góp $1$ vào $d^{+}(C)$ và $1$ vào $d^{-}(C)$.

<span class="caption" id="table-4-2"><a class="caption-label" href="#table-4-2">Bảng 4-2</a>: Bậc vào và bậc ra của đồ thị có hướng trong ví dụ 2</span>

<div class="table-wrapper"><table>
<thead><tr><th>Đỉnh</th><th>$d^{+}$</th><th>$d^{-}$</th><th>Vai trò</th></tr></thead>
<tbody>
<tr><td>$A$</td><td>$2$</td><td>$1$</td><td>bắt đầu ($d^{+}-d^{-}=1$)</td></tr>
<tr><td>$E$</td><td>$2$</td><td>$3$</td><td>kết thúc ($d^{-}-d^{+}=1$)</td></tr>
<tr><td>$B,C,D,F$</td><td colspan="2">bằng nhau ($2,3,2,1$)</td><td>còn lại</td></tr>
</tbody>
</table></div>

Tổng $\sum d^{+}=\sum d^{-}=12=m$, khớp bổ đề bắt tay. Vì đúng hai đỉnh mất cân bằng theo đúng chiều quy định, đồ thị có đường đi Euler từ $A$ đến $E$ (và không có chu trình Euler).

## Hai thuật toán tìm đường đi

<span class="caption" id="table-4-3"><a class="caption-label" href="#table-4-3">Bảng 4-3</a>: So sánh Fleury và Hierholzer</span>

| Thuật toán | Ý tưởng | Thời gian |
| --- | --- | --- |
| [Hierholzer](hierholzer.md) | đi tùy ý cho đến khi kẹt, rồi ghép các chu trình con bằng ngăn xếp | $O(m)$ |
| [Fleury](fleury.md) | ở mỗi đỉnh, ưu tiên cạnh không phải cầu của đồ thị các cạnh còn lại | $O(m^2)$ |

Ví dụ trên lớp cho $|V|=1000$ và đồ thị đầy đủ, tức $|E|=\dfrac{999\cdot1000}{2}=499\\,500$: Fleury cần cỡ $|E|^2\approx2{,}5\cdot10^{11}$ phép tính, còn Hierholzer chỉ cỡ $|E|\approx5\cdot10^{5}$. (Bảng trên lớp còn ghi $|E|\cdot|V|\approx5\cdot10^{8}$ như một ước lượng lỏng hơn cho Hierholzer.) Công cụ dưới đây cho phép thay đổi $n$.

<div class="tool"><h4>Số phép tính trên đồ thị đầy đủ $K_n$</h4>
<label>Số đỉnh $n$: <input id="eu-n" max="2000" min="10" step="10" type="range" value="1000"/> <b id="eu-nv">1000</b></label>
<div id="eu-out"></div>
</div>

## Kiểm tra điều kiện

Trước khi chạy bất kỳ thuật toán nào, ta kiểm tra điều kiện của định lý. Hàm `euler_kind` trả về `'circuit'`, `'path'` hoặc `None`.

<figure class="listing" id="listing-4-1"><pre><code data-code="euler_check"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-4-1">Đoạn mã 4-1</a>: Kiểm tra điều kiện Euler cho đồ thị vô hướng và có hướng</span></figcaption></figure>

<figure class="fig trace demo" data-trace="euler_kind,euler_kind_directed"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 4-1: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - Danh sách kề của đồ thị vô hướng chứa mỗi cạnh hai lần (và khuyên hai lần trong cùng một danh sách), nên `len(graph[v])` chính là bậc theo quy ước.
> - Chỉ các đỉnh có cạnh (`live`) phải nằm trong cùng một thành phần liên thông; đỉnh cô lập không ảnh hưởng đến sự tồn tại đường đi Euler.
> - Với đồ thị có hướng, điều kiện cân bằng bậc cùng với liên thông yếu là đủ; vì vậy hàm xét đồ thị vô hướng nền `und`.

> **Lỗi thường gặp**
>
> - Quên kiểm tra liên thông: mọi đỉnh bậc chẵn chưa đủ nếu các cạnh nằm ở hai thành phần.
> - Cạnh song song: đánh dấu cạnh “đã dùng” theo **chỉ số cạnh**, không theo cặp đỉnh.
> - Khuyên đóng góp $2$ vào bậc vô hướng, và $1$ vào mỗi $d^{+}$, $d^{-}$ khi có hướng.
> - Nhầm với Hamilton: Euler đi qua mọi cạnh, không đòi hỏi đi qua mọi đỉnh đúng một lần.

<div class="jumps" data-ex="ex-euler"></div>
