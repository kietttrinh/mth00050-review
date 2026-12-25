# Floyd–Warshall

## Ý tưởng

Floyd–Warshall tính khoảng cách giữa **mọi cặp đỉnh**. Đánh số các đỉnh $1,\dots,n$ và gọi $d_k(i,j)$ là độ dài ngắn nhất từ $i$ đến $j$ khi chỉ cho phép dùng các đỉnh trung gian thuộc $\\{1,\dots,k\\}$. Một đường đi tối ưu hoặc không đi qua $k$, hoặc đi $i\to k\to j$ với hai đoạn con đều chỉ dùng các đỉnh trung gian trong $\\{1,\dots,k-1\\}$:
$$d_k(i,j)=\min\Bigl(d_{k-1}(i,j),\ d_{k-1}(i,k)+d_{k-1}(k,j)\Bigr).$$
Ở đây $d_0$ là ma trận trọng số cạnh trực tiếp ($d_0(i,i)=0$, $d_0(i,j)=\infty$ nếu không có cạnh). Đồ thị có chu trình âm khi và chỉ khi tồn tại $i$ sao cho $d(i,i)<0$ sau khi chạy xong.

<figure class="fig trace" data-trace="fw" id="figure-3-3"><figcaption><span class="caption"><a class="caption-label" href="#figure-3-3">Hình 3-3</a>: Theo dõi <code>floyd_warshall</code> trên đồ thị bốn đỉnh</span></figcaption></figure>

## Phân tích

> **Độ phức tạp**
>
> Ba vòng lặp lồng nhau, mỗi vòng $n$ lần: $O(n^3)$ thời gian và $O(n^2)$ bộ nhớ. Có thể cập nhật tại chỗ trên một ma trận duy nhất vì hàng $k$ và cột $k$ không thay đổi trong bước thứ $k$ (do $d_k(i,k)=d_{k-1}(i,k)$ khi không có chu trình âm).

> **Thứ tự vòng lặp**
>
> Vòng lặp theo $k$ **phải là vòng ngoài cùng**. Đổi thứ tự các vòng lặp là lỗi kinh điển và cho kết quả sai, vì khi đó $d_{k-1}$ chưa hoàn tất trên toàn bộ các cặp $(i,j)$.

Xét đồ thị có đường đi ngắn nhất $A \to D \to C \to B$ với độ dài $1+3+5=9$. Khi $k$ là vòng trong cùng, cặp $(A,B)$ được xử lý trước khi $d(D,B)$ được tính, nên kết quả vẫn là $\infty$:

```python,not_desired_behavior
V = ['A', 'B', 'C', 'D']
d = {u: {v: INF for v in V} for u in V}
for u in V:
    d[u][u] = 0
d['A']['D'] = 1
d['D']['C'] = 3
d['C']['B'] = 5
for i in V:
    for j in V:
        # wrong: k must be the outermost loop
        for k in V:
            if d[i][k] + d[k][j] < d[i][j]:
                d[i][j] = d[i][k] + d[k][j]
print(d['A']['B'])
# inf, but the correct value is 9
```

## Cài đặt

<figure class="listing" id="listing-3-3"><pre><code data-code="fw"></code></pre><figcaption><span class="caption"><a class="caption-label" href="#listing-3-3">Đoạn mã 3-3</a>: Floyd–Warshall và truy vết đường đi</span></figcaption></figure>

<figure class="fig trace demo" data-trace="fw_path"><figcaption><span class="caption">Chạy thử từng hàm của Đoạn mã 3-3: mỗi thẻ là một lời gọi thật với đầu vào nhỏ.</span></figcaption></figure>

<div class="jumps" data-ex="ex-fw"></div>
