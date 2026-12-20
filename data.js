'use strict';
/* ---------- Python code shown in the collapsible blocks ---------- */
const CODE = {
toolkit: String.raw`import sys, heapq
from collections import deque, defaultdict
from itertools import count, permutations, combinations
INF = float('inf')
sys.setrecursionlimit(10**6)

# ---- 1. Node là KHOÁ của dict, không phải chỉ số mảng -----------------------
g_int = {1: [2, 3], 2: [4], 3: [4], 4: []}                   # node là số (có thể bắt đầu từ 1)
g_str = {'s': ['a', 'b'], 'a': ['t'], 'b': ['t'], 't': []}   # node là chuỗi
g_xy  = {(0, 0): [(0, 1)], (0, 1): [(0, 0)]}                 # node là toạ độ (tuple)
# Node phải hashable: int, str, tuple, frozenset. List thì KHÔNG (đổi thành tuple).
# Các dạng input hay gặp trong đề của thầy:
#   không trọng số : graph[u] = [v, ...]            (mọi đỉnh đều là khoá, kể cả đỉnh không có cạnh ra)
#   có trọng số    : graph[u] = [(v, w), ...]
#   danh sách cạnh : vertices = [...], edges = [(u, v, w), ...]
#   mạng           : capacity[u][v] = sức chứa      (dict lồng dict)

# ---- 2. Chuẩn hoá đầu vào: không sửa input, mọi đỉnh đều là khoá ---------------
def normalize(graph):
    adj = {u: list(vs) for u, vs in graph.items()}            # sao chép từng list con
    for u, vs in graph.items():
        for v in vs:
            adj.setdefault(v, [])                             # đỉnh chỉ xuất hiện ở vế phải
    return adj

def sort_key(x):                                              # sắp xếp được cả khi lẫn int và str
    return (type(x).__name__, x)

def vertices_of(edges, extra=()):                             # gom đỉnh từ danh sách cạnh
    vs = {x for u, v, *_ in edges for x in (u, v)} | set(extra)
    return sorted(vs, key=sort_key)

# ---- 3. Thói quen khi node không phải số --------------------------------------
dist = {v: INF for v in g_str}            # khởi tạo theo node, KHÔNG theo range(n)
par  = dict.fromkeys(g_str)               # {v: None}; cha của gốc là None
if dist['s'] is None: pass                # so sánh với None bằng is; KHÔNG viết "if not dist[v]" vì 0 cũng là falsy

pq, tie = [], count()                     # bộ đếm phá hoà: (d, tie, u) không bao giờ phải so sánh hai node
heapq.heappush(pq, (5, next(tie), 'A')); d, _, u = heapq.heappop(pq)
q = deque(['s']); u = q.popleft()         # hàng đợi O(1); list.pop(0) tốn O(n)

names = list(g_str)                       # cần ma trận hay bitmask? đánh số tạm node -> 0..n-1
idx   = {v: i for i, v in enumerate(names)}   # names[i] đổi ngược lại thành node
# mask >> i & 1 : bit i có bật không;   mask | (1 << i) : bật bit i

# ---- 4. Đọc input nhanh (khi luyện trên LeetCode, CSES) -------------------------
# data = sys.stdin.read().split()        # bỏ dấu # khi chạy bằng file script; trong notebook không có stdin
# n, m = int(data[0]), int(data[1])`,

repr: String.raw`def edges_to_adj(vertices, edges, directed=False):         # edges = [(u, v), ...]
    adj = {v: [] for v in vertices}
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            adj[v].append(u)                                # khuyên u == v: u xuất hiện 2 lần -> bậc +2
    return adj

def adj_to_edges(adj, directed=False):                     # đồ thị đơn
    seen, edges = set(), []
    for u in adj:
        for v in adj[u]:
            key = (u, v) if directed else frozenset((u, v))   # frozenset: (u, v) và (v, u) là một cạnh
            if key not in seen:
                seen.add(key); edges.append((u, v))
    return edges

def to_matrix(adj):                                        # trả về (names, M); M[i][j] ứng với names[i], names[j]
    names = list(adj); idx = {v: i for i, v in enumerate(names)}
    M = [[0] * len(names) for _ in names]
    for u in adj:
        for v in adj[u]:
            M[idx[u]][idx[v]] += 1                          # += để đếm cả cạnh song song
    return names, M

def from_matrix(names, M):
    return {names[i]: [names[j] for j in range(len(names)) for _ in range(M[i][j])]
            for i in range(len(names))}

def degrees(adj, directed=False):
    if not directed:
        return {v: len(adj[v]) for v in adj}                 # khuyên đã được đếm 2 lần ở trên
    out = {v: len(adj[v]) for v in adj}; inn = dict.fromkeys(adj, 0)
    for u in adj:
        for v in adj[u]: inn[v] += 1
    return {v: (inn[v], out[v]) for v in adj}                # (bậc vào, bậc ra)

def handshake_ok(adj):                                     # tổng bậc = 2m (vô hướng)
    return sum(len(vs) for vs in adj.values()) % 2 == 0

def mat_mul(A, B):
    n = len(A)
    return [[sum(A[i][k] * B[k][j] for k in range(n)) for j in range(n)] for i in range(n)]

def count_walks(A, k):                                     # A^k[i][j] = số đường đi (walk) độ dài k từ i đến j
    n = len(A)
    R = [[int(i == j) for j in range(n)] for i in range(n)]
    while k:                                                # lũy thừa nhanh: O(n^3 log k)
        if k & 1: R = mat_mul(R, A)
        A = mat_mul(A, A); k >>= 1
    return R

def is_bipartite(adj):
    color = {}
    for s in adj:
        if s in color: continue
        color[s] = 0; q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in color: color[v] = color[u] ^ 1; q.append(v)
                elif color[v] == color[u]: return False
    return True`,

bfs: String.raw`def bfs(graph, s):
    dist = dict.fromkeys(graph); par = dict.fromkeys(graph)    # None = chưa thăm / không có cha
    dist[s] = 0; q = deque([s])
    while q:
        u = q.popleft()
        for v in graph[u]:
            if dist[v] is None:                                 # đánh dấu NGAY khi đưa vào hàng đợi
                dist[v] = dist[u] + 1; par[v] = u; q.append(v)
    return dist, par

def get_path(par, s, t):                                       # đọc đường đi từ dict cha
    if t != s and par[t] is None: return None                  # không tới được
    p = [t]
    while p[-1] != s: p.append(par[p[-1]])
    return p[::-1]

def dfs_iter(graph, s):
    seen, order, st = set(), [], [s]
    while st:
        u = st.pop()
        if u in seen: continue
        seen.add(u); order.append(u)
        for v in reversed(graph[u]):                            # reversed: thứ tự thăm giống bản đệ quy
            if v not in seen: st.append(v)
    return order

def dfs_rec(graph, u, seen, order):
    seen.add(u); order.append(u)
    for v in graph[u]:
        if v not in seen: dfs_rec(graph, v, seen, order)

def components(graph):                                         # đồ thị vô hướng: danh sách các thành phần
    seen, comps = set(), []
    for s in graph:
        if s in seen: continue
        comp, st = [], [s]; seen.add(s)
        while st:
            u = st.pop(); comp.append(u)
            for v in graph[u]:
                if v not in seen: seen.add(v); st.append(v)
        comps.append(comp)
    return comps

def bfs_grid(g, start):                                        # lưới 2D: node là (hàng, cột)
    R, C = len(g), len(g[0]); dist = {start: 0}; q = deque([start])
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nxt = (r + dr, c + dc)
            if 0 <= nxt[0] < R and 0 <= nxt[1] < C and g[nxt[0]][nxt[1]] != '#' and nxt not in dist:
                dist[nxt] = dist[(r, c)] + 1; q.append(nxt)
    return dist`,

euler: String.raw`def odd_vertices(graph):                                   # đồ thị vô hướng
    return [v for v in graph if len(graph[v]) % 2]
    # 0 đỉnh lẻ -> có thể có chu trình Euler; 2 đỉnh lẻ -> có thể có đường đi Euler; còn lại -> không có
    # "có thể": còn phải kiểm tra mọi cạnh nằm trong MỘT thành phần liên thông

def _hierholzer(adj, start):                               # lõi: adj bị xoá dần cạnh, KHÔNG kiểm tra bậc
    stack, path = [start], []
    while stack:
        u = stack[-1]
        if adj[u]:
            v = adj[u].pop()                                # lấy một cạnh chưa dùng
            adj[v].remove(u)                                # xoá chiều ngược lại (vô hướng)
            stack.append(v)
        else:
            path.append(stack.pop())                        # hết cạnh: ghi vào kết quả
    return path[::-1]

def euler_circuit(graph, start):                           # vô hướng, đơn; trả về [start, ..., start] hoặc None
    adj = {u: list(vs) for u, vs in graph.items()}          # bản sao: thuật toán XOÁ cạnh
    m = sum(len(vs) for vs in adj.values()) // 2
    if m == 0: return [start]
    if odd_vertices(adj): return None                       # có đỉnh bậc lẻ
    path = _hierholzer(adj, start)
    return path if len(path) == m + 1 else None             # thiếu đỉnh: còn cạnh ở thành phần khác

def euler_path(graph):                                     # đường đi Euler (không cần quay về)
    adj = {u: list(vs) for u, vs in graph.items()}
    m = sum(len(vs) for vs in adj.values()) // 2
    odd = odd_vertices(adj)
    if len(odd) not in (0, 2): return None
    start = odd[0] if odd else next((u for u in adj if adj[u]), next(iter(adj)))
    path = _hierholzer(adj, start)
    return path if len(path) == m + 1 else None

def euler_circuit_directed(graph, start):                  # có hướng: bậc vào = bậc ra tại mọi đỉnh
    adj = {u: list(vs) for u, vs in graph.items()}
    indeg = dict.fromkeys(adj, 0)
    for u in adj:
        for v in adj[u]: indeg[v] += 1
    if any(len(adj[v]) != indeg[v] for v in adj): return None
    m = sum(len(vs) for vs in adj.values())
    stack, path = [start], []
    while stack:
        u = stack[-1]
        if adj[u]: stack.append(adj[u].pop())               # có hướng: không cần xoá chiều ngược
        else: path.append(stack.pop())
    path.reverse()
    return path if len(path) == m + 1 else None

def is_bridge(adj_sets, u, v):                             # cho Fleury; adj_sets[u] = set các đỉnh kề, đồ thị đơn
    adj_sets[u].remove(v); adj_sets[v].remove(u)             # thử bỏ cạnh (u, v)
    seen, st = {u}, [u]
    while st:
        x = st.pop()
        for y in adj_sets[x]:
            if y not in seen: seen.add(y); st.append(y)
    adj_sets[u].add(v); adj_sets[v].add(u)                   # trả cạnh lại
    return v not in seen                                    # True: (u, v) là cầu -> tránh đi nếu còn lựa chọn khác`,

ham: String.raw`def tsp_brute(V, w):                                       # w[u][v] = chi phí; O((n-1)!)
    s, rest = V[0], V[1:]; best = (INF, None)
    for p in permutations(rest):                            # cố định điểm xuất phát để khỏi đếm vòng quay
        route = (s,) + p + (s,)
        c = sum(w[a].get(b, INF) for a, b in zip(route, route[1:]))
        if c < best[0]: best = (c, route)
    return best

def held_karp(V, w):                                       # O(2^n * n^2); node bất kỳ nhờ đánh số tạm
    n = len(V); full = 1 << n
    if n == 1: return 0, (V[0], V[0])
    dp = [[INF] * n for _ in range(full)]; prev = [[-1] * n for _ in range(full)]
    dp[1][0] = 0                                            # mới thăm V[0], đang đứng ở V[0]
    for mask in range(1, full, 2):                          # chỉ xét mask có bit 0
        for u in range(n):
            if not mask >> u & 1 or dp[mask][u] == INF: continue
            for v in range(n):
                if mask >> v & 1: continue
                nm = mask | 1 << v
                c = dp[mask][u] + w[V[u]].get(V[v], INF)
                if c < dp[nm][v]: dp[nm][v] = c; prev[nm][v] = u
    best, last = INF, -1
    for u in range(1, n):
        c = dp[full - 1][u] + w[V[u]].get(V[0], INF)
        if c < best: best, last = c, u
    if last == -1: return INF, None
    seq, mask, u = [], full - 1, last                       # truy vết ngược
    while u != 0:
        seq.append(V[u]); pu = prev[mask][u]; mask ^= 1 << u; u = pu
    return best, (V[0],) + tuple(reversed(seq)) + (V[0],)

def hamilton_cycle(graph, start):                          # vô hướng, đơn; trả về [start, ..., start] hoặc None
    n = len(graph)
    if n < 3: return None                                   # chu trình đơn cần >= 3 đỉnh
    path, used = [start], {start}
    def go(u):
        if len(path) == n: return start in graph[u]         # đủ đỉnh: phải đóng được về start
        for v in graph[u]:                                  # (muốn thứ tự từ điển: duyệt sorted(graph[u]))
            if v not in used:
                used.add(v); path.append(v)
                if go(v): return True
                path.pop(); used.remove(v)                  # quay lui
        return False
    return path + [start] if go(start) else None

def ore_condition(graph):                                  # điều kiện ĐỦ, không phải điều kiện cần
    n = len(graph); nb = {v: set(vs) for v, vs in graph.items()}
    return n >= 3 and all(len(nb[u]) + len(nb[v]) >= n
                          for u, v in combinations(graph, 2) if v not in nb[u])`,

dijkstra: String.raw`def dijkstra(graph, s):                                    # graph[u] = [(v, w), ...], mọi w >= 0
    dist = {v: INF for v in graph}; par = dict.fromkeys(graph)
    dist[s] = 0; pq, tie = [(0, 0, s)], count(1)
    while pq:
        du, _, u = heapq.heappop(pq)
        if du > dist[u]: continue                           # bản ghi cũ (lazy deletion)
        for v, w in graph[u]:
            if du + w < dist[v]:
                dist[v] = du + w; par[v] = u
                heapq.heappush(pq, (dist[v], next(tie), v))  # tie: phá hoà, khỏi so sánh hai node
    return dist, par                                        # đường đi: get_path(par, s, t)

def dijkstra_table(graph, s):                              # bản O(n^2) khớp bảng của thầy, in từng bước
    dist = {v: INF for v in graph}; par = dict.fromkeys(graph)
    fixed, dist[s] = [], 0
    while len(fixed) < len(graph):
        u = min((v for v in graph if v not in fixed), key=lambda v: dist[v])
        if dist[u] == INF: break                            # phần còn lại không tới được
        fixed.append(u)
        for v, w in graph[u]:
            if v not in fixed and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w; par[v] = u
        print(f'chọn {u!r:>4} (d={dist[u]})   nhãn: ' + ', '.join(f'{v}:{d}' for v, d in dist.items()))
    return dist, par

def to_none(dist):                                         # đổi INF thành None cho đúng đề
    return {v: None if d == INF else d for v, d in dist.items()}`,

bf: String.raw`def bellman_ford(vertices, edges, s):                      # edges = [(u, v, w)], w có thể âm
    dist = {v: INF for v in vertices}; par = dict.fromkeys(vertices); dist[s] = 0
    for _ in range(len(vertices) - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:    # kiểm tra INF trước khi cộng
                dist[v] = dist[u] + w; par[v] = u; changed = True
        if not changed: break                               # dừng sớm: nhanh hơn nhiều trong thực tế
    neg = any(dist[u] != INF and dist[u] + w < dist[v] for u, v, w in edges)
    return dist, par, neg                                   # neg=True: có chu trình âm đến được từ s`,

fw: String.raw`def floyd_warshall(vertices, edges):                       # mọi cặp; w có thể âm
    V = list(vertices)
    d = {u: {v: INF for v in V} for u in V}; nxt = {u: dict.fromkeys(V) for u in V}
    for u in V: d[u][u] = 0
    for u, v, w in edges:
        if w < d[u][v]: d[u][v] = w; nxt[u][v] = v           # cạnh song song: giữ cạnh nhẹ nhất
    for k in V:                                             # k PHẢI là vòng ngoài cùng
        for i in V:
            if d[i][k] == INF: continue                     # cắt tỉa
            for j in V:
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]; nxt[i][j] = nxt[i][k]
    neg = any(d[v][v] < 0 for v in V)                       # d[v][v] < 0: v nằm trên chu trình âm
    return d, nxt, neg

def fw_path(nxt, u, v):
    if u != v and nxt[u][v] is None: return None
    p = [u]
    while u != v: u = nxt[u][v]; p.append(u)
    return p`,

bst: String.raw`class Node:
    def __init__(self, key): self.key = key; self.left = self.right = None   # key: số, chuỗi... so sánh được

def insert(r, k):
    if r is None: return Node(k)
    if k < r.key: r.left = insert(r.left, k)
    elif k > r.key: r.right = insert(r.right, k)
    return r

def search(r, k):
    while r is not None and r.key != k: r = r.left if k < r.key else r.right
    return r

def delete(r, k):
    if r is None: return None
    if k < r.key: r.left = delete(r.left, k)
    elif k > r.key: r.right = delete(r.right, k)
    else:
        if r.left is None: return r.right                   # 0 hoặc 1 con
        if r.right is None: return r.left
        m = r.right
        while m.left: m = m.left                            # 2 con: lấy nút nhỏ nhất bên phải thay vào
        r.key = m.key; r.right = delete(r.right, m.key)
    return r

def preorder(r):  return [r.key] + preorder(r.left) + preorder(r.right) if r else []
def inorder(r):   return inorder(r.left) + [r.key] + inorder(r.right) if r else []
def postorder(r): return postorder(r.left) + postorder(r.right) + [r.key] if r else []

def inorder_iter(r):                                       # bản lặp, dùng ngăn xếp
    res, st = [], []
    while r or st:
        while r: st.append(r); r = r.left
        r = st.pop(); res.append(r.key); r = r.right
    return res

def levelorder(r):
    res, q = [], deque([r] if r else [])
    while q:
        x = q.popleft(); res.append(x.key)
        if x.left: q.append(x.left)
        if x.right: q.append(x.right)
    return res

def height(r): return -1 if r is None else 1 + max(height(r.left), height(r.right))   # đo bằng số cạnh

def is_bst(r, lo=None, hi=None):                           # kiểm tra theo KHOẢNG, không chỉ so với hai con
    if r is None: return True
    if lo is not None and r.key <= lo: return False
    if hi is not None and r.key >= hi: return False
    return is_bst(r.left, lo, r.key) and is_bst(r.right, r.key, hi)

def build_from_pre_in(pre, ino):                           # pre cho gốc, in chia trái/phải
    pos = {k: i for i, k in enumerate(ino)}; it = iter(pre)
    def go(l, r):
        if l > r: return None
        k = next(it); node = Node(k); m = pos[k]
        node.left = go(l, m - 1); node.right = go(m + 1, r)
        return node
    return go(0, len(ino) - 1)`,

heap: String.raw`class MaxHeap:                                             # mảng đánh số từ 1: con của i là 2i, 2i+1; cha là i//2
    def __init__(self): self.a = [None]
    def push(self, x):
        a = self.a; a.append(x); i = len(a) - 1
        while i > 1 and a[i // 2] < a[i]:                   # đẩy lên
            a[i // 2], a[i] = a[i], a[i // 2]; i //= 2
    def pop(self):
        a = self.a; top = a[1]; last = a.pop()
        if len(a) > 1:
            a[1] = last; sift_down(a, 1, len(a) - 1)         # đưa phần tử cuối lên gốc rồi đẩy xuống
        return top

def sift_down(a, i, n):                                    # a đánh số từ 1, n = số phần tử
    while True:
        l, r, big = 2 * i, 2 * i + 1, i
        if l <= n and a[l] > a[big]: big = l
        if r <= n and a[r] > a[big]: big = r
        if big == i: return
        a[i], a[big] = a[big], a[i]; i = big

def build_heap(items):                                     # O(n), không phải O(n log n)
    a = [None] + list(items); n = len(a) - 1
    for i in range(n // 2, 0, -1): sift_down(a, i, n)
    return a[1:]

# Dùng thư viện: heapq.heapify(a) là min-heap O(n); max-heap thì đảo dấu.
# Phần tử không so sánh được (node, dict...): đẩy (ưu_tiên, next(tie), phần_tử) với tie = count().`,

mst: String.raw`class DSU:                                                 # phần tử bất kỳ (hashable)
    def __init__(self, items):
        self.p = {x: x for x in items}; self.r = dict.fromkeys(items, 0)
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]; x = self.p[x]     # nén đường đi
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False                             # cùng thành phần: thêm cạnh sẽ tạo chu trình
        if self.r[a] < self.r[b]: a, b = b, a
        self.p[b] = a
        if self.r[a] == self.r[b]: self.r[a] += 1
        return True

def kruskal(vertices, edges):                              # edges = [(u, v, w)]
    dsu = DSU(vertices); tree, total = [], 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):        # sort theo w; muốn tie-break khác thì đổi key
        if dsu.union(u, v):
            tree.append((u, v, w)); total += w
            if len(tree) == len(vertices) - 1: break
    return total, tree                                      # len(tree) < n - 1: đồ thị không liên thông

def prim(graph, s):                                        # graph[u] = [(v, w), ...] (vô hướng: mỗi cạnh ghi 2 lần)
    seen, tree, total = set(), [], 0
    pq, tie = [(0, 0, s, None)], count(1)
    while pq and len(seen) < len(graph):
        w, _, u, p = heapq.heappop(pq)
        if u in seen: continue
        seen.add(u); total += w
        if p is not None: tree.append((p, u, w))
        for v, wv in graph[u]:
            if v not in seen: heapq.heappush(pq, (wv, next(tie), v, u))
    return total, tree`,

flow: String.raw`def max_flow(capacity, s, t, bfs=True):                    # capacity[u][v] = sức chứa; node bất kỳ
    res = {u: dict(vs) for u, vs in capacity.items()}       # đồ thị thặng dư = bản sao sức chứa
    res.setdefault(s, {}); res.setdefault(t, {})
    for u in capacity:
        for v in capacity[u]:
            res.setdefault(v, {}).setdefault(u, 0)          # cung ngược với sức chứa 0 nếu chưa có
    flow = 0
    while True:
        par = {s: None}; frontier = deque([s])
        while frontier and t not in par:
            u = frontier.popleft() if bfs else frontier.pop()   # BFS: Edmonds–Karp; ngăn xếp: kiểu Ford–Fulkerson
            for v, r in res[u].items():
                if r > 0 and v not in par:
                    par[v] = u; frontier.append(v)
        if t not in par: break                              # không còn đường tăng luồng
        b, v = INF, t
        while v != s: b = min(b, res[par[v]][v]); v = par[v]    # nút cổ chai
        v = t
        while v != s:
            u = par[v]; res[u][v] -= b; res[v][u] += b; v = u    # giảm cung thuận, tăng cung ngược
        flow += b
    return flow, res

def min_cut(capacity, res, s):                             # sau khi max_flow chạy xong
    S, st = {s}, [s]
    while st:                                               # các đỉnh còn tới được từ s trong đồ thị thặng dư
        u = st.pop()
        for v, r in res[u].items():
            if r > 0 and v not in S: S.add(v); st.append(v)
    cut = [(u, v) for u in S for v in capacity.get(u, {}) if v not in S]
    return S, cut                                           # tổng sức chứa các cung trong cut = luồng cực đại

def max_matching(left, right, edges):                      # ghép cặp cực đại trên đồ thị hai phía
    cap = {'S': {u: 1 for u in left}, 'T': {}}
    for u in left: cap[u] = {}
    for v in right: cap[v] = {'T': 1}
    for u, v in edges: cap[u][v] = 1
    return max_flow(cap, 'S', 'T')[0]                       # (node 'S', 'T' không được trùng tên với đỉnh có sẵn)`
};

/* ---------- Exercise banks ---------- */
const lc=(n,name,slug,t,l,h)=>({n:`LC ${n}. ${name}`,u:`https://leetcode.com/problems/${slug}/`,s:'LeetCode',t,l,h});
const cs=(id,name,t,l,h)=>({n:name,u:`https://cses.fi/problemset/task/${id}`,s:'CSES',t,l,h});
const ot=(name,u,s,t,l,h)=>({n:name,u,s,t,l,h});
const me=(name,t,l,h)=>({n:name,u:null,s:'Tự luyện',t,l,h});
const LV={'Dễ':'de','TB':'tb','Khó':'kh'};

const EX = [
{id:'ex-repr',sec:'s-repr',title:'Biểu diễn đồ thị, bậc, hai phía',
 pats:['Đếm bậc vào/ra để nhận diện đỉnh đặc biệt (center, judge, nguồn).','Chuyển qua lại danh sách kề, ma trận kề, danh sách cạnh.','Hai phía: tô hai màu bằng BFS/DFS.','Số walk độ dài k: lũy thừa ma trận.'],
 more:[['LeetCode tag Graph','https://leetcode.com/tag/graph/'],['Codeforces tag graphs','https://codeforces.com/problemset?tags=graphs']],
 rows:[
  lc(1791,'Find Center of Star Graph','find-center-of-star-graph','Bậc đỉnh','Dễ','Đỉnh nào xuất hiện trong cả hai cạnh đầu tiên?'),
  lc(997,'Find the Town Judge','find-the-town-judge','Bậc vào/ra','Dễ','Judge: d_in = n-1, d_out = 0.'),
  lc(1557,'Minimum Number of Vertices to Reach All Nodes','minimum-number-of-vertices-to-reach-all-nodes','Bậc vào','Dễ','Đỉnh có d_in = 0 là bắt buộc.'),
  lc(1615,'Maximal Network Rank','maximal-network-rank','Bậc + ma trận kề','TB','rank(u,v) = deg u + deg v - [u kề v].'),
  lc(547,'Number of Provinces','number-of-provinces','Ma trận kề, thành phần liên thông','TB','Đầu vào là ma trận kề; DFS hoặc DSU.'),
  lc(785,'Is Graph Bipartite?','is-graph-bipartite','Hai phía','TB','Tô màu bằng BFS, nhớ lặp qua mọi thành phần.'),
  lc(886,'Possible Bipartition','possible-bipartition','Hai phía','TB','Mỗi cặp ghét nhau là một cạnh.'),
  cs(1668,'CSES Building Teams','Hai phía','TB','Bản đúng chuẩn của bài hai phía.'),
  me('Cho dãy bậc (3,3,2,2,2): có tồn tại đồ thị đơn không? Vẽ một đồ thị.','Handshake','Dễ','Tổng bậc phải chẵn; thử dựng.'),
  me('Cho ma trận kề A của đồ thị 4 đỉnh. Tính (A^3)_{14} bằng tay và bằng code.','Walk, ma trận','TB','So kết quả hai cách.')
 ]},
{id:'ex-bfs',sec:'s-bfs',title:'BFS, DFS, thành phần liên thông',
 pats:['BFS lưới 2D (đường ngắn nhất trong mê cung).','BFS đa nguồn (đưa mọi nguồn vào hàng đợi lúc đầu).','Đếm thành phần liên thông / flood fill.','Phát hiện chu trình; sắp xếp topo bằng DFS hoặc BFS (Kahn).','BFS theo trạng thái (Word Ladder): đỉnh là một trạng thái, cạnh là một phép biến đổi.'],
 more:[['LeetCode tag BFS','https://leetcode.com/tag/breadth-first-search/'],['LeetCode tag DFS','https://leetcode.com/tag/depth-first-search/'],['LeetCode tag Topological Sort','https://leetcode.com/tag/topological-sort/'],['Codeforces tag dfs and similar','https://codeforces.com/problemset?tags=dfs+and+similar'],['VisuAlgo BFS/DFS','https://visualgo.net/en/dfsbfs']],
 rows:[
  lc(1971,'Find if Path Exists in Graph','find-if-path-exists-in-graph','Liên thông','Dễ','Bài khởi động cho BFS/DFS.'),
  lc(733,'Flood Fill','flood-fill','DFS/BFS lưới','Dễ','Loang từ ô xuất phát.'),
  lc(200,'Number of Islands','number-of-islands','Thành phần liên thông trên lưới','TB','Kinh điển; đếm số lần phải khởi động DFS mới.'),
  lc(1091,'Shortest Path in Binary Matrix','shortest-path-in-binary-matrix','BFS lưới 8 hướng','TB','Chú ý ô đầu, ô cuối.'),
  lc(994,'Rotting Oranges','rotting-oranges','BFS đa nguồn','TB','Mọi quả cam thối là nguồn lúc đầu.'),
  lc(542,'01 Matrix','01-matrix','BFS đa nguồn','TB','Khoảng cách tới số 0 gần nhất.'),
  lc(127,'Word Ladder','word-ladder','BFS theo trạng thái','Khó','Đỉnh = từ; tối ưu bằng nhóm từ theo mẫu "h*t".'),
  lc(133,'Clone Graph','clone-graph','Duyệt + bảng ánh xạ','TB','Dùng dict từ nút cũ sang nút mới.'),
  lc(207,'Course Schedule','course-schedule','Phát hiện chu trình có hướng','TB','Kahn (bậc vào) hoặc DFS ba màu.'),
  lc(210,'Course Schedule II','course-schedule-ii','Sắp xếp topo','TB','Trả về thứ tự topo.'),
  lc(802,'Find Eventual Safe States','find-eventual-safe-states','Đỉnh không thuộc chu trình','TB','Đảo cạnh rồi chạy topo.'),
  cs(1192,'CSES Counting Rooms','Thành phần liên thông lưới','Dễ','Giống Number of Islands.'),
  cs(1667,'CSES Message Route','BFS + truy vết đường','Dễ','In đường đi bằng mảng cha.'),
  cs(1193,'CSES Labyrinth','BFS lưới + truy vết','TB','Lưu hướng đi, truy vết ngược.'),
  cs(1666,'CSES Building Roads','Đếm thành phần, nối thành cây','TB','Số cạnh cần thêm = số thành phần - 1.'),
  cs(1669,'CSES Round Trip','Tìm chu trình vô hướng','TB','DFS, nhớ cha để không đi ngược.'),
  me('Viết BFS trả về mọi đường ngắn nhất (đếm số đường ngắn nhất từ s đến mỗi đỉnh).','Cải thiện BFS','TB','cnt[v] += cnt[u] khi dist[v] == dist[u]+1.'),
  me('Trace BFS và DFS trên đồ thị 10 đỉnh ở trên bằng tay, rồi so với bộ minh họa.','Trace tay','Dễ','Đề thi hay hỏi "thứ tự thăm" với quy ước kề theo thứ tự chữ cái.')
 ]},
{id:'ex-euler',sec:'s-euler',title:'Euler',
 pats:['Kiểm tra điều kiện tồn tại bằng bậc (vô hướng) hoặc d+ và d- (có hướng) cộng liên thông.','In ra chu trình hoặc đường đi Euler (Hierholzer).','Euler có thứ tự từ điển nhỏ nhất.','Mô hình hóa: ghép mảnh domino, dãy de Bruijn, vé máy bay thành đồ thị rồi tìm đường Euler.'],
 more:[['LeetCode tag Eulerian Circuit','https://leetcode.com/tag/eulerian-circuit/'],['cp-algorithms: Euler path','https://cp-algorithms.com/graph/euler_path.html'],['Codeforces tag graphs','https://codeforces.com/problemset?tags=graphs']],
 rows:[
  cs(1691,'CSES Mail Delivery','Chu trình Euler vô hướng','TB','Hierholzer; in -1 nếu không tồn tại.'),
  cs(1693,'CSES Teleporters Path','Đường đi Euler có hướng','TB','Kiểm tra d+ và d-, bắt đầu ở 1, kết thúc ở n.'),
  cs(1692,'CSES De Bruijn Sequence','Euler trên đồ thị trạng thái','Khó','Đỉnh = xâu n-1 bit, cạnh = xâu n bit.'),
  lc(332,'Reconstruct Itinerary','reconstruct-itinerary','Hierholzer có thứ tự từ điển','TB','Bài quan trọng nhất của mục này.'),
  lc(2097,'Valid Arrangement of Pairs','valid-arrangement-of-pairs','Đường đi Euler có hướng','Khó','Chọn đỉnh bắt đầu có out - in = 1.'),
  lc(753,'Cracking the Safe','cracking-the-safe','Dãy de Bruijn','Khó','Cùng ý với CSES De Bruijn.'),
  me('Cho ví dụ 9 cạnh của thầy (AB, BC, CA, CD, CH, DG, GH, DH, DH). Trace Fleury từ C và Hierholzer từ C, so hai kết quả.','Trace tay','TB','Fleury phải tránh cầu CH khi còn lựa chọn khác.'),
  me('Viết hàm euler_type(n, edges) trả về "circuit", "path" hoặc "none", xử lý cả đỉnh cô lập.','Cài đặt kiểm tra','TB','Bậc chẵn/lẻ cộng liên thông trên các đỉnh có cạnh.'),
  me('Ước lượng số phép tính Fleury và Hierholzer với |V| = 1000, đồ thị đầy đủ.','Độ phức tạp','Dễ','m = 499500; m^2 so với m.')
 ]},
{id:'ex-ham',sec:'s-ham',title:'Hamilton và TSP',
 pats:['Quy hoạch động bitmask: dp[mask][đỉnh cuối].','Quay lui có cắt tỉa để tìm một đường đi Hamilton.','Đếm số đường đi Hamilton bằng bitmask DP.','Phân biệt Euler và Hamilton qua ví dụ.'],
 more:[['LeetCode tag Bitmask','https://leetcode.com/tag/bitmask/'],['Codeforces tag bitmasks','https://codeforces.com/problemset?tags=bitmasks'],['cp-algorithms','https://cp-algorithms.com/']],
 rows:[
  lc(526,'Beautiful Arrangement','beautiful-arrangement','Quay lui hoặc bitmask','TB','n ≤ 15; dp theo mask.'),
  lc(980,'Unique Paths III','unique-paths-iii','Đường đi qua mọi ô (kiểu Hamilton trên lưới)','TB','Quay lui + đếm số ô trống.'),
  lc(847,'Shortest Path Visiting All Nodes','shortest-path-visiting-all-nodes','BFS trên (đỉnh, mask)','Khó','Trạng thái là cặp (đỉnh hiện tại, tập đã thăm).'),
  lc(943,'Find the Shortest Superstring','find-the-shortest-superstring','TSP trên đồ thị chồng lặp','Khó','Trọng số = độ dài phần nối thêm.'),
  cs(1690,'CSES Hamiltonian Flights','Đếm đường Hamilton','Khó','dp[mask][v], n ≤ 20, mod 1e9+7.'),
  cs(1653,'CSES Elevator Rides','Bitmask DP','TB','Cùng khung dp theo tập.'),
  me('Cho K4 với AB=20, BC=15, CD=30, DA=20, hai đường chéo 25 và 40. Liệt kê 6 tour từ A, tìm tối ưu (đáp án 85).','Vét cạn','Dễ','Mỗi tour dùng cả hai đường chéo hoặc không dùng đường nào.'),
  me('Cài held_karp và truy vết đường đi tối ưu (thêm mảng cha).','Cài đặt','Khó','parent[mask][v] = u đã đến v.'),
  me('Cho đồ thị 6 đỉnh, tự kiểm tra định lý Ore bằng code; tìm một phản ví dụ cho chiều ngược.','Ore','TB','C6 có chu trình Hamilton nhưng không thỏa Ore.')
 ]},
{id:'ex-dijkstra',sec:'s-sp',title:'Dijkstra',
 pats:['Đường ngắn nhất cơ bản (một nguồn, w ≥ 0).','Biến thể trọng số: nhân xác suất, max-min (nút cổ chai), cực tiểu hóa chênh lệch.','Đếm số đường ngắn nhất.','Trạng thái mở rộng: (đỉnh, số lần dùng vé, số điểm dừng).','Dijkstra trên lưới.'],
 more:[['LeetCode tag Shortest Path','https://leetcode.com/tag/shortest-path/'],['Codeforces tag shortest paths','https://codeforces.com/problemset?tags=shortest+paths'],['cp-algorithms: Dijkstra','https://cp-algorithms.com/graph/dijkstra.html'],['VisuAlgo SSSP','https://visualgo.net/en/sssp'],['VNOI Wiki','https://wiki.vnoi.info/']],
 rows:[
  lc(743,'Network Delay Time','network-delay-time','Dijkstra cơ bản','TB','Đáp án là max(d) nếu mọi đỉnh tới được.'),
  lc(1514,'Path with Maximum Probability','path-with-maximum-probability','Dijkstra biến thể (nhân)','TB','Max-heap theo xác suất.'),
  lc(1631,'Path With Minimum Effort','path-with-minimum-effort','Dijkstra kiểu minimax trên lưới','TB','Chi phí đường = max của các cạnh.'),
  lc(778,'Swim in Rising Water','swim-in-rising-water','Minimax trên lưới','Khó','Giống 1631.'),
  lc(1976,'Number of Ways to Arrive at Destination','number-of-ways-to-arrive-at-destination','Dijkstra + đếm đường','TB','ways[v] += ways[u] khi bằng nhau.'),
  cs(1671,'CSES Shortest Routes I','Dijkstra cơ bản','Dễ','n, m ≤ 1e5: bắt buộc dùng heap.'),
  cs(1195,'CSES Flight Discount','Dijkstra hai tầng trạng thái','Khó','Trạng thái (đỉnh, đã dùng phiếu hay chưa).'),
  me('Trace Dijkstra trên đồ thị 10 đỉnh A..J từ A đến G; điền bảng (khoảng cách, cha) đủ 10 hàng.','Trace tay','TB','Đáp án: A,B,J,H,G với độ dài 16.'),
  me('Cho phản ví dụ đồ thị có cạnh âm khiến Dijkstra sai; sửa bằng Bellman–Ford.','Lý thuyết','TB','s→a=2, s→b=3, b→a=-2.'),
  me('Tối ưu: viết lại dijkstra_table (O(n^2)) thành bản heap, so thời gian trên đồ thị dày và thưa.','Cải thiện thuật toán','TB','Đồ thị dày thì bản mảng không tệ.')
 ]},
{id:'ex-bf',sec:'s-sp',title:'Bellman–Ford và chu trình âm',
 pats:['Cạnh âm, phát hiện chu trình âm.','Giới hạn số cạnh: chạy đúng k+1 vòng nới lỏng.','Chuyển bài tối đa hóa thành bài tối thiểu bằng cách đổi dấu.'],
 more:[['cp-algorithms: Bellman–Ford','https://cp-algorithms.com/graph/bellman_ford.html'],['LeetCode tag Shortest Path','https://leetcode.com/tag/shortest-path/']],
 rows:[
  lc(787,'Cheapest Flights Within K Stops','cheapest-flights-within-k-stops','Bellman–Ford giới hạn vòng','TB','Chạy k+1 vòng, dùng bản sao mảng d mỗi vòng.'),
  cs(1197,'CSES Cycle Finding','In ra chu trình âm','TB','Truy vết cha từ đỉnh còn cải thiện ở vòng thứ n.'),
  cs(1673,'CSES High Score','Đường dài nhất, chu trình dương','TB','Đổi dấu; chỉ tính chu trình đến được từ 1 và về được n.'),
  me('Trace Bellman–Ford trên đồ thị 5 đỉnh s,t,x,y,z ở bộ minh họa, theo thứ tự cạnh khác đi; kết quả có đổi không?','Trace tay','Dễ','Kết quả không đổi, số vòng cần có thể đổi.'),
  me('Vì sao n-1 vòng là đủ? Viết 5 dòng chứng minh bằng quy nạp theo số cạnh của đường đi.','Chứng minh','TB','Sau vòng i, mọi đường tối đa i cạnh đã đúng.')
 ]},
{id:'ex-fw',sec:'s-sp',title:'Floyd–Warshall',
 pats:['Mọi cặp khoảng cách với n nhỏ (≤ 400).','Bao đóng bắc cầu (có đi được không) bằng Floyd dạng boolean.','Chọn đỉnh tốt nhất theo ngưỡng khoảng cách.','Đồ thị hệ số: ánh xạ biến thành đỉnh, phép chia thành cạnh nhân.'],
 more:[['cp-algorithms: Floyd–Warshall','https://cp-algorithms.com/graph/all-pair-shortest-path-floyd-warshall.html'],['VisuAlgo SSSP / APSP','https://visualgo.net/en/sssp']],
 rows:[
  lc(1334,'Find the City With the Smallest Number of Neighbors at a Threshold Distance','find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance','Floyd cơ bản','TB','Hòa thì lấy chỉ số lớn hơn.'),
  lc(399,'Evaluate Division','evaluate-division','Floyd hoặc DFS trên đồ thị nhân','TB','a/b = k thành hai cạnh k và 1/k.'),
  lc(1462,'Course Schedule IV','course-schedule-iv','Bao đóng bắc cầu','TB','Floyd dạng boolean.'),
  lc(2976,'Minimum Cost to Convert String I','minimum-cost-to-convert-string-i','Floyd trên 26 chữ cái','TB','Đỉnh = chữ cái; cộng chi phí từng ký tự.'),
  cs(1672,'CSES Shortest Routes II','Floyd cơ bản','Dễ','n ≤ 500; nhiều truy vấn.'),
  me('Trace Floyd trên 4 đỉnh ở bộ minh họa: điền d_0, d_1, d_2, d_3.','Trace tay','Dễ','Mỗi ma trận khác ma trận trước ở đâu?'),
  me('Sửa Floyd để phát hiện chu trình âm và để in đường đi (mảng nxt).','Cài đặt','TB','d[i][i] < 0.')
 ]},
{id:'ex-tree',sec:'s-tree',title:'Cây nhị phân, duyệt cây, BST',
 pats:['Cài đặt pre/in/post/level, cả đệ quy và lặp.','Dựng cây từ hai kết quả duyệt.','Kiểm tra BST bằng khoảng (lo, hi).','Chèn, xóa, tìm k-nhỏ-nhất, tổ tiên chung trong BST.','Tính chiều cao, đường kính, kiểm tra cân bằng.'],
 more:[['LeetCode tag Binary Tree','https://leetcode.com/tag/binary-tree/'],['LeetCode tag BST','https://leetcode.com/tag/binary-search-tree/'],['VisuAlgo BST','https://visualgo.net/en/bst'],['Codeforces tag trees','https://codeforces.com/problemset?tags=trees']],
 rows:[
  lc(144,'Binary Tree Preorder Traversal','binary-tree-preorder-traversal','Duyệt pre-order','Dễ','Viết cả bản đệ quy và bản lặp.'),
  lc(94,'Binary Tree Inorder Traversal','binary-tree-inorder-traversal','Duyệt in-order','Dễ','Bản lặp với ngăn xếp.'),
  lc(145,'Binary Tree Postorder Traversal','binary-tree-postorder-traversal','Duyệt post-order','TB','Bản lặp: hai ngăn xếp hoặc duyệt NPT rồi đảo.'),
  lc(102,'Binary Tree Level Order Traversal','binary-tree-level-order-traversal','BFS theo tầng','TB','Xử lý từng tầng bằng len(queue).'),
  lc(104,'Maximum Depth of Binary Tree','maximum-depth-of-binary-tree','Chiều cao','Dễ','Nhớ quy ước đếm đỉnh hay đếm cạnh.'),
  lc(105,'Construct Binary Tree from Preorder and Inorder Traversal','construct-binary-tree-from-preorder-and-inorder-traversal','Dựng cây','TB','Dict vị trí để tránh O(n^2).'),
  lc(106,'Construct Binary Tree from Inorder and Postorder Traversal','construct-binary-tree-from-inorder-and-postorder-traversal','Dựng cây','TB','Post-order lấy từ cuối, dựng phải trước.'),
  lc(98,'Validate Binary Search Tree','validate-binary-search-tree','Kiểm tra BST','TB','Truyền khoảng (lo, hi), không chỉ so với con.'),
  lc(700,'Search in a Binary Search Tree','search-in-a-binary-search-tree','Tìm kiếm BST','Dễ','Một vòng lặp.'),
  lc(701,'Insert into a Binary Search Tree','insert-into-a-binary-search-tree','Chèn BST','TB','Chèn thành lá.'),
  lc(450,'Delete Node in a BST','delete-node-in-a-bst','Xóa BST','TB','Ba trường hợp: 0, 1, 2 con.'),
  lc(230,'Kth Smallest Element in a BST','kth-smallest-element-in-a-bst','In-order cho dãy tăng','TB','Dừng sớm khi đủ k.'),
  lc(235,'Lowest Common Ancestor of a Binary Search Tree','lowest-common-ancestor-of-a-binary-search-tree','LCA trong BST','Dễ','Đi xuống cho tới khi hai giá trị tách ra hai phía.'),
  lc(108,'Convert Sorted Array to Binary Search Tree','convert-sorted-array-to-binary-search-tree','BST cân bằng','Dễ','Chọn phần tử giữa làm gốc.'),
  lc(110,'Balanced Binary Tree','balanced-binary-tree','Cân bằng','Dễ','Tính chiều cao và kiểm tra cùng lúc.'),
  lc(958,'Check Completeness of a Binary Tree','check-completeness-of-a-binary-tree','Cây đủ (complete)','TB','BFS, sau khi gặp None thì không được gặp nút nữa.'),
  me('Với cây hoàn hảo cao h: chứng minh số nút 2^{h+1}-1 và số lá 2^h.','Chứng minh','Dễ','Tổng cấp số nhân.'),
  me('Dựng cây từ pre-order A B D E C G H và in-order D B E A G C H, rồi viết post-order.','Trace tay','Dễ','Đáp án post-order: D E B G H C A.')
 ]},
{id:'ex-heap',sec:'s-tree',title:'Heap và hàng đợi ưu tiên',
 pats:['Top-k bằng heap kích thước k.','Trộn k danh sách đã sắp.','Trung vị của luồng: hai heap.','Tự cài push, pop, build_heap và đánh giá O(n).','Heap sort.'],
 more:[['LeetCode tag Heap','https://leetcode.com/tag/heap-priority-queue/'],['VisuAlgo Heap','https://visualgo.net/en/heap'],['Python heapq','https://docs.python.org/3/library/heapq.html']],
 rows:[
  lc(703,'Kth Largest Element in a Stream','kth-largest-element-in-a-stream','Min-heap cỡ k','Dễ','Đỉnh heap là phần tử lớn thứ k.'),
  lc(1046,'Last Stone Weight','last-stone-weight','Max-heap bằng số âm','Dễ','Mô phỏng.'),
  lc(215,'Kth Largest Element in an Array','kth-largest-element-in-an-array','Top-k','TB','Heap cỡ k: O(n log k).'),
  lc(347,'Top K Frequent Elements','top-k-frequent-elements','Heap + đếm tần suất','TB','Counter rồi heapq.nlargest.'),
  lc(973,'K Closest Points to Origin','k-closest-points-to-origin','Heap theo khoảng cách','TB','So sánh bình phương, không cần căn.'),
  lc(23,'Merge k Sorted Lists','merge-k-sorted-lists','Trộn k danh sách','Khó','Heap chứa (giá trị, chỉ số danh sách).'),
  lc(295,'Find Median from Data Stream','find-median-from-data-stream','Hai heap','Khó','Max-heap nửa dưới, min-heap nửa trên.'),
  lc(912,'Sort an Array','sort-an-array','Heap sort','TB','Cài build_heap rồi pop n lần.'),
  me('Pop trên max-heap [9,7,8,3,5,6]: vẽ heap sau từng bước (đáp án [8,7,6,3,5]).','Trace tay','Dễ','Kiểm tra với bộ minh họa.'),
  me('Chứng minh build_heap là O(n) chứ không phải O(n log n).','Chứng minh','TB','Tổng (n/2^{h+1}) · h hội tụ.')
 ]},
{id:'ex-mst',sec:'s-mst',title:'Cây khung nhỏ nhất và Union–Find',
 pats:['MST cơ bản: Kruskal hoặc Prim.','Union–Find để kiểm tra liên thông động, phát hiện cạnh thừa.','MST có điều kiện (cạnh bắt buộc, cạnh quan trọng).','Cây khung lớn nhất: sắp giảm dần.','Đếm thành phần để biết cần thêm bao nhiêu cạnh.'],
 more:[['LeetCode tag MST','https://leetcode.com/tag/minimum-spanning-tree/'],['LeetCode tag Union Find','https://leetcode.com/tag/union-find/'],['cp-algorithms: DSU','https://cp-algorithms.com/data_structures/disjoint_set_union.html'],['cp-algorithms: Kruskal','https://cp-algorithms.com/graph/mst_kruskal.html'],['VisuAlgo MST','https://visualgo.net/en/mst']],
 rows:[
  cs(1675,'CSES Road Reparation','MST cơ bản','Dễ','In IMPOSSIBLE nếu không liên thông.'),
  lc(1584,'Min Cost to Connect All Points','min-cost-to-connect-all-points','MST trên đồ thị đầy đủ','TB','Prim O(n^2) hợp hơn Kruskal.'),
  lc(1135,'Connecting Cities With Minimum Cost','connecting-cities-with-minimum-cost','MST + kiểm tra liên thông','TB','Bài premium; trả -1 nếu không nối được.'),
  lc(684,'Redundant Connection','redundant-connection','Cạnh tạo chu trình','TB','Cạnh đầu tiên mà union trả False.'),
  lc(1319,'Number of Operations to Make Network Connected','number-of-operations-to-make-network-connected','Đếm thành phần','TB','Cần m ≥ n-1; đáp án = số thành phần - 1.'),
  lc(721,'Accounts Merge','accounts-merge','DSU gộp nhóm','TB','Đỉnh là email.'),
  lc(990,'Satisfiability of Equality Equations','satisfiability-of-equality-equations','DSU','TB','Gộp "==" trước, rồi kiểm tra "!=".'),
  lc(1489,'Find Critical and Pseudo-Critical Edges in MST','find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree','Phân tích MST','Khó','Thử bỏ cạnh và ép chọn cạnh.'),
  cs(1666,'CSES Building Roads','DSU','Dễ','Làm lại bằng DSU thay cho BFS.'),
  me('Trace Prim từ A và Kruskal trên đồ thị 10 đỉnh; hai tổng phải cùng là 29.','Trace tay','TB','Các cạnh cùng trọng số có thể chọn khác thứ tự.'),
  me('Chứng minh tính chất lát cắt: cạnh nhẹ nhất qua một lát cắt thuộc một MST nào đó.','Chứng minh','TB','Phản chứng bằng cách hoán đổi cạnh.')
 ]},
{id:'ex-flow',sec:'s-flow',title:'Mạng và luồng cực đại',
 pats:['Luồng cực đại và lát cắt nhỏ nhất (in ra cạnh của lát cắt).','Ghép cặp cực đại trên đồ thị hai phía.','Nhiều nguồn, nhiều đích: thêm siêu nguồn, siêu đích.','Sức chứa trên đỉnh: tách mỗi đỉnh thành hai.','Số đường đi rời nhau theo cạnh: sức chứa 1 mỗi cạnh.'],
 more:[['CSES Graph Algorithms','https://cses.fi/problemset/'],['Codeforces tag flows','https://codeforces.com/problemset?tags=flows'],['Codeforces tag graph matchings','https://codeforces.com/problemset?tags=graph+matchings'],['cp-algorithms: Edmonds–Karp','https://cp-algorithms.com/graph/edmonds_karp.html'],['VisuAlgo Max Flow','https://visualgo.net/en/maxflow'],['Kattis: maxflow','https://open.kattis.com/problems/maxflow']],
 rows:[
  cs(1694,'CSES Download Speed','Luồng cực đại cơ bản','TB','n ≤ 500, m ≤ 1000, sức chứa lớn: dùng Edmonds–Karp/Dinic.'),
  cs(1695,'CSES Police Chase','Lát cắt nhỏ nhất','Khó','Sau luồng, BFS từ s trên đồ thị phần dư; in cạnh đi từ S sang T.'),
  cs(1696,'CSES School Dance','Ghép cặp hai phía','TB','s → nam → nữ → t, mọi sức chứa 1.'),
  cs(1711,'CSES Distinct Routes','Đường rời nhau theo cạnh','Khó','Phân rã luồng thành các đường.'),
  ot('SPOJ MAXFLOW','https://www.spoj.com/problems/MAXFLOW/','SPOJ','Luồng trên cây','TB','Dạng đặc biệt, có lời giải bằng LCA.'),
  ot('Kattis maxflow','https://open.kattis.com/problems/maxflow','Kattis','Luồng cực đại cơ bản','TB','In lại các cạnh có luồng.'),
  me('Trace Edmonds–Karp trên mạng 6 đỉnh ở bộ minh họa, ghi đường tăng luồng, nút cổ chai và lát cắt cuối.','Trace tay','TB','Giá trị luồng bằng sức chứa lát cắt.'),
  me('Dựng ví dụ làm Ford–Fulkerson dùng DFS chạy 2·10^9 lần lặp, rồi giải thích vì sao Edmonds–Karp chạy 2 lần.','Cải thiện thuật toán','Khó','Hai cạnh 10^9 và một cạnh giữa sức chứa 1.'),
  me('Chuyển bài ghép cặp 3 người - 3 việc thành bài luồng, giải bằng tay.','Mô hình hóa','TB','Thêm s và t, sức chứa 1.')
 ]},
{id:'ex-theory',sec:'s-proof',title:'Lý thuyết tự luận, chứng minh, độ phức tạp',
 pats:['Chọn thuật toán đúng cho từng điều kiện của đề.','Viết chứng minh ngắn (5–8 dòng) cho các định lý nền tảng.','Phân tích độ phức tạp bằng cách đếm số lần mỗi đỉnh/cạnh được xử lý.','Cho phản ví dụ.'],
 more:[],
 rows:[
  me('Chứng minh: số đỉnh bậc lẻ của đồ thị vô hướng luôn chẵn.','Chứng minh','Dễ','Bổ đề bắt tay.'),
  me('Chứng minh: cây có n đỉnh có đúng n-1 cạnh.','Chứng minh','Dễ','Quy nạp, bỏ một lá.'),
  me('Chứng minh: cây nhị phân đầy có L = I + 1.','Chứng minh','Dễ','Đếm cạnh hai cách.'),
  me('Chứng minh điều kiện cần và đủ cho chu trình Euler vô hướng.','Chứng minh','TB','Cần: mỗi lần qua đỉnh dùng 2 cạnh. Đủ: ghép các chu trình con.'),
  me('Chứng minh: đồ thị hai phía khi và chỉ khi không có chu trình độ dài lẻ.','Chứng minh','TB','Tô màu theo khoảng cách chẵn lẻ từ gốc.'),
  me('Chứng minh tính đúng của Dijkstra (nêu rõ chỗ dùng w ≥ 0).','Chứng minh','TB','Bất biến: đỉnh cố định có nhãn bằng khoảng cách thật.'),
  me('Cho phản ví dụ Dijkstra, Prim hoặc Kruskal chạy sai ở đâu khi điều kiện đề không thỏa.','Phản ví dụ','TB','Dijkstra sai với cạnh âm.'),
  me('Phân tích độ phức tạp BFS với danh sách kề và với ma trận kề.','Độ phức tạp','Dễ','O(n+m) và O(n^2).'),
  me('So sánh Prim bằng mảng, Prim bằng heap, Kruskal trên đồ thị dày và thưa.','Độ phức tạp','TB','Dày: m ≈ n^2.'),
  me('Ford–Fulkerson có luôn dừng không? Nêu điều kiện (sức chứa nguyên) và cho phản ví dụ sức chứa vô tỉ.','Lý thuyết','Khó','Ngoài tài liệu; chỉ cần biết có tồn tại.')
 ]}
];

/* ---------- Study sites ---------- */
const SITES = [
 ['LeetCode','https://leetcode.com/problemset/','Nhiều bài nhất cho BFS/DFS, cây, heap, Dijkstra, MST, DSU. Ít bài luồng và Euler.','Lọc theo tag Graph, Tree, Heap, Union Find.'],
 ['CSES Problem Set','https://cses.fi/problemset/','Bộ bài đồ thị gọn, chuẩn nhất: BFS, Dijkstra, Bellman–Ford, Floyd, MST, Euler, Hamilton, luồng.','Làm hết mục Graph Algorithms.'],
 ['VNOI Wiki và VNOI Judge','https://wiki.vnoi.info/','Giải thích thuật toán bằng tiếng Việt kèm bài tập; Judge có bài đồ thị mọi cấp.','Đọc wiki, rồi giải bài trên oj.vnoi.info.'],
 ['VisuAlgo','https://visualgo.net/en','Hoạt hình từng bước: BFS/DFS, SSSP, MST, luồng, BST, heap.','Dùng để kiểm tra trace tay.'],
 ['cp-algorithms','https://cp-algorithms.com/','Giải thích, chứng minh và code mẫu cho gần như mọi thuật toán trong môn.','Đọc phần Graphs.'],
 ['Codeforces','https://codeforces.com/problemset','Kho bài khổng lồ lọc theo tag (graphs, shortest paths, dfs and similar, flows, dsu, trees).','Chọn bài đến khoảng 1800 điểm.'],
 ['GeeksforGeeks','https://www.geeksforgeeks.org/graph-data-structure-and-algorithms/','Lý thuyết ngắn và code mẫu Python cho từng thuật toán.','Dùng để tra nhanh.'],
 ['HackerRank','https://www.hackerrank.com/domains/data-structures','Bài nhập môn, hợp để làm quen định dạng input/output.','Mục Trees, Heap.'],
 ['SPOJ và Kattis','https://www.spoj.com/problems/classical/','Bài kinh điển, có nhiều bài luồng và ghép cặp.','Tìm theo tên thuật toán.'],
 ['NetworkX','https://networkx.org/documentation/stable/','Thư viện Python để kiểm tra kết quả tự cài của bạn.','Dùng khi tự luyện, không dùng khi thi nếu đề cấm.']
];

const PLAN = [
 ['1','Python toolkit, biểu diễn đồ thị, BFS/DFS','Viết BFS, DFS, đếm thành phần không nhìn mẫu; chạy bộ phòng thí nghiệm đồ thị.','ex-repr, ex-bfs'],
 ['2','Dijkstra, Bellman–Ford, Floyd–Warshall','Trace tay bảng Dijkstra 10 đỉnh và khớp với code; làm LC 743, 1631, 787, 1334.','ex-dijkstra, ex-bf, ex-fw'],
 ['3','Cây, BST, heap, MST, Union–Find','Tự cài DSU, Kruskal, Prim, BST insert/delete, MaxHeap; LC 1584, 98, 450, 215.','ex-tree, ex-heap, ex-mst'],
 ['4','Euler, Hamilton và TSP','Viết Hierholzer; LC 332; Held–Karp trên n = 4 rồi n = 10.','ex-euler, ex-ham'],
 ['5','Mạng và luồng cực đại','Viết Edmonds–Karp, in lát cắt; CSES Download Speed và Police Chase.','ex-flow'],
 ['6','Tổng hợp lý thuyết và thi thử','Viết lại các chứng minh, thuộc bảng độ phức tạp, làm đề cũ có bấm giờ.','ex-theory']
];
