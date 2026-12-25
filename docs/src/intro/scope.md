# Phạm vi nội dung và cách học

## Hình thức bài tập

Phần thực hành gồm hai loại bài: câu trắc nghiệm về độ phức tạp, cách cài đặt và định nghĩa của các thuật toán, và bài cài đặt, trong đó đồ thị được cho bằng danh sách kề hoặc danh sách cạnh dưới dạng dict và yêu cầu viết một hàm trong phạm vi bên dưới.

## Hai nhóm nội dung

Nội dung ôn tập được chia thành hai nhóm; nhóm sau bao gồm cả nhóm đầu.

<span class="caption" id="table-0-4"><a class="caption-label" href="#table-0-4">Bảng 0-4</a>: Hai nhóm nội dung ôn tập</span>

| Nhóm | Thuật toán |
| --- | --- |
| **Thuật toán thực hành** | DFS, BFS, Hierholzer, Fleury, Dijkstra, Prim, Kruskal, Ford–Fulkerson, Edmonds–Karp; cùng hai thành phần bổ trợ: Union–Find (cho Kruskal) và kiểm tra cạnh cầu (cho Fleury) |
| **Nội dung ghi trên bảng** | luồng cực đại; Euler và Hamilton; đường đi (BFS, DFS, Dijkstra, Bellman–Ford, Floyd–Warshall); cây (cây nhị phân, BST cùng ba phép duyệt, heap, cây khung nhỏ nhất bằng Prim và Kruskal) |

Bellman–Ford, Floyd–Warshall, Hamilton và TSP, BST và heap thuộc nhóm thứ hai. Sách giữ đầy đủ các chủ đề này và xếp chúng sau nhóm thuật toán thực hành trong lộ trình ôn.

## Mức ưu tiên

<span class="caption" id="table-0-5"><a class="caption-label" href="#table-0-5">Bảng 0-5</a>: Mức ưu tiên của các chủ đề</span>

| Mức | Chủ đề | Căn cứ |
| --- | --- | --- |
| **Trọng tâm** | Dijkstra, BFS và DFS, Prim và Kruskal, Euler (Fleury, Hierholzer), Ford–Fulkerson | có trong nhóm thuật toán thực hành; ghi chú trên bảng có gạch chân hoặc mũi tên; thường được hỏi cả trace tay lẫn cài đặt |
| **Quan trọng** | Edmonds–Karp, Union–Find, biểu diễn đồ thị, duyệt cây, BST và heap, Bellman–Ford, Floyd–Warshall | trắc nghiệm về độ phức tạp, điều kiện áp dụng và lựa chọn thuật toán |
| **Hiểu ý tưởng** | Hamilton và TSP | bảng không ghi thuật toán đi kèm; cần nắm định nghĩa, độ khó và cách vét cạn |

## Các điểm chưa xác nhận

Những điểm sau được ghi lại từ ghi chú trên lớp và chưa được giảng viên xác nhận. Cách trình bày trong sách theo cách hiểu hợp lý nhất, và mỗi điểm được đánh dấu ở chương liên quan.

1. **Heap.** Bảng ghi “swap the new value to the root” khi lấy phần tử lớn nhất, nhưng không nói rõ phần tử nào được đưa lên gốc. Sách hiểu là phần tử cuối mảng (xem [chương Heap](../tree/heap.md)).
2. **Edmonds–Karp.** Dấu “?” bên cạnh tên thuật toán trên bảng, và đề cương xếp thuật toán này ở mức giới thiệu; tuy nhiên nó nằm trong nhóm thuật toán thực hành nên sách xử lý đầy đủ.
3. **Hamilton.** Chữ viết trên bảng mờ và không ghi thuật toán đi kèm; sách đọc theo ngữ cảnh.
4. **Đường đi ngắn nhất.** Các ô “loại đường đi” của Dijkstra và Bellman–Ford để trống, và hình đường cong ghi “DFS” chưa rõ ý. Sách hiểu đó là ví dụ về việc DFS chỉ tìm được một đường đi chứ không đảm bảo ngắn nhất.
5. **Phần khó của luồng.** Ghi chú cho rằng giảng viên có thể ra hoặc không ra bài luồng mà mỗi đỉnh cũng có sức chứa, và gợi ý hai hướng giải: đổi thuật toán hoặc đổi đồ thị. Sách trình bày cả hai ở [Mạng có sức chứa trên đỉnh](../network/min-cut-modeling.md#mang-co-suc-chua-tren-dinh) và lấy cách tách đỉnh làm cách chính.
6. **Thuật toán thay thế Ford–Fulkerson.** Ghi chú viết rằng Edmonds–Karp “dùng DFS”. Sách ghi BFS, vì BFS mới là điều kiện cho cận $O(nm^{2})$; DFS là cách tìm đường của Ford–Fulkerson.
7. **Cạnh cầu.** Danh sách thuật toán nhắc đến “tìm cạnh cầu” mà không nói thuộc thuật toán nào. Sách hiểu đây là bước kiểm tra trong Fleury.

## Quy ước dùng chung

- Chiều cao của cây tính theo số cạnh; mức của gốc là $0$.
- “Bậc” của một nút trong cây có gốc là số con của nó, khác với bậc trong đồ thị vô hướng.
- Walk, trail, path, circuit và cycle được phân biệt theo bảng ở chương [Bậc, đường đi và liên thông](../graph/paths-connectivity.md). Trên bảng, “circuit” được dùng với nghĩa chu trình.
- Khi hai ứng viên bằng nhau trong một trace (cùng khoảng cách, cùng trọng số), sách chọn theo thứ tự chữ cái của tên đỉnh và nói rõ điều đó; kết quả có thể khác khi dùng quy ước phá hòa khác.
