# Bellman–Ford

## Ý tưởng

Bellman–Ford giải bài toán một nguồn cho phép trọng số âm. Thay vì chọn đỉnh theo nhãn nhỏ nhất, thuật toán **nới lỏng mọi cạnh** và lặp lại $n-1$ lần.

> **Bellman–Ford$(G,s)$**
>
> 1. $d[v]\leftarrow\infty$ với mọi $v$; $d[s]\leftarrow0$.
> 2. Lặp $n-1$ lần: với mỗi cạnh $(u,v)$ có $d[u]\ne\infty$, nới lỏng $d[v]\leftarrow\min(d[v],d[u]+w(u,v))$.
> 3. Duyệt thêm một lần nữa: nếu còn cạnh $(u,v)$ nới lỏng được thì có chu trình âm tới được từ $s$.

Ví dụ dưới đây có cạnh âm và cần $3$ vòng nới lỏng thì các nhãn ổn định.

<figure class="fig trace" data-trace="bf" id="figure-3-2"><figcaption><span class="caption"><a class="caption-label" href="#figure-3-2">Hình 3-2</a>: Theo dõi <code>bellman_ford</code> trên đồ thị có cạnh âm</span></figcaption></figure>

## Phân tích

> **Vì sao $n-1$ vòng là đủ**
>
> Một đường đi ngắn nhất đơn giản có tối đa $n-1$ cạnh. Bằng quy nạp theo $i$: sau vòng thứ $i$, mọi đỉnh có đường ngắn nhất dùng nhiều nhất $i$ cạnh đã có nhãn đúng, bất kể thứ tự duyệt cạnh trong mỗi vòng. Nếu tồn tại chu trình âm tới được từ $s$ thì nhãn của các đỉnh trên chu trình tiếp tục giảm sau mọi vòng, nên vòng thứ $n$ vẫn nới lỏng được ít nhất một cạnh. Ngược lại, nếu không có chu trình âm thì sau $n-1$ vòng không còn cạnh nào nới lỏng được.

> **Độ phức tạp**
>
> $n-1$ vòng, mỗi vòng quét $m$ cạnh: $O(nm)$. Dừng sớm khi một vòng không làm thay đổi nhãn nào giúp thuật toán chạy nhanh hơn nhiều trong thực tế; biến thể dùng hàng đợi gọi là SPFA.

## Cài đặt

<figure class="listing" id="listing-3-2"><pre><code data-code="bf"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-3-2">Đoạn mã 3-2</a>: Bellman–Ford với phát hiện chu trình âm</span></figcaption></figure>

> **Lỗi thường gặp**
>
> - Nới lỏng cạnh xuất phát từ đỉnh còn nhãn $\infty$: $\infty+(-3)$ vẫn là $\infty$ trong Python, nhưng so sánh có thể cho kết quả khó hiểu; luôn kiểm tra `d[u] != INF`.
> - Báo chu trình âm khi chu trình đó không tới được từ nguồn: chỉ các chu trình âm *tới được từ $s$* mới ảnh hưởng đến kết quả.

<div class="jumps" data-ex="ex-bf"></div>
