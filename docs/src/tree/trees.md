# Cây và cây nhị phân

## Cây và rừng

Một **cây** (tree) là đồ thị vô hướng liên thông và không có chu trình. Khi đó số cạnh thỏa
$$m=n-1.\tag{1}$$
Một **rừng** (forest) là đồ thị không có chu trình; rừng có $k$ thành phần liên thông (mỗi thành phần là một cây) thì $m=n-k$. Trên bảng, rừng được ghi kèm “không liên thông”, tức có từ hai thành phần trở lên; nhiều tài liệu định nghĩa rộng hơn, khi đó một cây cũng là một rừng.

Bảng chỉ viết chiều “cây $\Rightarrow n-1$ cạnh”. Chiều ngược lại cần thêm một điều kiện. Với đồ thị $G$ có $n$ đỉnh, các mệnh đề sau tương đương:

1. $G$ là cây.
2. $G$ liên thông và có $n-1$ cạnh.
3. $G$ không có chu trình và có $n-1$ cạnh.
4. Giữa hai đỉnh bất kỳ của $G$ có đúng một đường đi đơn.

> **Lỗi thường gặp**
>
> Chỉ biết “có $n-1$ cạnh” là chưa đủ để kết luận đồ thị là cây. Một tam giác cộng một đỉnh cô lập có $4$ đỉnh, $3$ cạnh nhưng không liên thông.

## Cây có gốc

Chọn một đỉnh làm **gốc** (root) thì cây trở thành cây có gốc, và các cạnh được định hướng từ gốc xuống. Hình dưới là cây ví dụ trên lớp, với $11$ đỉnh và $10$ cạnh, khớp công thức (1).

<figure class="fig" id="figure-6-1"><svg aria-label="Cây có gốc A với 11 đỉnh" class="gsvg" role="img" viewBox="0 0 580 290">
<line class="lvl" x1="30" x2="500" y1="40" y2="40"></line><line class="lvl" x1="30" x2="500" y1="115" y2="115"></line><line class="lvl" x1="30" x2="500" y1="190" y2="190"></line><line class="lvl" x1="30" x2="500" y1="260" y2="260"></line>
<line x1="280" x2="160" y1="40" y2="115"></line><line x1="280" x2="400" y1="40" y2="115"></line>
<line x1="160" x2="100" y1="115" y2="190"></line><line x1="160" x2="220" y1="115" y2="190"></line>
<line x1="400" x2="340" y1="115" y2="190"></line><line x1="400" x2="460" y1="115" y2="190"></line>
<line x1="220" x2="160" y1="190" y2="260"></line><line x1="220" x2="220" y1="190" y2="260"></line><line x1="220" x2="280" y1="190" y2="260"></line>
<line x1="460" x2="460" y1="190" y2="260"></line>
<g><circle cx="280" cy="40" r="17"></circle><text x="280" y="45">A</text></g>
<g><circle cx="160" cy="115" r="17"></circle><text x="160" y="120">B</text></g>
<g><circle cx="400" cy="115" r="17"></circle><text x="400" y="120">C</text></g>
<g><circle cx="100" cy="190" r="17"></circle><text x="100" y="195">D</text></g>
<g><circle cx="220" cy="190" r="17"></circle><text x="220" y="195">E</text></g>
<g><circle cx="340" cy="190" r="17"></circle><text x="340" y="195">F</text></g>
<g><circle cx="460" cy="190" r="17"></circle><text x="460" y="195">G</text></g>
<g><circle cx="160" cy="260" r="17"></circle><text x="160" y="265">E<tspan class="sub" dy="4">1</tspan></text></g>
<g><circle cx="220" cy="260" r="17"></circle><text x="220" y="265">E<tspan class="sub" dy="4">2</tspan></text></g>
<g><circle cx="280" cy="260" r="17"></circle><text x="280" y="265">E<tspan class="sub" dy="4">3</tspan></text></g>
<g><circle cx="460" cy="260" r="17"></circle><text x="460" y="265">H</text></g>
<text class="lbl" x="518" y="44">mức 0</text><text class="lbl" x="518" y="119">mức 1</text><text class="lbl" x="518" y="194">mức 2</text><text class="lbl" x="518" y="264">mức 3</text>
</svg><figcaption><span class="caption"><a class="caption-label" href="#figure-6-1">Hình 6-1</a>: Cây có gốc $A$: mức của gốc là $0$, chiều cao của cây là $3$.</span></figcaption></figure>

<span class="caption" id="table-6-1"><a class="caption-label" href="#table-6-1">Bảng 6-1</a>: Thuật ngữ về cây có gốc</span>

| Khái niệm | Định nghĩa | Ví dụ trên Hình 6-1 |
| --- | --- | --- |
| Mức (level) | số cạnh trên đường đi từ gốc đến đỉnh; gốc ở mức $0$ | $H$ ở mức $3$ |
| Chiều cao (height) | mức lớn nhất, tức số cạnh của đường đi dài nhất từ gốc xuống lá | $3$ |
| Con (child) | đỉnh nối trực tiếp phía dưới | con của $B$: $\\{D,E\\}$ |
| Cha (parent) | đỉnh nối trực tiếp phía trên | cha của $D$: $B$ |
| Tổ tiên (ancestor) | các đỉnh trên đường từ gốc đến đỉnh đó, không kể chính nó | tổ tiên của $H$: $\\{A,C,G\\}$ |
| Hậu duệ (descendant) | mọi đỉnh nằm dưới đỉnh đó, không kể chính nó | hậu duệ của $C$: $\\{F,G,H\\}$ |
| Anh em (sibling) | các đỉnh cùng cha | anh em của $D$: $\\{E\\}$ |
| Bậc của nút | số con | $\deg(E)=3$ |
| Nút trong (internal) | bậc $\ge1$ | $\\{A,B,C,E,G\\}$ |
| Lá (leaf) | bậc $0$ | $\\{D,E_1,E_2,E_3,F,H\\}$ |

Kiểm tra bằng số: tổng số con của các nút là $2+2+2+3+1=10=m$, và số nút trong cộng số lá là $5+6=11=n$.

> **Lưu ý về quy ước**
>
> - **Bậc.** “Bậc” của một nút trong cây có gốc là số con, khác với bậc trong đồ thị vô hướng là số cạnh kề. Với $E$, bậc theo cây có gốc là $3$ còn bậc theo đồ thị là $4$ (vì còn cạnh lên $B$).
> - **Chiều cao.** Một số tài liệu đếm số mức nên được chiều cao lớn hơn $1$. Bảng trên lớp dùng quy ước mức từ $0$ đến $3$, tức chiều cao $3$ cho cây trên.

## Các loại cây nhị phân

Một **cây nhị phân** là cây có gốc mà mỗi nút có tối đa hai con, phân biệt con trái và con phải.

- **Đầy** (full): mỗi nút có đúng $0$ hoặc $2$ con.
- **Đủ** (complete): mọi mức trước mức cuối đều đầy nút, và mức cuối được lấp từ trái sang phải.
- **Hoàn hảo** (perfect): mọi nút trong đều có $2$ con và mọi lá cùng một mức. Cây hoàn hảo cao $h$ có $2^{h+1}-1$ nút và $2^{h}$ lá.

Ba loại này không tạo thành một chuỗi bao hàm. Cây hoàn hảo vừa đầy vừa đủ; nhưng “đầy” và “đủ” là hai tính chất **độc lập**, mỗi tính chất có thể đúng khi tính chất kia sai.

<figure class="fig" id="figure-6-2"><svg aria-label="Hai phản ví dụ độc lập" class="gsvg" role="img" viewBox="0 0 560 190">
<line x1="110" x2="60" y1="30" y2="90"></line><line x1="110" x2="160" y1="30" y2="90"></line><line x1="160" x2="130" y1="90" y2="150"></line><line x1="160" x2="190" y1="90" y2="150"></line>
<g><circle cx="110" cy="30" r="15"></circle><text x="110" y="35">A</text></g><g><circle cx="60" cy="90" r="15"></circle><text x="60" y="95">B</text></g><g><circle cx="160" cy="90" r="15"></circle><text x="160" y="95">C</text></g><g><circle cx="130" cy="150" r="15"></circle><text x="130" y="155">D</text></g><g><circle cx="190" cy="150" r="15"></circle><text x="190" y="155">E</text></g>
<line x1="410" x2="360" y1="30" y2="90"></line><line x1="410" x2="460" y1="30" y2="90"></line><line x1="360" x2="330" y1="90" y2="150"></line>
<g><circle cx="410" cy="30" r="15"></circle><text x="410" y="35">A</text></g><g><circle cx="360" cy="90" r="15"></circle><text x="360" y="95">B</text></g><g><circle cx="460" cy="90" r="15"></circle><text x="460" y="95">C</text></g><g><circle cx="330" cy="150" r="15"></circle><text x="330" y="155">D</text></g>
</svg><figcaption><span class="caption"><a class="caption-label" href="#figure-6-2">Hình 6-2</a>: Trái: cây đầy nhưng không đủ ($B$ là lá còn $C$ có hai con). Phải: cây đủ nhưng không đầy ($B$ chỉ có con trái).</span></figcaption></figure>

> **Cây nhị phân đầy: $L=I+1$**
>
> Gọi $L$ là số lá và $I$ là số nút trong. Mỗi nút trong có đúng $2$ con nên số cạnh là $2I$. Mặt khác cây có $L+I$ đỉnh nên số cạnh là $L+I-1$. Suy ra $L+I-1=2I$, tức
> $$L=I+1.\tag{2}$$

<div class="jumps" data-ex="ex-tree"></div>
