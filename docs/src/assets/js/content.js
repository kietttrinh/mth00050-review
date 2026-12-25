'use strict';
/* ---------- Python code shown in the collapsible blocks ---------- */
const CODE = {
toolkit: String.raw`import sys, heapq
from collections import deque, defaultdict
from itertools import count, permutations, combinations
INF = float('inf')
sys.setrecursionlimit(10**6)

# 1. A node is a dict KEY, not an array index.
# The node can be a number, a string or a tuple.
g_int = {1: [2, 3], 2: [4], 3: [4], 4: []}
g_str = {'s': ['a', 'b'], 'a': ['t'], 'b': ['t'], 't': []}
g_xy = {(0, 0): [(0, 1)], (0, 1): [(0, 0)]}

# A node must be hashable (int, str, tuple, frozenset), never a list.
# Input shapes that appear in practice problems:
#   unweighted: graph[u] = [v, ...]
#   weighted:   graph[u] = [(v, w), ...]
#   edge list:  vertices = [...], edges = [(u, v, w), ...]
#   network:    capacity[u][v] = capacity   (nested dict)
# Every vertex is a key, even one with no outgoing edge.

# 2. Normalise the input: never change it, make every vertex a key.
def normalize(graph):
    adj = {u: list(vs) for u, vs in graph.items()}
    for u, vs in graph.items():
        for v in vs:
            # v may appear only on the right-hand side
            adj.setdefault(v, [])
    return adj

def sort_key(x):
    # makes int and str values comparable
    return (type(x).__name__, x)

def vertices_of(edges, extra=()):
    # collect the vertices of an edge list
    vs = {x for u, v, *_ in edges for x in (u, v)} | set(extra)
    return sorted(vs, key=sort_key)

# 3. Habits for nodes that are not numbers.
# Initialise per node, not per range(n).
dist = {v: INF for v in g_str}
# The parent of the root is None.
par = dict.fromkeys(g_str)
# Compare with None using "is": 0 is falsy too.
if dist['s'] is None:
    pass

# A counter breaks ties, so two nodes are never compared.
pq, tie = [], count()
heapq.heappush(pq, (5, next(tie), 'A'))
d, _, u = heapq.heappop(pq)
# deque is an O(1) queue; list.pop(0) costs O(n).
q = deque(['s'])
u = q.popleft()

# Need a matrix or a bitmask? Number the nodes temporarily.
names = list(g_str)
idx = {v: i for i, v in enumerate(names)}
# names[i] maps an index back to its node.
# mask >> i & 1 tests bit i; mask | (1 << i) sets bit i.

# 4. Fast input (for online judges).
# data = sys.stdin.read().split()
# n, m = int(data[0]), int(data[1])`,

repr: String.raw`def edges_to_adj(vertices, edges, directed=False):
    # edges = [(u, v), ...]
    adj = {v: [] for v in vertices}
    for u, v in edges:
        adj[u].append(v)
        if not directed:
            # self-loop u == v: u occurs twice -> degree +2
            adj[v].append(u)
    return adj

def adj_to_edges(adj, directed=False):
    # simple graph
    seen, edges = set(), []
    for u in adj:
        for v in adj[u]:
            # frozenset: (u, v) and (v, u) are the same edge
            key = (u, v) if directed else frozenset((u, v))
            if key not in seen:
                seen.add(key)
                edges.append((u, v))
    return edges

def to_matrix(adj):
    # returns (names, M); M[i][j] corresponds to names[i], names[j]
    names = list(adj)
    idx = {v: i for i, v in enumerate(names)}
    M = [[0] * len(names) for _ in names]
    for u in adj:
        for v in adj[u]:
            # += so that parallel edges are counted
            M[idx[u]][idx[v]] += 1
    return names, M

def from_matrix(names, M):
    adj = {}
    for i in range(len(names)):
        adj[names[i]] = []
        for j in range(len(names)):
            # M[i][j] counts parallel edges
            for _ in range(M[i][j]):
                adj[names[i]].append(names[j])
    return adj

def degrees(adj, directed=False):
    if not directed:
        # a self-loop was already counted twice above
        return {v: len(adj[v]) for v in adj}
    out = {v: len(adj[v]) for v in adj}
    inn = dict.fromkeys(adj, 0)
    for u in adj:
        for v in adj[u]:
            inn[v] += 1
    # (in-degree, out-degree)
    return {v: (inn[v], out[v]) for v in adj}

def handshake_ok(adj):
    # sum of degrees = 2m (undirected)
    return sum(len(vs) for vs in adj.values()) % 2 == 0

def mat_mul(A, B):
    n = len(A)
    C = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            for k in range(n):
                C[i][j] += A[i][k] * B[k][j]
    return C

def count_walks(A, k):
    # A^k[i][j] = number of walks of length k from i to j
    n = len(A)
    R = [[int(i == j) for j in range(n)] for i in range(n)]
    # fast exponentiation: O(n^3 log k)
    while k:
        if k & 1:
            R = mat_mul(R, A)
        A = mat_mul(A, A)
        k >>= 1
    return R

def is_bipartite(adj):
    color = {}
    for s in adj:
        if s in color: continue
        color[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in color:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return False
    return True`,

bfs: String.raw`def bfs(graph, s):
    # None means: not visited yet / no parent
    dist = dict.fromkeys(graph)
    par = dict.fromkeys(graph)
    dist[s] = 0
    q = deque([s])
    while q:
        u = q.popleft()
        for v in graph[u]:
            # mark v as soon as it is put in the queue
            if dist[v] is None:
                dist[v] = dist[u] + 1
                par[v] = u
                q.append(v)
    return dist, par

def get_path(par, s, t):
    # follow the parents from t back to s
    if t != s and par[t] is None:
        # t was never reached
        return None
    p = [t]
    while p[-1] != s:
        p.append(par[p[-1]])
    return p[::-1]

def dfs_iter(graph, s):
    seen, order, st = set(), [], [s]
    while st:
        u = st.pop()
        if u in seen: continue
        seen.add(u)
        order.append(u)
        # reversed: same visiting order as the recursive version
        for v in reversed(graph[u]):
            if v not in seen:
                st.append(v)
    return order

def dfs_rec(graph, u, seen, order):
    seen.add(u)
    order.append(u)
    for v in graph[u]:
        if v not in seen:
            dfs_rec(graph, v, seen, order)

def components(graph):
    # undirected graph: returns a list of components
    seen, comps = set(), []
    for s in graph:
        if s in seen: continue
        comp = []
        st = [s]
        seen.add(s)
        while st:
            u = st.pop()
            comp.append(u)
            for v in graph[u]:
                if v not in seen:
                    seen.add(v)
                    st.append(v)
        comps.append(comp)
    return comps

def bfs_grid(g, start):
    # grid: a node is (row, column); '#' is a wall
    R, C = len(g), len(g[0])
    dist = {start: 0}
    q = deque([start])
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            nxt = (nr, nc)
            if not (0 <= nr < R and 0 <= nc < C): continue
            if g[nr][nc] == '#' or nxt in dist: continue
            dist[nxt] = dist[(r, c)] + 1
            q.append(nxt)
    return dist`,

euler: String.raw`def odd_vertices(graph):
    # 0 odd vertices: an Euler circuit may exist.
    # 2 odd vertices: an Euler path may exist. Otherwise neither.
    # "May": all edges must also lie in ONE connected component.
    return [v for v in graph if len(graph[v]) % 2]

def _hierholzer(adj, start):
    # Edges are deleted from adj as it runs.
    # Degrees are not checked here.
    stack, path = [start], []
    while stack:
        u = stack[-1]
        if adj[u]:
            # take an unused edge and delete it in both directions
            v = adj[u].pop()
            adj[v].remove(u)
            stack.append(v)
        else:
            # no edges left at u: move it to the result
            path.append(stack.pop())
    return path[::-1]

def euler_circuit(graph, start):
    # undirected, simple; returns [start, ..., start] or None
    # copy the graph: the algorithm deletes edges
    adj = {u: list(vs) for u, vs in graph.items()}
    m = sum(len(vs) for vs in adj.values()) // 2
    if m == 0: return [start]
    if odd_vertices(adj): return None
    path = _hierholzer(adj, start)
    # fewer edges used: some edges are in another component
    if len(path) != m + 1:
        return None
    return path

def euler_path(graph):
    # an Euler path does not have to return to the start
    adj = {u: list(vs) for u, vs in graph.items()}
    m = sum(len(vs) for vs in adj.values()) // 2
    odd = odd_vertices(adj)
    if len(odd) not in (0, 2):
        return None
    if odd:
        start = odd[0]
    else:
        # no odd vertex: start at any vertex that has an edge
        start = next((u for u in adj if adj[u]), next(iter(adj)))
    path = _hierholzer(adj, start)
    if len(path) != m + 1:
        return None
    return path

def euler_circuit_directed(graph, start):
    # directed: in-degree = out-degree at every vertex
    adj = {u: list(vs) for u, vs in graph.items()}
    indeg = dict.fromkeys(adj, 0)
    for u in adj:
        for v in adj[u]:
            indeg[v] += 1
    # every vertex needs out-degree = in-degree
    if any(len(adj[v]) != indeg[v] for v in adj): return None
    m = sum(len(vs) for vs in adj.values())
    stack, path = [start], []
    while stack:
        u = stack[-1]
        if adj[u]:
            # directed: there is no reverse edge to delete
            stack.append(adj[u].pop())
        else:
            path.append(stack.pop())
    path.reverse()
    if len(path) != m + 1:
        return None
    return path`,

ham: String.raw`def tsp_brute(V, w):
    # w[u][v] = cost; tries (n-1)! orders
    s, rest = V[0], V[1:]
    best = (INF, None)
    # the start is fixed, so rotations are not counted twice
    for p in permutations(rest):
        route = (s,) + p + (s,)
        c = sum(w[a].get(b, INF) for a, b in zip(route, route[1:]))
        if c < best[0]:
            best = (c, route)
    return best

def held_karp(V, w):
    # dp[mask][u] = cheapest way to visit the cities in mask and
    # end at u. Runs in O(2^n * n^2).
    n = len(V)
    full = 1 << n
    if n == 1: return 0, (V[0], V[0])
    dp = [[INF] * n for _ in range(full)]
    prev = [[-1] * n for _ in range(full)]
    # start: only V[0] is visited and we stand at V[0]
    dp[1][0] = 0
    # only masks that contain bit 0 (the start city)
    for mask in range(1, full, 2):
        for u in range(n):
            if not (mask >> u) & 1: continue
            if dp[mask][u] == INF: continue
            for v in range(n):
                if (mask >> v) & 1: continue
                nm = mask | (1 << v)
                c = dp[mask][u] + w[V[u]].get(V[v], INF)
                if c < dp[nm][v]:
                    dp[nm][v] = c
                    prev[nm][v] = u
    best, last = INF, -1
    for u in range(1, n):
        c = dp[full - 1][u] + w[V[u]].get(V[0], INF)
        if c < best:
            best, last = c, u
    if last == -1: return INF, None
    # trace back through prev
    seq, mask, u = [], full - 1, last
    while u != 0:
        seq.append(V[u])
        pu = prev[mask][u]
        mask ^= 1 << u
        u = pu
    return best, (V[0],) + tuple(reversed(seq)) + (V[0],)

def hamilton_cycle(graph, start):
    # undirected, simple; returns [start, ..., start] or None
    n = len(graph)
    # a simple cycle needs at least 3 vertices
    if n < 3: return None
    path, used = [start], {start}
    def go(u):
        # all vertices used: the last one must connect back to start
        if len(path) == n:
            return start in graph[u]
        # use sorted(graph[u]) here for lexicographic order
        for v in graph[u]:
            if v not in used:
                used.add(v)
                path.append(v)
                if go(v): return True
                # backtrack: undo the choice
                path.pop()
                used.remove(v)
        return False
    if go(start):
        return path + [start]
    return None

def ore_condition(graph):
    # Ore: deg(u) + deg(v) >= n for every non-adjacent pair u, v.
    # This is a sufficient condition, not a necessary one.
    n = len(graph)
    nb = {v: set(vs) for v, vs in graph.items()}
    if n < 3: return False
    for u, v in combinations(graph, 2):
        if v not in nb[u] and len(nb[u]) + len(nb[v]) < n:
            return False
    return True`,

dijkstra: String.raw`def dijkstra(graph, s):
    # graph[u] = [(v, w), ...], every w >= 0
    dist = {v: INF for v in graph}
    par = dict.fromkeys(graph)
    dist[s] = 0
    pq, tie = [(0, 0, s)], count(1)
    while pq:
        du, _, u = heapq.heappop(pq)
        # stale entry (lazy deletion)
        if du > dist[u]: continue
        for v, w in graph[u]:
            if du + w < dist[v]:
                dist[v] = du + w
                par[v] = u
                # tie makes equal distances comparable
                heapq.heappush(pq, (dist[v], next(tie), v))
    # read a path with get_path(par, s, t)
    return dist, par

def dijkstra_table(graph, s):
    # O(n^2) version matching the lecture table, prints every step
    dist = {v: INF for v in graph}
    par = dict.fromkeys(graph)
    fixed = []
    dist[s] = 0
    while len(fixed) < len(graph):
        # pick the unfixed vertex with the smallest label
        candidates = [v for v in graph if v not in fixed]
        u = min(candidates, key=lambda v: dist[v])
        # the rest is unreachable
        if dist[u] == INF: break
        fixed.append(u)
        for v, w in graph[u]:
            if v not in fixed and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                par[v] = u
        labels = ', '.join(f'{v}:{d}' for v, d in dist.items())
        print(f'pick {u!r:>4} (d={dist[u]})   labels: ' + labels)
    return dist, par

def to_none(dist):
    # turn INF into None as the statement requires
    return {v: None if d == INF else d for v, d in dist.items()}`,

bf: String.raw`def bellman_ford(vertices, edges, s):
    # edges = [(u, v, w)], w may be negative
    dist = {v: INF for v in vertices}
    par = dict.fromkeys(vertices)
    dist[s] = 0
    for _ in range(len(vertices) - 1):
        changed = False
        for u, v, w in edges:
            # check INF before adding
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                par[v] = u
                changed = True
        # early exit: much faster in practice
        if not changed: break
    # one more pass: an edge that still improves means a negative cycle
    neg = False
    for u, v, w in edges:
        if dist[u] != INF and dist[u] + w < dist[v]:
            neg = True
    return dist, par, neg`,

fw: String.raw`def floyd_warshall(vertices, edges):
    # all pairs; w may be negative
    V = list(vertices)
    d = {u: {v: INF for v in V} for u in V}
    nxt = {u: dict.fromkeys(V) for u in V}
    for u in V:
        d[u][u] = 0
    for u, v, w in edges:
        # parallel edges: keep the lightest one
        if w < d[u][v]:
            d[u][v] = w
            nxt[u][v] = v
    # k MUST be the outermost loop
    for k in V:
        for i in V:
            # i cannot reach k, so k cannot help
            if d[i][k] == INF: continue
            for j in V:
                if d[i][k] + d[k][j] < d[i][j]:
                    d[i][j] = d[i][k] + d[k][j]
                    nxt[i][j] = nxt[i][k]
    # d[v][v] < 0 means v lies on a negative cycle
    neg = any(d[v][v] < 0 for v in V)
    return d, nxt, neg

def fw_path(nxt, u, v):
    if u != v and nxt[u][v] is None: return None
    p = [u]
    while u != v:
        u = nxt[u][v]
        p.append(u)
    return p`,

bst: String.raw`class Node:
    def __init__(self, key):
        # key: any comparable value
        self.key = key
        self.left = None
        self.right = None

def insert(r, k):
    if r is None: return Node(k)
    if k < r.key:
        r.left = insert(r.left, k)
    elif k > r.key:
        r.right = insert(r.right, k)
    return r

def search(r, k):
    while r is not None and r.key != k:
        if k < r.key:
            r = r.left
        else:
            r = r.right
    return r

def delete(r, k):
    if r is None: return None
    if k < r.key:
        r.left = delete(r.left, k)
    elif k > r.key:
        r.right = delete(r.right, k)
    else:
        # 0 or 1 child
        if r.left is None: return r.right
        if r.right is None: return r.left
        # two children: copy the smallest key of the right subtree here
        m = r.right
        while m.left:
            m = m.left
        r.key = m.key
        # then delete that key from the right subtree
        r.right = delete(r.right, m.key)
    return r

def preorder(r):
    if r is None: return []
    return [r.key] + preorder(r.left) + preorder(r.right)

def inorder(r):
    if r is None: return []
    return inorder(r.left) + [r.key] + inorder(r.right)

def postorder(r):
    if r is None: return []
    return postorder(r.left) + postorder(r.right) + [r.key]

def inorder_iter(r):
    # iterative version using a stack
    res = []
    st = []
    while r or st:
        while r:
            st.append(r)
            r = r.left
        r = st.pop()
        res.append(r.key)
        r = r.right
    return res

def levelorder(r):
    res = []
    q = deque()
    if r:
        q.append(r)
    while q:
        x = q.popleft()
        res.append(x.key)
        if x.left:
            q.append(x.left)
        if x.right:
            q.append(x.right)
    return res

def height(r):
    # measured in edges, so an empty tree has height -1
    if r is None:
        return -1
    return 1 + max(height(r.left), height(r.right))

def is_bst(r, lo=None, hi=None):
    # compare with a RANGE (lo, hi), not only with the two children
    if r is None: return True
    if lo is not None and r.key <= lo: return False
    if hi is not None and r.key >= hi: return False
    return is_bst(r.left, lo, r.key) and is_bst(r.right, r.key, hi)

def build_from_pre_in(pre, ino):
    # pre-order gives the root, in-order splits left/right
    pos = {k: i for i, k in enumerate(ino)}
    it = iter(pre)
    def go(l, r):
        if l > r: return None
        k = next(it)
        node = Node(k)
        m = pos[k]
        node.left = go(l, m - 1)
        node.right = go(m + 1, r)
        return node
    return go(0, len(ino) - 1)`,

heap: String.raw`class MaxHeap:
    # 1-indexed array: children of i are 2i and 2i+1; the parent is i//2
    def __init__(self):
        self.a = [None]
    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        # sift up
        while i > 1 and a[i // 2] < a[i]:
            a[i // 2], a[i] = a[i], a[i // 2]
            i //= 2
    def pop(self):
        a = self.a
        top = a[1]
        last = a.pop()
        if len(a) > 1:
            # move the last element to the root, then sift down
            a[1] = last
            sift_down(a, 1, len(a) - 1)
        return top
    def peek(self):
        # the largest key, without removing it
        return self.a[1]
    def __len__(self):
        return len(self.a) - 1

def sift_down(a, i, n):
    # a is 1-indexed, n = number of elements
    while True:
        l, r, big = 2 * i, 2 * i + 1, i
        if l <= n and a[l] > a[big]:
            big = l
        if r <= n and a[r] > a[big]:
            big = r
        if big == i: return
        a[i], a[big] = a[big], a[i]
        i = big

def build_heap(items):
    # O(n), not O(n log n)
    a = [None] + list(items)
    n = len(a) - 1
    for i in range(n // 2, 0, -1):
        sift_down(a, i, n)
    return a[1:]

# Library: heapq.heapify(a) builds a min-heap in O(n).
# For a max-heap, negate the keys.
# Items that cannot be compared: push (priority, next(tie), item)
# with tie = count().`,

minheap: String.raw`class MinHeap:
    # 1-indexed array: children of i are 2i and 2i+1; the parent is i//2
    # Same code as MaxHeap, with the comparisons turned around
    def __init__(self):
        self.a = [None]
    def push(self, x):
        a = self.a
        a.append(x)
        i = len(a) - 1
        # sift up
        while i > 1 and a[i // 2] > a[i]:
            a[i // 2], a[i] = a[i], a[i // 2]
            i //= 2
    def pop(self):
        a = self.a
        top = a[1]
        last = a.pop()
        if len(a) > 1:
            # move the last element to the root, then sift down
            a[1] = last
            sift_down_min(a, 1, len(a) - 1)
        return top
    def peek(self):
        # the smallest key, without removing it
        return self.a[1]
    def __len__(self):
        return len(self.a) - 1

def sift_down_min(a, i, n):
    # a is 1-indexed, n = number of elements
    while True:
        l = 2 * i
        r = 2 * i + 1
        small = i
        if l <= n and a[l] < a[small]:
            small = l
        if r <= n and a[r] < a[small]:
            small = r
        if small == i:
            return
        a[i], a[small] = a[small], a[i]
        i = small`,

heapq_use: String.raw`import heapq
from itertools import count

def heap_sort(items):
    # heapq is a min-heap on a plain list: the smallest comes out first
    h = []
    for x in items:
        heapq.heappush(h, x)
    out = []
    while h:
        out.append(heapq.heappop(h))
    return out

def heap_sort_desc(items):
    # a max-heap: push -x, and negate again when popping
    h = []
    for x in items:
        heapq.heappush(h, -x)
    out = []
    while h:
        out.append(-heapq.heappop(h))
    return out

def k_largest(nums, k):
    # keep a min-heap of the k largest so far: its root is the smallest
    h = []
    for x in nums:
        heapq.heappush(h, x)
        if len(h) > k:
            heapq.heappop(h)
    return sorted(h, reverse=True)

def run_tasks(tasks):
    # a smaller priority number runs first; tie breaks equal priorities
    # so Python never has to compare the task names
    tie = count()
    h = []
    for priority, name in tasks:
        heapq.heappush(h, (priority, next(tie), name))
    order = []
    while h:
        priority, _, name = heapq.heappop(h)
        order.append(name)
    return order`,

mst: String.raw`class DSU:
    # items can be any hashable value
    def __init__(self, items):
        self.p = {x: x for x in items}
        self.r = dict.fromkeys(items, 0)
    def find(self, x):
        while self.p[x] != x:
            # path compression
            self.p[x] = self.p[self.p[x]]
            x = self.p[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        # same component: adding the edge would create a cycle
        if a == b: return False
        if self.r[a] < self.r[b]:
            a, b = b, a
        self.p[b] = a
        if self.r[a] == self.r[b]:
            self.r[a] += 1
        return True

def kruskal(vertices, edges):
    # edges = [(u, v, w)]
    dsu = DSU(vertices)
    tree, total = [], 0
    # sort by w; change the key for a different tie-break
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if dsu.union(u, v):
            tree.append((u, v, w))
            total += w
            if len(tree) == len(vertices) - 1: break
    # len(tree) < n - 1: the graph is disconnected
    return total, tree

def prim(graph, s):
    # graph[u] = [(v, w), ...] (undirected: every edge is listed twice)
    seen, tree, total = set(), [], 0
    pq, tie = [(0, 0, s, None)], count(1)
    while pq and len(seen) < len(graph):
        w, _, u, p = heapq.heappop(pq)
        if u in seen: continue
        seen.add(u)
        total += w
        if p is not None:
            tree.append((p, u, w))
        for v, wv in graph[u]:
            if v not in seen:
                heapq.heappush(pq, (wv, next(tie), v, u))
    return total, tree`,

flow: String.raw`def max_flow(capacity, s, t, bfs=True):
    # capacity[u][v] = capacity; any node type
    # residual graph = copy of the capacities
    res = {u: dict(vs) for u, vs in capacity.items()}
    res.setdefault(s, {})
    res.setdefault(t, {})
    for u in capacity:
        for v in capacity[u]:
            # reverse arc with capacity 0 if absent
            res.setdefault(v, {}).setdefault(u, 0)
    flow = 0
    while True:
        par = {s: None}
        frontier = deque([s])
        while frontier and t not in par:
            # BFS: Edmonds–Karp; stack: Ford–Fulkerson style
            u = frontier.popleft() if bfs else frontier.pop()
            for v, r in res[u].items():
                if r > 0 and v not in par:
                    par[v] = u
                    frontier.append(v)
        # no augmenting path left
        if t not in par: break
        # bottleneck = smallest residual capacity on the path
        b, v = INF, t
        while v != s:
            b = min(b, res[par[v]][v])
            v = par[v]
        v = t
        while v != s:
            # decrease the forward arc, increase the reverse arc
            u = par[v]
            res[u][v] -= b
            res[v][u] += b
            v = u
        flow += b
    return flow, res

def min_cut(capacity, res, s):
    # call this after max_flow has finished
    # S = vertices still reachable from s in the residual graph
    S, st = {s}, [s]
    while st:
        u = st.pop()
        for v, r in res[u].items():
            if r > 0 and v not in S:
                S.add(v)
                st.append(v)
    # arcs leaving S; their total capacity equals the maximum flow
    cut = []
    for u in capacity:
        for v in capacity[u]:
            if u in S and v not in S:
                cut.append((u, v))
    return S, cut

def max_matching(left, right, edges):
    # maximum matching of a bipartite graph = maximum flow of a network
    # S and T are new vertices: they must not clash with existing names
    cap = {'S': {u: 1 for u in left}, 'T': {}}
    for u in left:
        cap[u] = {}
    for v in right:
        cap[v] = {'T': 1}
    for u, v in edges:
        cap[u][v] = 1
    return max_flow(cap, 'S', 'T')[0]`,
special: String.raw`def two_coloring(adj):
    # {v: 0/1} if bipartite, otherwise None
    color = {}
    for s in adj:
        if s in color: continue
        color[s] = 0
        q = deque([s])
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in color:
                    color[v] = 1 - color[u]
                    q.append(v)
                # same colour on both ends: an odd cycle exists
                elif color[v] == color[u]:
                    return None
    return color

def is_complete(adj):
    # K_n: simple graph, every pair of vertices is adjacent
    n = len(adj)
    for v in adj:
        # no self-loop, no parallel edge, exactly n - 1 neighbours
        if v in adj[v]:
            return False
        if len(set(adj[v])) != len(adj[v]):
            return False
        if len(adj[v]) != n - 1:
            return False
    return True

def is_cycle_graph(adj):
    # C_n: n >= 3, connected, every vertex has degree 2
    if len(adj) < 3:
        return False
    for v in adj:
        if len(adj[v]) != 2:
            return False
    s = next(iter(adj))
    seen, st = {s}, [s]
    while st:
        u = st.pop()
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                st.append(v)
    # without this check, several disjoint cycles would also pass
    return len(seen) == len(adj)

def is_complete_bipartite(adj):
    # K_{p,q}: bipartite and every cross pair is adjacent
    color = two_coloring(adj)
    if color is None:
        return False
    A = {v for v in adj if color[v] == 0}
    B = set(adj) - A
    if not A or not B:
        return False
    for v in adj:
        # a vertex must be adjacent to the WHOLE other side
        other_side = B if v in A else A
        if set(adj[v]) != other_side:
            return False
    return True

def count_components(vertices, edges, skip=None):
    # skip = index of the edge to ignore
    parent = {v: v for v in vertices}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    comps = len(parent)
    for i, (u, v) in enumerate(edges):
        if i == skip: continue
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            comps -= 1
    return comps

def find_bridges(vertices, edges):
    # bridge: removing it increases the number of components
    base = count_components(vertices, edges)
    bridges = []
    for i, e in enumerate(edges):
        if count_components(vertices, edges, skip=i) > base:
            bridges.append(e)
    return bridges

def find_cut_vertices(vertices, edges):
    # cut vertex: removing it (and its edges) increases the number
    # of components
    base = count_components(vertices, edges)
    cuts = []
    for x in vertices:
        rest = [v for v in vertices if v != x]
        sub = [(u, v) for u, v in edges if x != u and x != v]
        if count_components(rest, sub) > base:
            cuts.append(x)
    return cuts`,
euler_check: String.raw`def euler_kind(graph):
    # undirected: returns 'circuit', 'path' or None
    # live = vertices with an edge (isolated vertices are ignored)
    live = [v for v in graph if graph[v]]
    if not live: return 'circuit'
    # all vertices with edges must lie in one component
    seen, st = {live[0]}, [live[0]]
    while st:
        u = st.pop()
        for v in graph[u]:
            if v not in seen:
                seen.add(v)
                st.append(v)
    if any(v not in seen for v in live): return None
    # count the odd-degree vertices (a self-loop adds 2 to a degree)
    odd = sum(len(graph[v]) % 2 for v in graph)
    kind = None
    if odd == 0:
        kind = 'circuit'
    elif odd == 2:
        kind = 'path'
    return kind

def euler_kind_directed(graph):
    # directed: check d+ - d- at every vertex and weak connectivity
    out = {v: len(graph[v]) for v in graph}
    inn = dict.fromkeys(graph, 0)
    und = {v: set() for v in graph}
    for u in graph:
        for v in graph[u]:
            inn[v] += 1
            und[u].add(v)
            und[v].add(u)
    live = [v for v in graph if out[v] or inn[v]]
    if live:
        seen, st = {live[0]}, [live[0]]
        while st:
            u = st.pop()
            for v in und[u]:
                if v not in seen:
                    seen.add(v)
                    st.append(v)
        if any(v not in seen for v in live): return None
    # the non-zero values of d+ - d-, sorted
    diff = []
    for v in graph:
        if out[v] != inn[v]:
            diff.append(out[v] - inn[v])
    diff.sort()
    kind = None
    if not diff:
        kind = 'circuit'
    elif diff == [-1, 1]:
        kind = 'path'
    return kind`,
fleury: String.raw`def fleury(vertices, edges, start=None):
    # edges = [(u, v), ...]; parallel edges and self-loops are allowed
    # inc[v] = indices of the edges at v
    inc = {v: [] for v in vertices}
    for i, (u, v) in enumerate(edges):
        # a self-loop is stored twice (degree 2)
        inc[u].append(i)
        inc[v].append(i)
    odd = [v for v in vertices if len(inc[v]) % 2]
    # Euler's theorem: 0 or 2 odd vertices
    if len(odd) not in (0, 2): return None
    if start is None:
        if odd:
            start = odd[0]
        else:
            # no odd vertex: start anywhere an edge exists
            first = [v for v in vertices if inc[v]]
            start = first[0] if first else next(iter(vertices))
    elif odd and start not in odd:
        # an open path must start at an odd-degree vertex
        return None

    used = [False] * len(edges)
    def other(i, u):
        # the other endpoint of edge i
        a, b = edges[i]
        return b if a == u else a
    def reachable(src, banned):
        # vertices reachable through unused edges, ignoring one edge
        seen, st = {src}, [src]
        while st:
            x = st.pop()
            for i in inc[x]:
                if used[i] or i == banned: continue
                y = other(i, x)
                if y not in seen:
                    seen.add(y)
                    st.append(y)
        return seen
    def is_bridge(i, u):
        # does removing edge i disconnect u from the other endpoint?
        return other(i, u) not in reachable(u, i)

    walk, u = [start], start
    for _ in range(len(edges)):
        free = [i for i in inc[u] if not used[i]]
        # stuck: edges remain, but in another component
        if not free: return None
        # prefer an edge that is not a bridge
        pick = free[0]
        if len(free) > 1:
            for i in free:
                if not is_bridge(i, u):
                    pick = i
                    break
        used[pick] = True
        u = other(pick, u)
        walk.append(u)
    return walk`,
dsu: String.raw`class DSU:
    # any hashable element
    def __init__(self, items):
        # initially every element is its own set
        self.parent = {x: x for x in items}
        # upper bound on the tree height
        self.rank = dict.fromkeys(items, 0)

    def find(self, x):
        # representative (root) of the set containing x
        while self.parent[x] != x:
            # path compression: skip to the grandparent
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a, b):
        # True if merged, False if already in the same set
        a, b = self.find(a), self.find(b)
        if a == b: return False
        # attach the shorter tree under the taller one
        if self.rank[a] < self.rank[b]:
            a, b = b, a
        self.parent[b] = a
        if self.rank[a] == self.rank[b]:
            self.rank[a] += 1
        return True`,
kruskal: String.raw`def kruskal(vertices, edges):
    # edges = [(u, v, w)]
    dsu = DSU(vertices)
    tree, total = [], 0
    # sort by w; change the key for a different tie-break
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        if dsu.union(u, v):
            tree.append((u, v, w))
            total += w
            if len(tree) == len(vertices) - 1: break
    # len(tree) < n - 1: the graph is disconnected
    return total, tree`,
prim: String.raw`def prim(graph, s):
    # graph[u] = [(v, w), ...] (undirected: every edge is listed twice)
    seen, tree, total = set(), [], 0
    pq, tie = [(0, 0, s, None)], count(1)
    while pq and len(seen) < len(graph):
        w, _, u, p = heapq.heappop(pq)
        if u in seen: continue
        seen.add(u)
        total += w
        if p is not None:
            tree.append((p, u, w))
        for v, wv in graph[u]:
            if v not in seen:
                heapq.heappush(pq, (wv, next(tie), v, u))
    return total, tree`,
flow_node: String.raw`def max_flow_node_cap(capacity, node_cap, s, t, bfs=True):
    # Maximum flow when some vertices have a capacity too.
    # capacity[u][v] = arc capacity; node_cap[v] = capacity of vertex v.
    # A vertex missing from node_cap is unlimited; s and t never are.
    # Idea: split every vertex v into (v, 'in') -> (v, 'out') with
    # capacity node_cap[v], then run the ordinary max_flow.
    # every vertex once, in a fixed order
    names = [s, t]
    for u in capacity:
        for x in [u] + list(capacity[u]):
            if x not in names:
                names.append(x)
    split = {}
    # step 1: one internal arc per vertex
    for v in names:
        c = node_cap.get(v, INF)
        if v in (s, t): c = INF
        split[(v, 'in')] = {(v, 'out'): c}
        split[(v, 'out')] = {}
    # step 2: old arcs leave 'out' and enter 'in'
    for u in capacity:
        for v, c in capacity[u].items():
            split[(u, 'out')][(v, 'in')] = c
    # max_flow is the function from Listing 8-1
    return max_flow(split, (s, 'in'), (t, 'out'), bfs)

def bottleneck_vertices(res, node_cap, s):
    # Vertices whose own capacity belongs to a minimum cut.
    # res is the residual graph that max_flow_node_cap computed.
    seen, stack = {(s, 'in')}, [(s, 'in')]
    # collect the part of the residual graph reachable from s
    while stack:
        x = stack.pop()
        for y, r in res[x].items():
            if r > 0 and y not in seen:
                seen.add(y)
                stack.append(y)
    # bottleneck: we reach (v, 'in') but not (v, 'out')
    result = []
    for v in node_cap:
        if (v, 'in') in seen and (v, 'out') not in seen:
            result.append(v)
    return sorted(result)`,
flow_node_search: String.raw`def max_flow_node_search(capacity, node_cap, s, t):
    # Maximum flow with vertex capacities, by changing the search.
    # The graph stays as it is. We store the flow f[u][v] on every arc
    # and through[v] = total flow that has passed through vertex v.
    # The search runs over states (v, side):
    #   (v, 'in')  = we arrived at v and may still use its capacity
    #   (v, 'out') = we are about to leave v
    # Moving (v, 'in') -> (v, 'out') uses capacity of v.
    # Moving (v, 'out') -> (v, 'in') gives it back (the path cancels
    # flow through v).
    # every vertex once, in a fixed order
    names = [s, t]
    for u in capacity:
        for x in [u] + list(capacity[u]):
            if x not in names:
                names.append(x)
    f = {u: {v: 0 for v in capacity.get(u, {})} for u in names}
    # pred[v] = vertices u with an arc (u, v)
    pred = {v: [] for v in names}
    for u in capacity:
        for v in capacity[u]:
            pred[v].append(u)
    through = {v: 0 for v in names}
    # room[v] = capacity of vertex v (s and t are unlimited)
    room = {v: node_cap.get(v, INF) for v in names}
    room[s] = INF
    room[t] = INF
    flow = 0
    while True:
        start, goal = (s, 'out'), (t, 'in')
        # move[state] = (previous state, action)
        move = {start: None}
        queue = deque([start])
        while queue and goal not in move:
            v, side = queue.popleft()
            nxt = []
            if side == 'out':
                # forward arc (v, w): the residual is c - f
                for w, c in capacity.get(v, {}).items():
                    left = c - f[v][w]
                    if left > 0:
                        act = ('arc', v, w, left)
                        nxt.append(((w, 'in'), act))
                # give back capacity of v
                if through[v] > 0:
                    act = ('node-', v, None, through[v])
                    nxt.append(((v, 'in'), act))
            else:
                # spend capacity of v
                left = room[v] - through[v]
                if left > 0:
                    act = ('node+', v, None, left)
                    nxt.append(((v, 'out'), act))
                # cancel flow on arc (u, v)
                for u in pred[v]:
                    if f[u][v] > 0:
                        act = ('back', u, v, f[u][v])
                        nxt.append(((u, 'out'), act))
            for state, act in nxt:
                if state not in move:
                    move[state] = ((v, side), act)
                    queue.append(state)
        if goal not in move: break
        path, state = [], goal
        while move[state] is not None:
            state, act = move[state][0], move[state][1]
            path.append(act)
        # bottleneck over arcs AND vertices
        b = min(act[3] for act in path)
        for kind, x, y, _ in path:
            if kind == 'arc':
                f[x][y] += b
            elif kind == 'back':
                f[x][y] -= b
            elif kind == 'node+':
                through[x] += b
            else:
                through[x] -= b
        flow += b
    return flow, f, through`,
relabel: String.raw`def compact(graph):
    # Relabel arbitrary nodes as 0..n-1, so lists, matrices and
    # bitmasks can be used. Needs normalize and sort_key (Listing 0-1).
    # sorted gives a fixed order, also for mixed int and str
    names = sorted(normalize(graph), key=sort_key)
    # idx: node -> index
    idx = {v: i for i, v in enumerate(names)}
    adj = [[idx[v] for v in graph.get(u, [])] for u in names]
    return names, idx, adj

def restore(names, values):
    # Turn a result indexed by 0..n-1 back into a dict keyed by nodes.
    return {names[i]: x for i, x in enumerate(values)}`,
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
  me('Trace BFS và DFS trên đồ thị 10 đỉnh ở trên bằng tay, rồi so với bộ minh họa.','Trace tay','Dễ','Bài hay hỏi "thứ tự thăm" với quy ước kề theo thứ tự chữ cái.')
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
  me('Cho đồ thị 9 cạnh ở chương Euler (AB, BC, CA, CD, CH, DG, GH, DH, DH). Trace Fleury từ C và Hierholzer từ C, so hai kết quả.','Trace tay','TB','Fleury phải tránh cầu CH khi còn lựa chọn khác.'),
  me('Viết hàm euler_type(n, edges) trả về "circuit", "path" hoặc "none", xử lý cả đỉnh cô lập.','Cài đặt kiểm tra','TB','Bậc chẵn/lẻ cộng liên thông trên các đỉnh có cạnh.'),
  me('Cài Fleury cho đa đồ thị bằng chỉ số cạnh; kiểm tra kết quả bằng cách so với Hierholzer trên 100 đồ thị ngẫu nhiên có điều kiện Euler.','Cài đặt, kiểm thử','Khó','Dùng danh sách cạnh, mỗi cạnh một chỉ số; cầu kiểm tra bằng DFS.'),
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
  me('Chuyển bài ghép cặp 3 người - 3 việc thành bài luồng, giải bằng tay.','Mô hình hóa','TB','Thêm s và t, sức chứa 1.'),
  me('Mỗi đỉnh trung gian của mạng 6 đỉnh có sức chứa riêng. Giải bằng cách tách đỉnh, rồi giải thích cách sửa thuật toán để không đổi đồ thị.','Mô hình hóa','Khó','Cung nội bộ v_in → v_out mang sức chứa c(v); luồng qua v tăng, giảm hay giữ nguyên tùy cách đường tăng luồng vào và ra v.')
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
 ['1','Biểu diễn đồ thị, BFS và DFS','Viết BFS, DFS, đếm thành phần liên thông và truy vết đường đi mà không xem mẫu; chạy bộ thực nghiệm đồ thị.','ex-repr, ex-bfs'],
 ['2','Dijkstra','Trace tay bảng Dijkstra 10 đỉnh và khớp với mã; cài bản heap và bản $O(n^2)$; LC 743, 1631.','ex-dijkstra'],
 ['3','MST: Union–Find, Kruskal, Prim','Tự cài DSU, Kruskal và Prim rồi kiểm tra hai hàm cho cùng tổng; LC 1584, 684.','ex-mst'],
 ['4','Euler: Hierholzer và Fleury','Viết Hierholzer và Fleury, kiểm tra điều kiện trước khi chạy; LC 332; trace ví dụ 9 cạnh bằng tay.','ex-euler'],
 ['5','Luồng: Ford–Fulkerson và Edmonds–Karp','Viết max_flow dùng chung hai thuật toán, in lát cắt cực tiểu; CSES Download Speed và Police Chase.','ex-flow'],
 ['6','Bellman–Ford, Floyd–Warshall, Hamilton và TSP','Hiểu chu trình âm; cài Floyd–Warshall có truy vết; Held–Karp với $n=4$ rồi $n=10$.','ex-bf, ex-fw, ex-ham'],
 ['7','Cây nhị phân, BST và heap','Ba phép duyệt, chèn và xóa BST, MaxHeap tự cài; LC 98, 450, 215.','ex-tree, ex-heap'],
 ['8','Tổng hợp','Viết lại các chứng minh, thuộc bảng độ phức tạp, làm lại câu trắc nghiệm sai và các bài cài đặt có bấm giờ.','ex-theory']
];
