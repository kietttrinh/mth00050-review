# Heap

## Định nghĩa

Một **max-heap** là cây nhị phân **đủ** (complete) mà hoặc rỗng, hoặc thỏa hai điều kiện:

- giá trị ở gốc lớn hơn hoặc bằng giá trị của các con;
- hai cây con của gốc cũng là max-heap.

Min-heap định nghĩa tương tự với gốc là giá trị nhỏ nhất. Vì là cây đủ nên heap được lưu gọn trong một mảng đánh số từ $1$: con của nút $i$ là $2i$ và $2i+1$, cha của nút $i$ là $\lfloor i/2\rfloor$. Gốc là giá trị lớn nhất nên đọc max tốn $O(1)$.

> **Heap không phải BST**
>
> Heap không sắp thứ tự giữa con trái và con phải, nên in-order của heap không tăng dần; không được nhầm heap với cây tìm kiếm nhị phân.

## Lấy phần tử lớn nhất (pop)

> **Pop$()$ trên max-heap**
>
> 1. $\max\leftarrow$ giá trị ở gốc.
> 2. Đưa phần tử cuối mảng lên gốc và xóa vị trí cuối.
> 3. Heapify từ gốc: chừng nào giá trị còn nhỏ hơn con lớn nhất của nó thì đổi chỗ với con lớn nhất đó.
> 4. Trả về $\max$.

> **Chưa xác nhận**
>
> Bảng ghi “swap the new value to the root” nhưng không nói rõ phần tử nào được đưa lên gốc. Cách hiểu trên (phần tử cuối mảng, tức lá phải nhất ở mức cuối) là cách chuẩn, nhưng chi tiết này nên được hỏi lại giảng viên nếu có trong đề.

**Ví dụ.** Heap có mảng $[9,7,8,3,5,6]$. Pop lấy $9$ và đưa $6$ lên gốc, được $[6,7,8,3,5]$. Số $6$ đổi chỗ với con lớn hơn là $8$, được $[8,7,6,3,5]$, và dừng vì $6$ không còn con.

<figure class="fig trace" data-trace="heap" id="figure-6-4"><figcaption><span class="caption"><a class="caption-label" href="#figure-6-4">Hình 6-4</a>: Theo dõi <code>sift_down</code> sau một lần <code>pop</code></span></figcaption></figure>

## Phân tích

> **Độ phức tạp**
>
> - **Push và pop**: đi dọc một nhánh, tối đa bằng chiều cao $\approx\log_2n$ lần đổi chỗ, nên $O(\log n)$.
> - **Dựng heap** từ một mảng bằng cách đẩy xuống lần lượt từ nút $\lfloor n/2\rfloor$ về nút $1$ chỉ tốn $O(n)$: một nút ở độ cao $h$ đi xuống tối đa $h$ bước và có không quá $\lceil n/2^{h+1}\rceil$ nút như vậy, nên tổng chi phí là $\sum_{h\ge0}\dfrac{n}{2^{h+1}}\\,h=O(n)$. Đẩy từng phần tử vào heap rỗng thì tốn $O(n\log n)$.

## Cài đặt

<figure class="listing" id="listing-6-2"><pre><code data-code="heap"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-6-2">Đoạn mã 6-2</a>: Max-heap tự cài đặt và build_heap</span></figcaption></figure>

<figure class="fig trace demo" data-trace="MaxHeap.__init__,MaxHeap.push,MaxHeap.pop,build_heap"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 6-2: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

Đoạn mã 6-2 còn có `peek` (đọc khóa lớn nhất mà không lấy ra, $O(1)$) và `__len__` (số phần tử, để dùng `len(h)`). Lấy từ heap rỗng gây `IndexError`, nên kiểm tra `len(h) > 0` trước khi `pop` hoặc `peek`.

## Min-heap tự cài đặt

Min-heap giống max-heap đến từng dòng, chỉ đảo chiều hai phép so sánh: trong `push`, phần tử được đổi chỗ với cha khi cha **lớn hơn** nó; trong `sift_down_min`, phần tử đi xuống con **nhỏ hơn**. Gốc `a[1]` là khóa nhỏ nhất. Cấu trúc mảng đánh số từ $1$ và các hàm `push`, `pop`, `peek`, `__len__` giữ nguyên như ở max-heap, nên hai lớp dùng giống hệt nhau.

<figure class="listing" id="listing-6-3"><pre><code data-code="minheap"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-6-3">Đoạn mã 6-3</a>: Min-heap tự cài đặt</span></figcaption></figure>

<figure class="fig trace demo" data-trace="MinHeap.__init__,MinHeap.push,MinHeap.pop,MinHeap.peek,MinHeap.__len__,heap_min"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 6-3: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

> **Một lớp cho cả hai**
>
> Nếu đề không bắt cài hai lớp, có thể viết một lớp duy nhất nhận hàm so sánh, hoặc lưu khóa đã đổi dấu trong min-heap để có max-heap. Hai lớp riêng dễ đọc và dễ chứng minh đúng hơn, nên được dùng ở đây.

## Cách dùng MinHeap và MaxHeap tự cài đặt

Tạo heap rỗng, đẩy từng phần tử bằng `push`, rồi đọc đỉnh bằng `peek` hoặc lấy ra bằng `pop`. Mảng `h.a` lưu heap theo đúng thứ tự trong bộ nhớ (ô $0$ bỏ trống), nên so sánh được với hình vẽ cây. Dưới đây là kết quả chạy thật của đoạn mã.

```python
h = MinHeap()
for x in [5, 3, 8, 1, 9, 2]:
    h.push(x)
h.a
# [None, 1, 3, 2, 5, 9, 8]
h.peek()
# 1
len(h)
# 6
h.pop()
# 1
h.pop()
# 2
h.a
# [None, 3, 5, 8, 9]

# lấy hết phần tử ra: các khóa ra theo thứ tự tăng dần
out = []
while len(h) > 0:
    out.append(h.pop())
out
# [3, 5, 8, 9]
```

```python
m = MaxHeap()
for x in [5, 3, 8, 1, 9, 2]:
    m.push(x)
m.a
# [None, 9, 8, 5, 1, 3, 2]
m.peek()
# 9
m.pop()
# 9
m.pop()
# 8
m.a
# [None, 5, 3, 2, 1]
```

> **Hay nhầm**
>
> - Cùng một dãy đẩy vào nhưng min-heap và max-heap có mảng khác nhau; chỉ gốc được đảm bảo là nhỏ nhất (hoặc lớn nhất), các vị trí còn lại không sắp thứ tự.
> - `h.a[1]` là gốc vì ô $0$ bỏ trống; với `heapq` gốc là `h[0]`.
> - Hai khóa phải so sánh được với nhau. Với bộ ba `(độ ưu tiên, thứ tự đến, phần tử)` thì phần tử cuối không bao giờ bị so sánh.

## Dùng thư viện heapq

Module `heapq` biến một `list` thành min-heap tại chỗ. Khác với các lớp trên, danh sách đánh số từ $0$: con của $i$ là $2i+1$ và $2i+2$, và khóa nhỏ nhất là `h[0]`. Không có lớp heap riêng: ta giữ một list và gọi các hàm của `heapq` trên nó.

<span class="caption" id="table-6-3"><a class="caption-label" href="#table-6-3">Bảng 6-3</a>: Các hàm hay dùng của heapq</span>

| Việc cần làm | Lời gọi | Chi phí |
| --- | --- | --- |
| Thêm phần tử | `heapq.heappush(h, x)` | $O(\log n)$ |
| Lấy khóa nhỏ nhất ra | `heapq.heappop(h)` | $O(\log n)$ |
| Đọc khóa nhỏ nhất | `h[0]` | $O(1)$ |
| Biến list thành heap | `heapq.heapify(a)` | $O(n)$ |
| Thêm rồi lấy ra | `heapq.heappushpop(h, x)` | $O(\log n)$ |
| Lấy ra rồi thêm | `heapq.heapreplace(h, x)` | $O(\log n)$ |
| $k$ phần tử lớn nhất hoặc nhỏ nhất | `heapq.nlargest(k, a)`, `heapq.nsmallest(k, a)` | $O(n\log k)$ |

### Min-heap

```python
import heapq

h = []
for x in [5, 3, 8, 1, 9, 2]:
    heapq.heappush(h, x)
h
# [1, 3, 2, 5, 9, 8]
h[0]
# 1
heapq.heappop(h)
# 1
heapq.heappop(h)
# 2
h
# [3, 5, 8, 9]
len(h)
# 4

# có sẵn một list: heapify đưa nó về dạng heap trong O(n)
a = [5, 3, 8, 1, 9, 2]
heapq.heapify(a)
a
# [1, 3, 2, 5, 9, 8]
```

Mảng `[1, 3, 2, 5, 9, 8]` của `heapq` chính là mảng `[None, 1, 3, 2, 5, 9, 8]` của `MinHeap` bỏ ô $0$: hai cách cài đặt đẩy và đổi chỗ giống nhau.

### Max-heap bằng cách đổi dấu

`heapq` chỉ có min-heap. Muốn max-heap, đẩy $-x$ vào heap; khóa nhỏ nhất của heap là số đối của khóa lớn nhất, nên khi đọc hay lấy ra thì đổi dấu lại. Với phần tử không phải số, dùng cặp `(-khóa, phần tử)`.

```python
mx = []
for x in [5, 3, 8, 1, 9, 2]:
    heapq.heappush(mx, -x)
-mx[0]
# 9
-heapq.heappop(mx)
# 9
-heapq.heappop(mx)
# 8
mx
# [-5, -3, -2, -1]
```

### Bộ ba (độ ưu tiên, thứ tự đến, phần tử)

Heap so sánh cả bộ. Nếu hai độ ưu tiên bằng nhau thì Python so sánh tiếp thành phần thứ hai, nên thêm một số đếm tăng dần `next(tie)` làm thành phần thứ hai: nó vừa phân định thứ tự đến trước đi trước, vừa bảo đảm thành phần thứ ba (có thể không so sánh được, như một dict hay một đỉnh) không bao giờ bị so sánh.

```python
from itertools import count

tie = count()
tasks = []
heapq.heappush(tasks, (2, next(tie), 'write'))
heapq.heappush(tasks, (1, next(tie), 'read'))
heapq.heappush(tasks, (2, next(tie), 'test'))
heapq.heappop(tasks)
# (1, 1, 'read')
heapq.heappop(tasks)
# (2, 0, 'write')
heapq.heappop(tasks)
# (2, 2, 'test')
```

### Lấy k phần tử lớn nhất hoặc nhỏ nhất

```python
nums = [5, 3, 8, 1, 9, 2]
heapq.nlargest(3, nums)
# [9, 8, 5]
heapq.nsmallest(3, nums)
# [1, 2, 3]
heapq.nsmallest(2, ['pear', 'fig', 'banana'], key=len)
# ['fig', 'pear']

# heappushpop: thêm rồi lấy ra khóa nhỏ nhất, nhanh hơn push rồi pop
pairs = [(2, 'b'), (1, 'a')]
heapq.heapify(pairs)
heapq.heappushpop(pairs, (0, 'z'))
# (0, 'z')
# heapreplace: lấy khóa nhỏ nhất ra rồi mới thêm
heapq.heapreplace(pairs, (5, 'e'))
# (1, 'a')
pairs
# [(2, 'b'), (5, 'e')]
```

<figure class="listing" id="listing-6-4"><pre><code data-code="heapq_use"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-6-4">Đoạn mã 6-4</a>: Sắp xếp bằng heap, max-heap bằng cách đổi dấu, k phần tử lớn nhất và hàng đợi ưu tiên bằng heapq</span></figcaption></figure>

<figure class="fig trace demo" data-trace="heap_sort,heap_sort_desc,k_largest,run_tasks"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 6-4: heap vẽ theo list của <code>heapq</code>, đánh số từ $0$.</span></figcaption></figure>

> **Dùng loại nào**
>
> Tự cài đặt khi đề yêu cầu hoặc để hiểu cơ chế; dùng `heapq` khi viết bài giải thật (Dijkstra, Prim, top-$k$): ngắn, ít lỗi và chạy bằng mã C nên nhanh hơn. Trong Dijkstra và Prim, khóa là cặp (khoảng cách, đỉnh) nên không cần đổi dấu.

<div class="jumps" data-ex="ex-heap"></div>
