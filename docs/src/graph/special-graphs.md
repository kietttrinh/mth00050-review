# Đồ thị đặc biệt, cầu và đỉnh cắt

## Một số lớp đồ thị

<span class="caption" id="table-1-3"><a class="caption-label" href="#table-1-3">Bảng 1-3</a>: Một số lớp đồ thị đặc biệt</span>

| Lớp | Định nghĩa | Tính chất |
| --- | --- | --- |
| Đồ thị đầy đủ $K_n$ | đồ thị đơn, mọi cặp đỉnh phân biệt đều kề nhau | $\deg(v)=n-1$ với mọi $v$; $m=\dfrac{n(n-1)}{2}$. Cấm cả khuyên lẫn cạnh song song. |
| Đồ thị hai phía | $V=V_1\cup V_2$, $V_1\cap V_2=\varnothing$, và **mọi** cạnh nối một đỉnh của $V_1$ với một đỉnh của $V_2$ | tương đương với việc không chứa chu trình độ dài lẻ |
| Hai phía đầy đủ $K_{p,q}$ | đồ thị hai phía với $\|V_1\|=p$, $\|V_2\|=q$, mọi cặp đỉnh khác phía đều kề nhau | $m=pq$ |
| Đồ thị vòng $C_n$ | $n\ge 3$, liên thông, mọi đỉnh có bậc $2$ | $m=n$; hình trên bảng là $C_6$ |

> **Các định nghĩa dễ viết thiếu**
>
> - **Hai phía.** Phát biểu “mỗi đỉnh của $V_1$ có láng giềng trong $V_2$” chưa đủ; phải cấm mọi cạnh có cả hai đầu mút trong cùng một tập.
> - **Đồ thị vòng.** Chỉ có điều kiện “mọi đỉnh bậc $2$” thì đồ thị có thể gồm nhiều vòng rời nhau, chẳng hạn hai tam giác không chung đỉnh; vì vậy phải thêm điều kiện liên thông.

## Cầu và đỉnh cắt

Trong đồ thị liên thông $G$:

- **Cầu** (bridge) là cạnh mà khi bỏ đi thì số thành phần liên thông tăng lên.
- **Đỉnh cắt** (cut vertex) là đỉnh mà khi bỏ đi cùng các cạnh liên thuộc thì số thành phần liên thông tăng lên.

Hình bên dưới là tam giác $ABC$ nối với một đường đi hai cạnh $C$–$D$–$E$. Cả hai cạnh $CD$ và $DE$ là cầu, còn $C$ và $D$ là đỉnh cắt. Ba cạnh của tam giác không là cầu vì nằm trên một chu trình.

<figure class="fig" id="figure-1-1"><svg aria-label="Tam giác ABC nối với đường đi C-D-E" class="gsvg" role="img" viewBox="0 0 440 170">
<line x1="60" x2="60" y1="35" y2="135"></line><line x1="60" x2="150" y1="35" y2="85"></line><line x1="60" x2="150" y1="135" y2="85"></line>
<line class="br" x1="150" x2="270" y1="85" y2="85"></line><line class="br" x1="270" x2="390" y1="85" y2="85"></line>
<g><circle cx="60" cy="35" r="17"></circle><text x="60" y="40">A</text></g>
<g><circle cx="60" cy="135" r="17"></circle><text x="60" y="140">B</text></g>
<g class="cv"><circle cx="150" cy="85" r="17"></circle><text x="150" y="90">C</text></g>
<g class="cv"><circle cx="270" cy="85" r="17"></circle><text x="270" y="90">D</text></g>
<g><circle cx="390" cy="85" r="17"></circle><text x="390" y="90">E</text></g>
</svg><figcaption><span class="caption"><a class="caption-label" href="#figure-1-1">Hình 1-1</a>: Cạnh đỏ là cầu; đỉnh viền cam là đỉnh cắt.</span></figcaption></figure>

> **Cạnh song song không là cầu**
>
> Nếu hai đỉnh được nối bởi hai cạnh song song thì bỏ một cạnh vẫn còn cạnh kia nối chúng, nên không cạnh nào trong hai cạnh này là cầu. Lưu ý này quan trọng khi cài đặt Fleury trên đa đồ thị: kiểm tra cầu phải theo *chỉ số cạnh*, không theo cặp đỉnh.

## Cài đặt

Cách kiểm tra đơn giản nhất cho cầu và đỉnh cắt là thử bỏ từng đối tượng rồi đếm lại số thành phần liên thông. Thời gian là $O\bigl(m(n+m)\bigr)$ cho cầu và $O\bigl(n(n+m)\bigr)$ cho đỉnh cắt, đủ cho các đồ thị cỡ vừa. Thuật toán Tarjan dựa trên DFS đạt $O(n+m)$ nhưng nằm ngoài phạm vi môn học.

<figure class="listing" id="listing-1-2"><pre><code data-code="special"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-1-2">Đoạn mã 1-2</a>: Nhận dạng đồ thị đặc biệt, tìm cầu và đỉnh cắt</span></figcaption></figure>

<figure class="fig trace demo" data-trace="two_coloring,is_complete,is_cycle_graph,is_complete_bipartite,count_components,DSU.find,find_bridges,find_cut_vertices"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 1-2: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Giải thích mã**
>
> - `two_coloring` tô màu xen kẽ bằng BFS; gặp cạnh nối hai đỉnh cùng màu tức là có chu trình lẻ, đồ thị không hai phía.
> - `count_components` dùng cấu trúc Union–Find tối giản để đếm thành phần; tham số `skip` bỏ qua một cạnh theo chỉ số, nên cạnh song song được xử lý đúng.
> - Đỉnh cắt yêu cầu số thành phần *sau khi bỏ đỉnh* lớn hơn số ban đầu; việc bỏ một đỉnh cô lập làm giảm số thành phần nên không được tính là đỉnh cắt.

<div class="jumps" data-ex="ex-repr"></div>
