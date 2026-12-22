/* Question banks for the review quizzes. Each entry: q = stem, o = four options, a = index of the correct option, why = one explanation per option. */
window.QUIZ = {
 "bfs": [
  {
   "q": "Với danh sách kề, thời gian của BFS trên đồ thị $n$ đỉnh, $m$ cạnh là",
   "o": [
    "$O(m\\log n)$",
    "$O(n^{2})$",
    "$O(n+m)$",
    "$O(nm)$"
   ],
   "a": 2,
   "why": [
    "Không có phép chọn theo thứ tự ưu tiên nào, nên không xuất hiện thừa số $\\log n$.",
    "Chỉ đúng khi dùng ma trận kề, vì khi đó mỗi đỉnh phải quét cả một hàng $n$ phần tử.",
    "Mỗi đỉnh vào hàng đợi một lần và mỗi danh sách kề được quét một lần.",
    "Sai: không có phép lặp lồng nhau trên toàn bộ đỉnh và cạnh."
   ]
  },
  {
   "q": "Cấu trúc dữ liệu cốt lõi của BFS là",
   "o": [
    "hàng đợi",
    "hàng đợi ưu tiên",
    "tập rời nhau",
    "ngăn xếp"
   ],
   "a": 0,
   "why": [
    "Hàng đợi (vào trước, ra trước) thăm các đỉnh theo từng mức.",
    "Hàng đợi ưu tiên thuộc về Dijkstra và Prim.",
    "Tập rời nhau dùng cho Kruskal.",
    "Ngăn xếp cho thứ tự duyệt của DFS."
   ]
  },
  {
   "q": "Trên đồ thị vô hướng không trọng số, BFS từ $s$ bảo đảm điều gì?",
   "o": [
    "tìm đường có ít cạnh nhất từ $s$ tới mọi đỉnh tới được",
    "tìm đường có tổng trọng số nhỏ nhất",
    "phát hiện chu trình âm",
    "tìm đường dài nhất không lặp đỉnh"
   ],
   "a": 0,
   "why": [
    "Đỉnh ở mức $k$ có khoảng cách đúng $k$ cạnh.",
    "Đồ thị không có trọng số; với trọng số bất kỳ, BFS không bảo đảm điều này.",
    "Chu trình âm chỉ có ý nghĩa với đồ thị có trọng số và thuộc về Bellman–Ford.",
    "Tìm đường đơn dài nhất là bài toán khó, BFS không giải."
   ]
  },
  {
   "q": "Đồ thị có hướng: $A\\to B$, $A\\to C$, $B\\to D$, $C\\to D$, $D\\to E$. BFS từ $A$, duyệt kề theo thứ tự chữ cái, thăm các đỉnh theo thứ tự",
   "o": [
    "$A,D,B,C,E$",
    "$A,C,B,D,E$",
    "$A,B,D,E,C$",
    "$A,B,C,D,E$"
   ],
   "a": 3,
   "why": [
    "$D$ ở mức 2 nên không thể được thăm trước $B$ và $C$.",
    "Sai thứ tự: $B$ đứng trước $C$ trong danh sách kề của $A$.",
    "Đây là thứ tự của DFS đệ quy, không phải BFS.",
    "Mức 0 là $A$; mức 1 là $B,C$; mức 2 là $D$; mức 3 là $E$."
   ]
  },
  {
   "q": "Dùng <code>list.pop(0)</code> thay cho <code>deque.popleft()</code> làm hàng đợi thì",
   "o": [
    "độ phức tạp giảm xuống $O(\\log n)$",
    "kết quả sai",
    "mỗi lần lấy phần tử tốn $O(n)$ nên thời gian không còn tuyến tính",
    "chỉ đúng với đồ thị có hướng"
   ],
   "a": 2,
   "why": [
    "Ngược lại: thao tác chậm đi.",
    "Kết quả vẫn đúng; chỉ có hiệu năng bị ảnh hưởng.",
    "Bỏ phần tử đầu danh sách buộc dịch chuyển mọi phần tử còn lại.",
    "Không liên quan đến hướng của cạnh."
   ]
  },
  {
   "q": "Với ma trận kề, thời gian BFS là",
   "o": [
    "$O(n^{2})$",
    "$O(n\\log n)$",
    "$O(n+m)$",
    "$O(m)$"
   ],
   "a": 0,
   "why": [
    "$n$ đỉnh, mỗi đỉnh quét một hàng độ dài $n$.",
    "Không có phép sắp xếp nào xuất hiện.",
    "Đây là thời gian với danh sách kề.",
    "Không đủ: phải quét cả hàng $n$ phần tử cho mỗi đỉnh, kể cả ô $0$."
   ]
  },
  {
   "q": "Kiểm tra đồ thị vô hướng có hai phía bằng BFS: ta kết luận KHÔNG hai phía khi",
   "o": [
    "có hai thành phần liên thông",
    "BFS dùng hơn $n$ lần lặp",
    "tồn tại cạnh nối hai đỉnh cùng màu (cùng tính chẵn lẻ của mức)",
    "có đỉnh cô lập"
   ],
   "a": 2,
   "why": [
    "Mỗi thành phần được tô riêng; số thành phần không ảnh hưởng.",
    "Không có tiêu chí nào theo số lần lặp.",
    "Cạnh đó cùng hai đường BFS tạo chu trình có độ dài lẻ.",
    "Đỉnh cô lập tô màu tùy ý và không gây mâu thuẫn."
   ]
  },
  {
   "q": "Đánh dấu đỉnh “đã thăm” lúc LẤY RA khỏi hàng đợi (thay vì lúc đẩy vào) dẫn đến",
   "o": [
    "thời gian giảm",
    "một đỉnh có thể bị đẩy vào hàng đợi nhiều lần, hàng đợi lớn hơn không cần thiết",
    "kết quả luôn sai",
    "BFS thành DFS"
   ],
   "a": 1,
   "why": [
    "Ngược lại: công việc dư thừa làm tăng chi phí.",
    "Nhiều đỉnh mức trước cùng đẩy một đỉnh trước khi nó được lấy ra; vì vậy nên đánh dấu lúc đẩy vào.",
    "Nếu có kiểm tra khi lấy ra thì kết quả vẫn đúng nhưng kém hiệu quả.",
    "Thứ tự duyệt vẫn theo hàng đợi, nên vẫn là BFS."
   ]
  },
  {
   "q": "BFS từ $s$ trên đồ thị không liên thông chỉ thăm",
   "o": [
    "thành phần liên thông chứa $s$",
    "đỉnh có bậc lớn nhất",
    "mọi đỉnh",
    "đỉnh kề $s$"
   ],
   "a": 0,
   "why": [
    "Muốn duyệt cả đồ thị, phải bắt đầu lại ở mỗi đỉnh chưa thăm.",
    "Bậc không ảnh hưởng đến việc đỉnh có tới được hay không.",
    "Chỉ đúng khi đồ thị liên thông.",
    "BFS đi tiếp qua các đỉnh kề, không dừng ở mức 1."
   ]
  },
  {
   "q": "Trong đồ thị vô hướng, một cạnh ngoài cây BFS nối hai đỉnh có mức chênh nhau",
   "o": [
    "đúng $2$",
    "ít nhất $2$",
    "tùy ý",
    "tối đa $1$"
   ],
   "a": 3,
   "why": [
    "Mức chênh không thể là $2$ vì cạnh đó sẽ rút ngắn khoảng cách.",
    "Ngược lại với tính chất của cây BFS.",
    "Mức chênh bị chặn bởi tính chất khoảng cách ngắn nhất.",
    "Nếu chênh từ $2$ trở lên thì đỉnh ở mức sâu hơn đã được thăm sớm hơn qua cạnh này."
   ]
  }
 ],
 "dfs": [
  {
   "q": "Thời gian của DFS với danh sách kề là",
   "o": [
    "$O(2^{n})$",
    "$O(n+m)$",
    "$O(n^{2})$",
    "$O(m\\log n)$"
   ],
   "a": 1,
   "why": [
    "DFS không thử mọi đường đi, vì đỉnh đã thăm không thăm lại.",
    "Mỗi đỉnh được thăm một lần và mỗi cạnh được xét một hoặc hai lần.",
    "Chỉ khi dùng ma trận kề.",
    "Không có hàng đợi ưu tiên nên không có $\\log n$."
   ]
  },
  {
   "q": "DFS lặp dùng cấu trúc dữ liệu nào?",
   "o": [
    "tập rời nhau",
    "ngăn xếp",
    "heap",
    "hàng đợi"
   ],
   "a": 1,
   "why": [
    "Tập rời nhau dùng cho Kruskal.",
    "Ngăn xếp mô phỏng lời gọi đệ quy.",
    "Heap dùng cho Dijkstra và Prim.",
    "Hàng đợi cho BFS."
   ]
  },
  {
   "q": "Đồ thị có hướng: $A\\to B$, $A\\to C$, $B\\to D$, $C\\to D$, $D\\to E$. DFS đệ quy từ $A$ (kề theo thứ tự chữ cái) thăm theo thứ tự",
   "o": [
    "$A,B,D,C,E$",
    "$A,B,D,E,C$",
    "$A,B,C,D,E$",
    "$A,C,D,E,B$"
   ],
   "a": 1,
   "why": [
    "Sau $D$ phải đi tiếp tới $E$ trước khi quay lui.",
    "Đi sâu theo $B\\to D\\to E$, sau đó quay lại thăm $C$.",
    "Đây là thứ tự BFS.",
    "Đây là thứ tự khi lấy $C$ ra khỏi ngăn xếp trước $B$."
   ]
  },
  {
   "q": "DFS lặp: đẩy lần lượt $B$, $C$ (kề của $A$) vào ngăn xếp rồi lấy ra. Đỉnh nào được thăm ngay sau $A$?",
   "o": [
    "$C$",
    "không xác định",
    "$B$",
    "$D$"
   ],
   "a": 0,
   "why": [
    "Phần tử đẩy sau cùng được lấy ra trước; để giữ thứ tự của DFS đệ quy, cần đẩy các đỉnh kề theo thứ tự ngược.",
    "Hành vi hoàn toàn xác định.",
    "$B$ nằm dưới $C$ trong ngăn xếp.",
    "$D$ chưa được đẩy vào ngăn xếp."
   ]
  },
  {
   "q": "Tìm đường đi từ $s$ đến $t$ bằng DFS",
   "o": [
    "luôn cho đường có trọng số nhỏ nhất",
    "không bao giờ tìm được đường",
    "tìm được một đường (nếu có) nhưng không bảo đảm ngắn nhất",
    "luôn cho đường ít cạnh nhất"
   ],
   "a": 2,
   "why": [
    "DFS không dùng trọng số.",
    "Nếu $t$ tới được từ $s$ thì DFS sẽ thăm $t$.",
    "Đường tìm được phụ thuộc vào thứ tự duyệt.",
    "Đó là tính chất của BFS."
   ]
  },
  {
   "q": "Đồ thị vô hướng có $6$ đỉnh và các cạnh $1\\text{–}2$, $2\\text{–}3$, $4\\text{–}5$. Số thành phần liên thông là",
   "o": [
    "$2$",
    "$3$",
    "$4$",
    "$6$"
   ],
   "a": 1,
   "why": [
    "Quên đỉnh $6$ cô lập.",
    "$\\{1,2,3\\}$, $\\{4,5\\}$, $\\{6\\}$.",
    "Đã tính dư một thành phần.",
    "Sẽ đúng nếu không có cạnh nào."
   ]
  },
  {
   "q": "Đệ quy DFS trên đồ thị dạng đường đi có $10^{5}$ đỉnh trong Python thường",
   "o": [
    "chạy bình thường",
    "tự động chuyển thành BFS",
    "gây <code>RecursionError</code>, nên dùng ngăn xếp tường minh",
    "nhanh hơn bản lặp"
   ],
   "a": 2,
   "why": [
    "Giới hạn đệ quy mặc định chỉ cỡ $10^{3}$.",
    "Python không tự đổi thuật toán.",
    "Độ sâu đệ quy bằng độ dài đường đi dài nhất.",
    "Bản đệ quy không nhanh hơn, còn có nguy cơ tràn."
   ]
  },
  {
   "q": "Trong DFS trên đồ thị vô hướng đơn, gặp đỉnh đã thăm KHÁC cha của đỉnh hiện tại nghĩa là",
   "o": [
    "đồ thị liên thông mạnh",
    "đồ thị có chu trình",
    "đồ thị là cây",
    "đồ thị hai phía"
   ],
   "a": 1,
   "why": [
    "Khái niệm này dành cho đồ thị có hướng.",
    "Cạnh đó cùng đường đi trên cây DFS tạo một chu trình.",
    "Cây không có chu trình, nên không xảy ra tình huống này.",
    "Không liên quan đến tính hai phía."
   ]
  },
  {
   "q": "Thứ tự đảo của hậu thứ tự DFS (theo thời điểm kết thúc đỉnh) dùng để",
   "o": [
    "tính luồng cực đại",
    "tìm cây khung nhỏ nhất",
    "tìm đường ngắn nhất",
    "sắp xếp topo trên đồ thị có hướng không chu trình"
   ],
   "a": 3,
   "why": [
    "Luồng cực đại dùng phép tăng luồng.",
    "MST dùng Prim hoặc Kruskal.",
    "Đường ngắn nhất dùng BFS hoặc Dijkstra.",
    "Mỗi đỉnh kết thúc sau mọi đỉnh mà nó trỏ tới."
   ]
  },
  {
   "q": "Trên đồ thị vô hướng, mọi cạnh ngoài cây DFS nối",
   "o": [
    "hai đỉnh cùng mức",
    "một đỉnh với tổ tiên hoặc hậu duệ của nó",
    "hai lá bất kỳ",
    "hai đỉnh ở hai nhánh khác nhau"
   ],
   "a": 1,
   "why": [
    "Mức không phải khái niệm của DFS.",
    "Đây là tính chất đặc trưng của cây DFS vô hướng.",
    "Không có ràng buộc đó.",
    "Cạnh chéo giữa hai nhánh không xuất hiện ở đồ thị vô hướng, vì DFS sẽ đi qua cạnh đó trước."
   ]
  }
 ],
 "hierholzer": [
  {
   "q": "Thời gian của Hierholzer là",
   "o": [
    "$O(m)$",
    "$O(n!)$",
    "$O(m^{2})$",
    "$O(2^{n})$"
   ],
   "a": 0,
   "why": [
    "Mỗi cạnh được dùng đúng một lần.",
    "Đó là thời gian vét cạn Hamilton.",
    "Đó là thời gian của Fleury.",
    "Đó là ước lượng cho Held–Karp."
   ]
  },
  {
   "q": "Điều kiện cần và đủ để đồ thị vô hướng liên thông có chu trình Euler là",
   "o": [
    "đúng hai đỉnh bậc lẻ",
    "mọi đỉnh có bậc chẵn",
    "số cạnh chẵn",
    "mọi đỉnh có bậc lẻ"
   ],
   "a": 1,
   "why": [
    "Đó là điều kiện cho đường đi Euler hở.",
    "Mỗi lần đi qua một đỉnh dùng hai cạnh nên mọi bậc phải chẵn; liên thông bảo đảm không còn cạnh bị sót.",
    "Số cạnh chẵn không liên quan.",
    "Tổng bậc luôn chẵn nên số đỉnh bậc lẻ phải chẵn; mọi đỉnh lẻ còn cần $n$ chẵn."
   ]
  },
  {
   "q": "Đồ thị có hướng có chu trình Euler khi",
   "o": [
    "không có khuyên",
    "mọi bậc chẵn",
    "có đúng hai đỉnh $d^{+}\\ne d^{-}$",
    "$d^{+}(v)=d^{-}(v)$ với mọi $v$ và các cạnh liên thông"
   ],
   "a": 3,
   "why": [
    "Khuyên không cản trở chu trình Euler.",
    "Điều kiện bậc chẵn dành cho đồ thị vô hướng.",
    "Đó là điều kiện của đường đi Euler hở.",
    "Mỗi lần vào một đỉnh phải có một cạnh để ra."
   ]
  },
  {
   "q": "Đồ thị liên thông có các bậc $2,2,3,3,4$. Kết luận đúng là",
   "o": [
    "không có đường đi Euler",
    "có chu trình Euler",
    "có Hamilton nên có Euler",
    "có đường đi Euler nhưng không có chu trình Euler"
   ],
   "a": 3,
   "why": [
    "Điều kiện của đường đi hở được thỏa.",
    "Có hai đỉnh bậc lẻ nên không có chu trình Euler.",
    "Hamilton và Euler không suy ra nhau.",
    "Đúng hai đỉnh bậc lẻ, đường đi nối hai đỉnh này."
   ]
  },
  {
   "q": "Vì sao danh sách đỉnh thu được phải đảo ngược ở cuối?",
   "o": [
    "để loại cạnh trùng",
    "vì ngăn xếp lưu ngược",
    "vì đỉnh được ghi vào kết quả khi đã hết cạnh, tức theo thứ tự từ cuối đường đi về đầu",
    "để sắp xếp tăng dần"
   ],
   "a": 2,
   "why": [
    "Hierholzer không sinh cạnh trùng.",
    "Ngăn xếp chỉ là công cụ; nguyên nhân nằm ở thời điểm ghi đỉnh.",
    "Đỉnh chỉ được ghi vào kết quả khi đã hết cạnh, tức theo thứ tự từ cuối đường đi về đầu; đảo lại để có thứ tự đi thật.",
    "Kết quả không theo thứ tự nhãn."
   ]
  },
  {
   "q": "Chu trình Euler của đồ thị có $m$ cạnh, tính cả đỉnh đầu lặp lại ở cuối, gồm bao nhiêu đỉnh?",
   "o": [
    "$n$",
    "$m+1$",
    "$2m$",
    "$m$"
   ],
   "a": 1,
   "why": [
    "Đỉnh có thể xuất hiện nhiều lần.",
    "$m$ cạnh nối $m+1$ vị trí.",
    "Đó là tổng bậc.",
    "Thiếu đỉnh quay về."
   ]
  },
  {
   "q": "Vì sao nên sao chép đồ thị trước khi chạy Hierholzer?",
   "o": [
    "để tăng tốc",
    "vì thuật toán xóa cạnh khi đi qua",
    "vì phải sắp xếp danh sách kề",
    "vì đồ thị phải có hướng"
   ],
   "a": 1,
   "why": [
    "Sao chép làm chậm hơn một chút, không nhanh hơn.",
    "Sửa trực tiếp đầu vào là lỗi thường gặp.",
    "Không cần sắp xếp.",
    "Áp dụng cả vô hướng."
   ]
  },
  {
   "q": "Đồ thị đầy đủ $K_4$ có",
   "o": [
    "chu trình Euler",
    "đường đi Euler hở",
    "cả hai",
    "không có đường đi Euler nào"
   ],
   "a": 3,
   "why": [
    "Mọi đỉnh có bậc $3$ (lẻ).",
    "Cần đúng hai đỉnh bậc lẻ, nhưng có bốn.",
    "Không thỏa điều kiện nào.",
    "Cả bốn đỉnh có bậc $3$ (lẻ); đường đi Euler cần tối đa hai đỉnh bậc lẻ."
   ]
  },
  {
   "q": "Khi xóa cạnh vô hướng $(u,v)$ mà quên xóa chiều ngược $(v,u)$ thì",
   "o": [
    "thuật toán nhanh gấp đôi",
    "cạnh bị đi qua hai lần, kết quả không hợp lệ",
    "đồ thị trở thành có hướng và vẫn đúng",
    "không ảnh hưởng"
   ],
   "a": 1,
   "why": [
    "Kết quả sai nên tốc độ không còn ý nghĩa.",
    "Mỗi cạnh phải được dùng đúng một lần.",
    "Kết quả không còn là đường đi Euler.",
    "Mỗi cạnh vô hướng được lưu hai lần trong danh sách kề."
   ]
  },
  {
   "q": "Điều kiện <code>len(path) == m + 1</code> sau khi chạy Hierholzer nhằm phát hiện",
   "o": [
    "một phần cạnh nằm ở thành phần liên thông khác",
    "đồ thị có cạnh song song",
    "có khuyên",
    "đồ thị có chu trình âm"
   ],
   "a": 0,
   "why": [
    "Cạnh không liên thông với điểm xuất phát không được dùng.",
    "Cạnh song song vẫn được đi qua đúng một lần.",
    "Khuyên cũng được tính là một cạnh.",
    "Không có trọng số nên không có chu trình âm."
   ]
  }
 ],
 "fleury": [
  {
   "q": "Thời gian của Fleury là",
   "o": [
    "$O(m\\log m)$",
    "$O(m^{2})$",
    "$O(n^{3})$",
    "$O(m)$"
   ],
   "a": 1,
   "why": [
    "Không có bước sắp xếp; chi phí đến từ việc kiểm tra cầu.",
    "$m$ bước, mỗi bước kiểm tra cầu bằng một lần duyệt $O(m)$.",
    "Thuật toán không có phép tính cỡ $n^{3}$.",
    "Đó là Hierholzer."
   ]
  },
  {
   "q": "Quy tắc chọn cạnh của Fleury là",
   "o": [
    "luôn chọn cạnh nhẹ nhất",
    "luôn đi về đỉnh bậc nhỏ nhất",
    "không đi qua cầu nếu còn lựa chọn khác",
    "đi theo thứ tự từ điển"
   ],
   "a": 2,
   "why": [
    "Fleury không dùng trọng số.",
    "Không phải tiêu chí của thuật toán.",
    "Đi qua cầu sẽ cắt đứt các cạnh còn lại ở phía bên kia.",
    "Thứ tự từ điển chỉ là cách phá hòa."
   ]
  },
  {
   "q": "Cầu của đồ thị liên thông là cạnh",
   "o": [
    "nằm trên mọi chu trình",
    "mà khi bỏ đi làm đồ thị mất liên thông",
    "có trọng số lớn nhất",
    "nối hai đỉnh bậc lẻ"
   ],
   "a": 1,
   "why": [
    "Cầu không nằm trên chu trình nào.",
    "Cầu là cạnh mà việc bỏ nó làm tăng số thành phần liên thông.",
    "Cầu không liên quan đến trọng số.",
    "Không liên quan đến bậc lẻ."
   ]
  },
  {
   "q": "Tại một đỉnh chỉ còn đúng một cạnh chưa dùng và cạnh đó là cầu, Fleury",
   "o": [
    "vẫn phải đi qua cạnh đó",
    "bỏ qua cạnh",
    "dừng và báo lỗi",
    "quay lui"
   ],
   "a": 0,
   "why": [
    "Quy tắc chỉ cấm cầu khi còn lựa chọn khác.",
    "Bỏ cạnh làm mất đường đi Euler.",
    "Không có lựa chọn nào khác, nên đây không phải lỗi.",
    "Fleury không quay lui."
   ]
  },
  {
   "q": "Chọn đỉnh xuất phát khi tìm đường đi Euler hở trên đồ thị vô hướng:",
   "o": [
    "một trong hai đỉnh bậc lẻ",
    "đỉnh bậc lớn nhất",
    "đỉnh bất kỳ",
    "đỉnh bậc nhỏ nhất"
   ],
   "a": 0,
   "why": [
    "Đường đi hở phải bắt đầu và kết thúc ở hai đỉnh bậc lẻ.",
    "Bậc lớn nhất không quyết định nơi đường đi hở bắt đầu.",
    "Chỉ đúng với chu trình Euler.",
    "Bậc nhỏ nhất không quyết định điểm bắt đầu; phải là đỉnh bậc lẻ."
   ]
  },
  {
   "q": "Trong chu trình đơn $C_n$, có bao nhiêu cạnh là cầu?",
   "o": [
    "$1$",
    "$n$",
    "$0$",
    "$n-1$"
   ],
   "a": 2,
   "why": [
    "Bỏ một cạnh của chu trình không làm mất liên thông.",
    "Sẽ đúng nếu là cây.",
    "Bỏ một cạnh vẫn còn đường đi nối mọi đỉnh.",
    "Đó là số cạnh của đường đi trên $n$ đỉnh."
   ]
  },
  {
   "q": "Kiểm tra cầu theo cặp đỉnh thay vì chỉ số cạnh sẽ sai khi",
   "o": [
    "đồ thị có trọng số",
    "đồ thị là cây",
    "đồ thị có cạnh song song",
    "đồ thị có hướng"
   ],
   "a": 2,
   "why": [
    "Fleury không dùng trọng số.",
    "Mọi cạnh của cây là cầu, kết luận không đổi.",
    "Hai cạnh song song cùng cặp đỉnh nhưng cạnh nào cũng không là cầu.",
    "Vấn đề không phụ thuộc hướng."
   ]
  },
  {
   "q": "Với đồ thị thỏa điều kiện Euler, tại một đỉnh còn từ hai cạnh trở lên, số cạnh là cầu trong số chúng",
   "o": [
    "luôn đúng hai",
    "không quá một",
    "luôn bằng không",
    "có thể nhiều tùy ý"
   ],
   "a": 1,
   "why": [
    "Không có quy luật như vậy.",
    "Nên mỗi bước luôn có cạnh không phải cầu để chọn.",
    "Có thể có đúng một cầu.",
    "Nếu hai cạnh là cầu thì không còn chu trình con để quay về."
   ]
  },
  {
   "q": "Hai lần chạy Fleury khác thứ tự chọn cạnh",
   "o": [
    "luôn cho cùng một đường đi",
    "có thể cho các đường đi Euler khác nhau, đều hợp lệ",
    "cho hai kết quả trong đó một cái sai",
    "chỉ khác ở đỉnh bắt đầu"
   ],
   "a": 1,
   "why": [
    "Đường đi Euler thường không duy nhất.",
    "Mỗi bước có thể có nhiều cạnh không phải cầu; các lựa chọn khác nhau cho các đường đi Euler khác nhau, đều hợp lệ.",
    "Mọi lựa chọn hợp lệ đều dẫn tới đường đi Euler.",
    "Có thể khác ở các bước giữa."
   ]
  },
  {
   "q": "Vì sao Fleury chậm hơn Hierholzer?",
   "o": [
    "vì dùng đệ quy",
    "vì sắp xếp cạnh",
    "vì dùng heap",
    "vì phải kiểm tra cầu ở mỗi bước"
   ],
   "a": 3,
   "why": [
    "Đệ quy không phải nguyên nhân.",
    "Không có phép sắp xếp.",
    "Không dùng heap.",
    "Mỗi lần kiểm tra cầu tốn $O(m)$."
   ]
  }
 ],
 "dijkstra": [
  {
   "q": "Thời gian của Dijkstra dùng heap nhị phân là",
   "o": [
    "$O\\bigl((n+m)\\log n\\bigr)$",
    "$O(n^{3})$",
    "$O(nm)$",
    "$O(m)$"
   ],
   "a": 0,
   "why": [
    "Mỗi cạnh có thể sinh một lần đẩy vào heap, mỗi lần tốn $O(\\log n)$.",
    "Đó là thời gian Floyd–Warshall.",
    "Đó là thời gian Bellman–Ford.",
    "Không tính được chi phí của heap."
   ]
  },
  {
   "q": "Bản Dijkstra dùng mảng (quét tìm đỉnh nhỏ nhất) có thời gian",
   "o": [
    "$O(m\\log n)$",
    "$O(n\\log n)$",
    "$O(n)$",
    "$O(n^{2})$"
   ],
   "a": 3,
   "why": [
    "Đó là bản heap.",
    "Đó là chi phí chọn của heap, không phải của mảng.",
    "Chưa tính việc quét $n$ lần.",
    "$n$ lần chọn, mỗi lần quét $O(n)$."
   ]
  },
  {
   "q": "Điều kiện bắt buộc để Dijkstra đúng là",
   "o": [
    "đồ thị không có chu trình",
    "đồ thị liên thông",
    "đồ thị vô hướng",
    "mọi trọng số cạnh không âm"
   ],
   "a": 3,
   "why": [
    "Dijkstra chạy được trên đồ thị có chu trình.",
    "Đỉnh không tới được chỉ giữ nhãn vô cực.",
    "Dijkstra chạy cả trên đồ thị có hướng.",
    "Chứng minh tính đúng dựa vào việc phần đường còn lại có độ dài không âm."
   ]
  },
  {
   "q": "Đồ thị: $A\\to B$ (2), $A\\to C$ (3), $C\\to B$ ($-2$). Dijkstra (mỗi đỉnh chỉ được cố định một lần) từ $A$ cố định $B$ với nhãn nào, và nhãn đó có đúng không?",
   "o": [
    "$1$, đúng",
    "$3$, sai",
    "$2$, đúng",
    "$2$, sai vì khoảng cách thật là $1$"
   ],
   "a": 3,
   "why": [
    "Với cạnh âm Dijkstra không điều chỉnh lại nhãn đã cố định.",
    "$3$ là nhãn của $C$.",
    "Đường $A\\to C\\to B$ có độ dài $1$ nhỏ hơn $2$.",
    "$B$ được cố định ở nhãn $2$ trước khi $C$ được xét, nên cạnh âm không còn sửa được."
   ]
  },
  {
   "q": "Dòng <code>if du &gt; dist[u]: continue</code> sau khi lấy từ heap có tác dụng",
   "o": [
    "phát hiện chu trình âm",
    "dừng thuật toán sớm",
    "sắp xếp lại heap",
    "bỏ qua các bản ghi cũ (xóa lười)"
   ],
   "a": 3,
   "why": [
    "Dijkstra không xử lý cạnh âm.",
    "Không dừng thuật toán.",
    "Heap không cần sắp xếp lại.",
    "Một đỉnh có thể được đẩy nhiều lần với nhãn giảm dần."
   ]
  },
  {
   "q": "Đồ thị vô hướng: $AB=4$, $AC=1$, $BC=2$, $BD=1$, $CD=5$. Khoảng cách ngắn nhất từ $A$ đến $D$ là",
   "o": [
    "$6$",
    "$5$",
    "$3$",
    "$4$"
   ],
   "a": 3,
   "why": [
    "$A\\to C\\to D$ có độ dài $6$.",
    "$A\\to B\\to D$ có độ dài $5$.",
    "$3$ là khoảng cách tới $B$.",
    "$A\\to C\\to B\\to D$ có độ dài $1+2+1=4$."
   ]
  },
  {
   "q": "Trong đồ thị trên, đỉnh nào được cố định ngay sau $A$?",
   "o": [
    "$B$",
    "$C$",
    "không đỉnh nào",
    "$D$"
   ],
   "a": 1,
   "why": [
    "Nhãn của $B$ là $4$, lớn hơn nhãn của $C$.",
    "Nhãn của $C$ là $1$, nhỏ nhất trong các đỉnh chưa cố định.",
    "Luôn có đỉnh để cố định tiếp.",
    "$D$ chưa có nhãn hữu hạn."
   ]
  },
  {
   "q": "Đồ thị rất dày ($m\\approx n^{2}$). Bản nào thích hợp hơn?",
   "o": [
    "hai bản như nhau",
    "bản heap, $O(n^{2}\\log n)$",
    "Bellman–Ford",
    "bản mảng, $O(n^{2})$"
   ],
   "a": 3,
   "why": [
    "Chúng khác nhau về thừa số logarit.",
    "Chậm hơn bản mảng bởi thừa số $\\log n$.",
    "Bellman–Ford còn chậm hơn.",
    "Khi $m\\approx n^{2}$ bản mảng cho $O(n^{2})$, còn bản heap thành $O(n^{2}\\log n)$."
   ]
  },
  {
   "q": "Khi dùng heap chứa cặp <code>(khoảng_cách, đỉnh)</code> với đỉnh là đối tượng không so sánh được, nên",
   "o": [
    "bỏ qua việc đó",
    "thêm bộ đếm làm thành phần thứ hai để phá hòa",
    "chuyển sang ma trận kề",
    "dùng <code>dict</code> thay cho heap"
   ],
   "a": 1,
   "why": [
    "Python sẽ báo lỗi khi hai khoảng cách bằng nhau và cần so sánh đỉnh.",
    "Bộ đếm tăng dần làm khóa phụ nên phép so sánh dừng ở bộ đếm, không cần so sánh hai đỉnh.",
    "Không giải quyết được.",
    "Mất tính chất lấy nhỏ nhất nhanh."
   ]
  },
  {
   "q": "Với đỉnh không tới được từ nguồn, sau khi chạy Dijkstra nhãn là",
   "o": [
    "$0$",
    "vô cực (hoặc <code>None</code> theo quy ước của đề)",
    "$-1$",
    "trọng số cạnh lớn nhất"
   ],
   "a": 1,
   "why": [
    "Nhãn $0$ chỉ thuộc về nguồn.",
    "Đỉnh không có đường đến vẫn giữ nhãn khởi tạo, thường là vô cực hoặc <code>None</code> theo quy ước của đề.",
    "Không có quy ước tự nhiên như vậy.",
    "Trọng số cạnh lớn nhất không phải nhãn khởi tạo của đỉnh chưa tới được."
   ]
  }
 ],
 "prim": [
  {
   "q": "Ở mỗi bước, Prim chọn",
   "o": [
    "cạnh không tạo chu trình bất kỳ",
    "cạnh nối đỉnh có bậc nhỏ nhất",
    "cạnh nhẹ nhất nối một đỉnh trong cây với một đỉnh ngoài cây",
    "cạnh nhẹ nhất trong toàn đồ thị"
   ],
   "a": 2,
   "why": [
    "Điều kiện không chu trình là của Kruskal.",
    "Bậc của đỉnh không là tiêu chí chọn cạnh.",
    "Cạnh nhẹ nhất đi ra khỏi cây là cạnh an toàn theo tính chất lát cắt.",
    "Đó là Kruskal, và có thể chọn cạnh ở xa cây."
   ]
  },
  {
   "q": "Thời gian của Prim bằng heap là",
   "o": [
    "$O(n^{3})$",
    "$O(m)$",
    "$O(2^{n})$",
    "$O(m\\log n)$"
   ],
   "a": 3,
   "why": [
    "$n^{3}$ lớn hơn cả bản mảng $O(n^{2})$.",
    "Bỏ qua chi phí $\\log n$ của thao tác heap.",
    "Prim không thử mọi tập cạnh.",
    "Mỗi cạnh đẩy tối đa một bản ghi vào heap, mỗi lần $O(\\log n)$."
   ]
  },
  {
   "q": "Điểm khác nhau chính giữa Prim và Dijkstra là",
   "o": [
    "Prim chỉ chạy trên đồ thị có hướng",
    "Prim dùng ngăn xếp",
    "Dijkstra không dùng heap",
    "khóa của Prim là trọng số cạnh $w(u,v)$, của Dijkstra là $d[u]+w(u,v)$"
   ],
   "a": 3,
   "why": [
    "Prim chạy trên đồ thị vô hướng.",
    "Cả hai dùng hàng đợi ưu tiên.",
    "Dijkstra thường dùng heap.",
    "Prim chỉ xét trọng số của cạnh nối với cây; Dijkstra cộng thêm khoảng cách từ nguồn."
   ]
  },
  {
   "q": "Đồ thị vô hướng: $AB=4$, $AC=1$, $BC=2$, $BD=5$, $CD=8$. Tổng trọng số cây khung nhỏ nhất là",
   "o": [
    "$12$",
    "$20$",
    "$8$",
    "$7$"
   ],
   "a": 2,
   "why": [
    "Lớn hơn tổng của cây khung gồm $AC$, $BC$, $BD$.",
    "Đó là tổng mọi cạnh của đồ thị, không phải của cây khung.",
    "Chọn $AC=1$, rồi $BC=2$, rồi $BD=5$; tổng $8$.",
    "Thiếu một cạnh: cây khung có $3$ cạnh."
   ]
  },
  {
   "q": "Cây khung nhỏ nhất của đồ thị $n$ đỉnh liên thông có",
   "o": [
    "$n-1$ cạnh",
    "$n+1$ cạnh",
    "$2n$ cạnh",
    "$n$ cạnh"
   ],
   "a": 0,
   "why": [
    "Cây liên thông không chu trình có đúng $n-1$ cạnh.",
    "Thêm một cạnh vào cây tạo chu trình.",
    "Quá nhiều cạnh cho một cây.",
    "Cây có $n$ cạnh sẽ chứa chu trình."
   ]
  },
  {
   "q": "Prim chạy trên đồ thị không liên thông từ đỉnh $s$ cho",
   "o": [
    "báo lỗi bắt buộc",
    "đường đi ngắn nhất",
    "cây khung của thành phần chứa $s$",
    "MST của toàn đồ thị"
   ],
   "a": 2,
   "why": [
    "Tùy cài đặt, nhưng không bắt buộc.",
    "Prim tính cây khung, không tính đường đi ngắn nhất.",
    "Muốn rừng khung, phải khởi động lại ở mỗi thành phần.",
    "Không thể: không có cạnh nối các thành phần."
   ]
  },
  {
   "q": "Cộng cùng một hằng số $c$ vào mọi trọng số cạnh thì tập cạnh của MST",
   "o": [
    "chỉ đổi khi $c&lt;0$",
    "không đổi",
    "chỉ đổi khi đồ thị có chu trình",
    "đổi hoàn toàn"
   ],
   "a": 1,
   "why": [
    "Dấu của $c$ không làm đổi thứ tự so sánh giữa các cây khung.",
    "Mọi cây khung có $n-1$ cạnh nên tổng cùng tăng $(n-1)c$.",
    "Chu trình không ảnh hưởng đến kết luận này.",
    "Mọi cây khung có đúng $n-1$ cạnh nên tổng của chúng tăng cùng một lượng; thứ tự giữa các cây không đổi."
   ]
  },
  {
   "q": "Với đồ thị dày, bản Prim nào thích hợp hơn?",
   "o": [
    "bản mảng $O(n^{2})$",
    "không dùng được",
    "cả hai bằng nhau",
    "bản heap $O(m\\log n)$"
   ],
   "a": 0,
   "why": [
    "Khi $m\\approx n^{2}$ bản mảng $O(n^{2})$ không có thừa số $\\log n$.",
    "Cả hai bản đều dùng được.",
    "Hai bản khác nhau thừa số $\\log n$ trên đồ thị dày.",
    "Chậm hơn bản mảng một thừa số $\\log n$ khi $m\\approx n^{2}$."
   ]
  },
  {
   "q": "Nếu mọi trọng số khác nhau thì",
   "o": [
    "MST duy nhất",
    "MST có thể không duy nhất",
    "có hai MST đúng",
    "không có MST"
   ],
   "a": 0,
   "why": [
    "Hai cây khung khác nhau luôn khác nhau một cạnh; với trọng số phân biệt cạnh nhẹ hơn luôn thắng nên chỉ có một MST.",
    "Chỉ khi có trọng số trùng nhau.",
    "Không thể có hai MST khác nhau khi mọi trọng số phân biệt.",
    "Luôn có MST khi đồ thị liên thông."
   ]
  },
  {
   "q": "Khi nhiều cạnh có cùng trọng số nhỏ nhất, Prim",
   "o": [
    "chọn bất kỳ; tổng cuối cùng không đổi",
    "cho tổng khác nhau",
    "phải dừng",
    "chọn cạnh dài nhất"
   ],
   "a": 0,
   "why": [
    "Chọn cạnh nào cũng an toàn; tập cạnh có thể khác nhưng tổng trọng số của MST là duy nhất.",
    "Tổng MST là duy nhất.",
    "Không có lý do để dừng.",
    "Không có khái niệm dài nhất."
   ]
  }
 ],
 "kruskal": [
  {
   "q": "Kruskal nhận một cạnh khi",
   "o": [
    "nó nhẹ nhất trong đồ thị",
    "một đầu mút chưa thuộc cây",
    "hai đầu mút thuộc hai thành phần khác nhau của các cạnh đã chọn",
    "nó nối hai đỉnh bậc lẻ"
   ],
   "a": 2,
   "why": [
    "Cạnh nhẹ nhất có thể đã được xét ở bước trước.",
    "Có thể bỏ sót cạnh nối hai thành phần.",
    "Hai đầu mút ở hai thành phần khác nhau thì cạnh nối hai thành phần, không tạo chu trình.",
    "Bậc của đỉnh không liên quan đến việc có tạo chu trình."
   ]
  },
  {
   "q": "Phần chiếm ưu thế trong thời gian của Kruskal là",
   "o": [
    "khởi tạo",
    "Union–Find",
    "sắp xếp cạnh, $O(m\\log m)$",
    "in kết quả"
   ],
   "a": 2,
   "why": [
    "Chỉ $O(n)$.",
    "Union–Find chỉ tốn $O(m\\,\\alpha(n))$.",
    "Sắp xếp $m$ cạnh tốn $O(m\\log m)$, lớn hơn phần Union–Find $O(m\\,\\alpha(n))$.",
    "In kết quả chỉ tốn $O(n)$."
   ]
  },
  {
   "q": "Cấu trúc dữ liệu dùng để kiểm tra “cạnh có tạo chu trình không” là",
   "o": [
    "Union–Find",
    "ngăn xếp",
    "hàng đợi",
    "heap"
   ],
   "a": 0,
   "why": [
    "Union–Find trả lời “hai đỉnh có cùng thành phần” gần như trong thời gian hằng số.",
    "Ngăn xếp không lưu thông tin thành phần.",
    "Hàng đợi không cho biết hai đỉnh có cùng thành phần.",
    "Heap chọn cạnh nhỏ nhất, không kiểm tra thành phần."
   ]
  },
  {
   "q": "Đồ thị vô hướng: $AB=4$, $AC=1$, $BC=2$, $BD=5$, $CD=8$. Khi xét cạnh $AB$ (trọng số $4$), Kruskal",
   "o": [
    "nhận, vì chưa có cạnh $AB$",
    "nhận, vì nhẹ hơn $BD$",
    "loại, vì $A$ và $B$ đã cùng thành phần qua $A$–$C$–$B$",
    "loại, vì nhẹ hơn $BC$"
   ],
   "a": 2,
   "why": [
    "Điều kiện là chu trình, không phải việc chưa tồn tại.",
    "Nhẹ hơn $BD$ không phải điều kiện nhận.",
    "$AC$ và $BC$ đã được nhận trước.",
    "$AB$ nặng hơn $BC$, không nhẹ hơn."
   ]
  },
  {
   "q": "Muốn cây khung LỚN nhất bằng Kruskal, ta",
   "o": [
    "chạy Prim",
    "sắp xếp cạnh giảm dần theo trọng số",
    "không thể",
    "đổi dấu đồ thị"
   ],
   "a": 1,
   "why": [
    "Prim cũng cần đổi thứ tự chọn.",
    "Duyệt cạnh nặng nhất trước và giữ quy tắc không tạo chu trình cho cây khung lớn nhất.",
    "Chỉ cần đổi thứ tự sắp xếp là làm được.",
    "Chỉ là một cách khác, không cần thiết."
   ]
  },
  {
   "q": "Kruskal dừng khi",
   "o": [
    "đỉnh cuối được thăm",
    "đã xét hết cạnh",
    "hàng đợi rỗng",
    "có đủ $n-1$ cạnh được nhận"
   ],
   "a": 3,
   "why": [
    "Không có khái niệm thăm.",
    "Có thể dừng sớm hơn.",
    "Kruskal không có hàng đợi.",
    "Một cây khung có đúng $n-1$ cạnh nên không cần xét tiếp."
   ]
  },
  {
   "q": "Đồ thị không liên thông; Kruskal chạy hết cạnh mà nhận được ít hơn $n-1$ cạnh. Kết luận",
   "o": [
    "đồ thị không có cây khung (chỉ có rừng khung)",
    "có lỗi cài đặt",
    "tồn tại chu trình âm",
    "MST có trọng số $0$"
   ],
   "a": 0,
   "why": [
    "Nếu mọi cạnh đã xét mà chưa đủ $n-1$ cạnh thì còn các thành phần không có cạnh nối.",
    "Đây là kết quả hợp lệ.",
    "Chu trình âm là khái niệm của đường đi ngắn nhất.",
    "Không có kết luận như vậy."
   ]
  },
  {
   "q": "Kruskal có dùng được khi có trọng số âm không?",
   "o": [
    "không",
    "có, vì chỉ so sánh thứ tự trọng số",
    "chỉ khi có đúng một cạnh âm",
    "chỉ khi đồ thị có hướng"
   ],
   "a": 1,
   "why": [
    "Khác Dijkstra, Kruskal không cộng dồn khoảng cách.",
    "Kruskal chỉ so sánh trọng số để sắp xếp, không cộng dồn khoảng cách.",
    "Số cạnh âm không ảnh hưởng đến tính đúng.",
    "Kruskal dành cho đồ thị vô hướng."
   ]
  },
  {
   "q": "Khi nhiều cạnh cùng trọng số, thứ tự xét giữa chúng",
   "o": [
    "phải theo thứ tự từ điển",
    "quyết định tổng trọng số của MST",
    "làm thuật toán sai",
    "có thể đổi tập cạnh nhưng không đổi tổng"
   ],
   "a": 3,
   "why": [
    "Chỉ cần khi đề quy định.",
    "Tổng trọng số MST là duy nhất.",
    "Thuật toán vẫn đúng.",
    "Đổi thứ tự giữa các cạnh cùng trọng số có thể đổi tập cạnh nhưng tổng trọng số của MST là duy nhất."
   ]
  },
  {
   "q": "Với đồ thị thưa cho sẵn dưới dạng danh sách cạnh, lựa chọn tự nhiên là",
   "o": [
    "Kruskal",
    "Prim bản mảng",
    "Ford–Fulkerson",
    "Floyd–Warshall"
   ],
   "a": 0,
   "why": [
    "Cạnh đã có sẵn nên chi phí chủ yếu là sắp xếp, $O(m\\log m)$ nhỏ khi $m$ nhỏ.",
    "Bản mảng hợp với đồ thị dày.",
    "Ford–Fulkerson giải luồng cực đại.",
    "Floyd–Warshall giải đường ngắn nhất mọi cặp."
   ]
  }
 ],
 "dsu": [
  {
   "q": "<code>find(x)</code> trả về",
   "o": [
    "cha trực tiếp của $x$",
    "chiều cao cây",
    "số phần tử của tập",
    "phần tử đại diện (gốc) của tập chứa $x$"
   ],
   "a": 3,
   "why": [
    "Cha trực tiếp chưa chắc là gốc.",
    "Đó là hạng.",
    "Đó là kích thước.",
    "<code>find</code> đi lên theo con trỏ cha tới gốc và trả về gốc làm đại diện."
   ]
  },
  {
   "q": "<code>union(a, b)</code> trả về <code>False</code> khi",
   "o": [
    "một trong hai chưa tồn tại",
    "hai tập cùng kích thước",
    "$a=b$ luôn luôn",
    "$a$ và $b$ đã cùng tập"
   ],
   "a": 3,
   "why": [
    "Hai phần tử đã được tạo từ đầu.",
    "Kích thước hai tập không ảnh hưởng đến việc hợp.",
    "Chỉ là trường hợp đặc biệt.",
    "Hai phần tử đã cùng tập thì không có gì để hợp nên trả về <code>False</code>."
   ]
  },
  {
   "q": "Nén đường đi (path compression) làm",
   "o": [
    "cây cao hơn",
    "các nút trên đường đi từ $x$ đến gốc trỏ gần gốc hơn",
    "xóa các nút",
    "tăng hạng mọi nút"
   ],
   "a": 1,
   "why": [
    "Ngược lại, cây thấp đi sau khi nén.",
    "Các nút trên đường đi từ $x$ trỏ lại gần gốc hơn nên lần tìm sau nhanh hơn.",
    "Nén đường đi chỉ đổi con trỏ cha, không xóa nút.",
    "Hạng không bị đổi bởi nén đường đi."
   ]
  },
  {
   "q": "Hợp theo hạng (union by rank) nối",
   "o": [
    "cây có nhiều phần tử hơn vào cây ít hơn",
    "ngẫu nhiên",
    "cây cao hơn vào cây thấp hơn",
    "gốc của cây thấp hơn vào gốc của cây cao hơn"
   ],
   "a": 3,
   "why": [
    "Đó là hợp theo kích thước, ngược chiều.",
    "Không có tính ngẫu nhiên.",
    "Làm cây cao hơn không cần thiết.",
    "Nối cây thấp vào cây cao không làm tăng chiều cao, nên cây luôn thấp."
   ]
  },
  {
   "q": "Khi áp dụng cả hai cải tiến, thời gian trung bình mỗi thao tác là",
   "o": [
    "$O(n^{2})$",
    "$O(\\log n)$",
    "$O(n)$",
    "$O(\\alpha(n))$, gần như hằng số"
   ],
   "a": 3,
   "why": [
    "Quá lớn so với cận $O(\\alpha(n))$ đã biết.",
    "Đó là khi chỉ dùng một cải tiến.",
    "Đó là trường hợp không cải tiến.",
    "Tổng $m$ thao tác tốn $O(m\\,\\alpha(n))$ với $\\alpha$ là hàm ngược Ackermann."
   ]
  },
  {
   "q": "Cạnh $(u,v)$ tạo chu trình với các cạnh đã chọn khi",
   "o": [
    "<code>find(u) != find(v)</code>",
    "<code>find(u) == find(v)</code>",
    "$u&lt;v$",
    "<code>rank[u] == rank[v]</code>"
   ],
   "a": 1,
   "why": [
    "Đó là điều kiện nhận cạnh.",
    "Hai đầu mút đã cùng thành phần thì cạnh nối chúng đóng một chu trình.",
    "Thứ tự nhãn của hai đỉnh không liên quan đến chu trình.",
    "Hạng không nói gì về chu trình."
   ]
  },
  {
   "q": "Trạng thái ban đầu của DSU với $n$ phần tử là",
   "o": [
    "$n$ tập, mỗi phần tử là đại diện của chính nó",
    "$n/2$ tập",
    "một tập duy nhất",
    "không có tập"
   ],
   "a": 0,
   "why": [
    "Chưa có phép hợp nào nên mỗi phần tử là gốc của chính nó.",
    "Chưa có phép hợp nào để số tập giảm xuống còn một nửa.",
    "Chưa có phép hợp nào.",
    "Mỗi phần tử thuộc một tập."
   ]
  },
  {
   "q": "Có $10$ phần tử và $6$ lần <code>union</code> thành công. Số tập còn lại là",
   "o": [
    "$16$",
    "$4$",
    "$10$",
    "$6$"
   ],
   "a": 1,
   "why": [
    "Số tập không thể vượt quá số phần tử ban đầu.",
    "Mỗi lần hợp thành công giảm số tập đi $1$.",
    "Không đổi nếu không có hợp.",
    "Đó là số lần hợp, không phải số tập còn lại."
   ]
  },
  {
   "q": "Khi hợp hai cây có cùng hạng $r$, gốc mới có hạng",
   "o": [
    "$2r$",
    "$r$",
    "$0$",
    "$r+1$"
   ],
   "a": 3,
   "why": [
    "Không tăng gấp đôi.",
    "Chiều cao tăng thêm một.",
    "Hạng không bị đặt lại về $0$ khi hợp.",
    "Chiều cao tăng thêm $1$ khi hai cây cùng chiều cao được nối."
   ]
  },
  {
   "q": "<code>rank</code> trong DSU là",
   "o": [
    "chặn trên của chiều cao cây",
    "kích thước chính xác của tập",
    "số lần gọi <code>find</code>",
    "giá trị đại diện"
   ],
   "a": 0,
   "why": [
    "<code>rank</code> chỉ là cận trên chiều cao; nén đường đi làm chiều cao thật nhỏ hơn nhưng không giảm <code>rank</code>.",
    "Đó là <code>size</code>.",
    "Số lần gọi <code>find</code> không được lưu trong <code>rank</code>.",
    "Không liên quan."
   ]
  }
 ],
 "ford-fulkerson": [
  {
   "q": "Ford–Fulkerson lặp đến khi",
   "o": [
    "hết cung",
    "không còn đường tăng luồng trong đồ thị thặng dư",
    "luồng bằng tổng sức chứa",
    "mọi cung bão hòa"
   ],
   "a": 1,
   "why": [
    "Chưa chắc dừng.",
    "Không còn đường tăng luồng nghĩa là luồng hiện tại đã cực đại.",
    "Chỉ là chặn trên.",
    "Không bắt buộc."
   ]
  },
  {
   "q": "Thời gian của Ford–Fulkerson với sức chứa nguyên là",
   "o": [
    "$O(nm^{2})$",
    "$O(m)$",
    "$O(n^{3})$",
    "$O(m\\,|f^{*}|)$"
   ],
   "a": 3,
   "why": [
    "Đó là Edmonds–Karp.",
    "Quá nhỏ.",
    "Thuật toán không có vòng lặp ba tầng.",
    "Tối đa $|f^{*}|$ lần tăng, mỗi lần một phép duyệt $O(m)$."
   ]
  },
  {
   "q": "Sau khi đẩy $b$ đơn vị qua cung $(u,v)$, sức chứa thặng dư của cung ngược $(v,u)$",
   "o": [
    "tăng $b$",
    "giảm $b$",
    "không đổi",
    "bằng $0$"
   ],
   "a": 0,
   "why": [
    "Cho phép hủy luồng đã đẩy.",
    "Đó là cung thuận.",
    "Luồng đã đẩy nên sức chứa thặng dư của cung ngược phải đổi.",
    "Nó bằng giá trị cũ cộng $b$, không đặt về $0$."
   ]
  },
  {
   "q": "Nút cổ chai của một đường tăng luồng là",
   "o": [
    "tổng sức chứa",
    "sức chứa thặng dư nhỏ nhất trên đường",
    "cung đầu tiên",
    "cung cuối cùng"
   ],
   "a": 1,
   "why": [
    "Tổng sức chứa vượt xa lượng đẩy được dọc đường.",
    "Lượng đẩy thêm bị giới hạn bởi cung có sức chứa thặng dư nhỏ nhất trên đường.",
    "Cung đầu tiên không quyết định lượng đẩy được.",
    "Cung cuối cùng không quyết định lượng đẩy được."
   ]
  },
  {
   "q": "Bỏ qua cung ngược trong đồ thị thặng dư thì",
   "o": [
    "luồng vượt sức chứa",
    "thuật toán có thể dừng ở luồng chưa cực đại",
    "không ảnh hưởng",
    "thuật toán chậm hơn nhưng đúng"
   ],
   "a": 1,
   "why": [
    "Không phải hậu quả.",
    "Không có cung ngược thì không thể hủy luồng đã đẩy sai, nên có thể kẹt ở luồng chưa cực đại.",
    "Cung ngược cần thiết cho tính đúng.",
    "Không chỉ chậm hơn."
   ]
  },
  {
   "q": "Mạng có $s\\to a=3$, $s\\to b=2$, $a\\to t=2$, $b\\to t=3$. Luồng cực đại là",
   "o": [
    "$10$",
    "$4$",
    "$5$",
    "$2$"
   ],
   "a": 1,
   "why": [
    "Vượt quá tổng sức chứa các cung vào đích.",
    "Đường $s\\to a\\to t$ đẩy được $\\min(3,2)=2$ và đường $s\\to b\\to t$ đẩy được $\\min(2,3)=2$, tổng $4$.",
    "Đó là tổng sức chứa ra khỏi $s$, chỉ là chặn trên.",
    "Chỉ tính một đường."
   ]
  },
  {
   "q": "Mạng gồm $s\\to a$, $s\\to b$, $a\\to t$, $b\\to t$ mỗi cung có sức chứa $M$ và cung $a\\to b$ có sức chứa $1$. Trường hợp xấu nhất của Ford–Fulkerson dùng DFS cần",
   "o": [
    "$\\log M$ lần tăng",
    "$M^{2}$ lần tăng",
    "$2$ lần tăng",
    "$2M$ lần tăng"
   ],
   "a": 3,
   "why": [
    "Số vòng không giảm xuống mức logarit trong trường hợp xấu.",
    "Mỗi vòng tăng ít nhất $1$ nên $M^{2}$ vượt quá $2M$.",
    "Đó là khi chọn đúng hai đường rời nhau.",
    "Mỗi lần chỉ tăng được $1$ đơn vị qua cung giữa nên cần $2M$ lần."
   ]
  },
  {
   "q": "Giá trị luồng cực đại bằng",
   "o": [
    "số đường tăng luồng",
    "sức chứa của lát cắt nhỏ nhất",
    "tổng bậc của $s$",
    "tổng sức chứa mọi cung"
   ],
   "a": 1,
   "why": [
    "Số đường tăng luồng phụ thuộc cách chọn đường.",
    "Theo định lý luồng cực đại – lát cắt cực tiểu.",
    "Bậc của $s$ không nói gì về sức chứa.",
    "Chỉ là chặn trên rất lớn."
   ]
  },
  {
   "q": "Với sức chứa vô tỉ, Ford–Fulkerson có thể",
   "o": [
    "luôn dừng",
    "chạy nhanh hơn",
    "luôn cho kết quả đúng",
    "không dừng nếu chọn đường không khéo"
   ],
   "a": 3,
   "why": [
    "Chỉ đảm bảo với sức chứa nguyên.",
    "Tốc độ không phụ thuộc kiểu sức chứa.",
    "Không đảm bảo.",
    "Với sức chứa vô tỉ, lượng tăng có thể giảm dần và tổng hội tụ về một giá trị nhỏ hơn luồng cực đại, nên thuật toán có thể không dừng."
   ]
  },
  {
   "q": "Điều kiện bảo toàn luồng yêu cầu",
   "o": [
    "mọi đỉnh trừ $s$ và $t$ có lượng vào bằng lượng ra",
    "luồng ra khỏi $t$ bằng $0$ ở mọi đỉnh",
    "mọi đỉnh có lượng vào bằng lượng ra",
    "mọi cung đầy"
   ],
   "a": 0,
   "why": [
    "Luồng vào bằng luồng ra tại mọi đỉnh trung gian; $s$ chỉ phát và $t$ chỉ nhận.",
    "Phát biểu này không phải là điều kiện bảo toàn luồng.",
    "Nguồn và đích không bảo toàn.",
    "Cung có thể còn dư sức chứa; điều kiện này không đòi hỏi mọi cung đầy."
   ]
  },
  {
   "q": "Khi cài đặt luồng cực đại, các bước tăng luồng phải thực hiện trên",
   "o": [
    "đồ thị chính $G$, trừ trực tiếp sức chứa của các cung",
    "đồ thị thặng dư, tức bản sao của sức chứa có thêm cung ngược",
    "đồ thị đã đảo chiều mọi cung",
    "một cây khung của $G$"
   ],
   "a": 1,
   "why": [
    "Trừ trên $G$ làm mất sức chứa gốc và không có cung ngược để rút lại luồng.",
    "Đồ thị thặng dư giữ nguyên $G$, chứa cung ngược, và là nơi cập nhật $c_f$ sau mỗi lần tăng luồng.",
    "Đảo chiều mọi cung không tạo ra cung ngược với sức chứa thặng dư $c_f(v,u)=f(u,v)$.",
    "Luồng không được tìm trên cây khung."
   ]
  },
  {
   "q": "Hạn chế nào sau đây là của Ford–Fulkerson dùng DFS?",
   "o": [
    "Không bao giờ cho được luồng cực đại",
    "Chỉ chạy được khi sức chứa là số nguyên lẻ",
    "Chỉ chạy được trên đồ thị vô hướng",
    "Số vòng lặp có thể tỉ lệ với giá trị sức chứa, nên thời gian chỉ là giả đa thức"
   ],
   "a": 3,
   "why": [
    "Khi dừng, thuật toán luôn cho luồng cực đại; vấn đề là tốc độ và khả năng dừng.",
    "Sức chứa nguyên bất kỳ đều dùng được.",
    "Thuật toán làm việc trên đồ thị có hướng.",
    "Thời gian là $O(m\\,|f^{*}|)$ với sức chứa nguyên; một đầu vào xấu có thể buộc chạy rất nhiều vòng."
   ]
  },
  {
   "q": "Một cài đặt chỉ trừ sức chứa của các cung thuận trên đường tăng luồng và không tạo cung ngược. Hệ quả có thể xảy ra là",
   "o": [
    "luồng vượt sức chứa của một cung",
    "thuật toán dừng ở một luồng chưa cực đại",
    "thuật toán lặp vô hạn với sức chứa nguyên",
    "luồng đúng nhưng lát cắt sai"
   ],
   "a": 1,
   "why": [
    "Việc trừ sức chứa giữ luồng không vượt sức chứa.",
    "Không rút lại được một quyết định đẩy luồng sai nên có thể không còn đường tăng luồng dù luồng chưa cực đại.",
    "Mỗi vòng làm giảm tổng sức chứa còn lại nên thuật toán vẫn dừng.",
    "Lát cắt chỉ đúng khi luồng cực đại; ở đây luồng đã sai."
   ]
  }
 ],
 "edmonds-karp": [
  {
   "q": "Edmonds–Karp tìm đường tăng luồng bằng",
   "o": [
    "BFS, tức đường có ít cung nhất",
    "Dijkstra",
    "ngẫu nhiên",
    "DFS"
   ],
   "a": 0,
   "why": [
    "BFS trả về đường có ít cung nhất, và đó là điều kiện đảm bảo cận $O(nm)$ lần tăng.",
    "Edmonds–Karp không dùng trọng số khi chọn đường.",
    "Việc chọn đường không ngẫu nhiên.",
    "Đó là Ford–Fulkerson kiểu ngăn xếp."
   ]
  },
  {
   "q": "Thời gian của Edmonds–Karp là",
   "o": [
    "$O(n^{3})$",
    "$O(m\\,|f^{*}|)$",
    "$O(n+m)$",
    "$O(nm^{2})$"
   ],
   "a": 3,
   "why": [
    "Không xuất hiện thừa số $n^{3}$.",
    "Đó là Ford–Fulkerson.",
    "Mỗi BFS đã tốn $O(m)$ và có nhiều lần tăng.",
    "Có $O(nm)$ lần tăng luồng, mỗi lần một lượt BFS $O(m)$."
   ]
  },
  {
   "q": "Số lần tăng luồng của Edmonds–Karp là",
   "o": [
    "$O(\\log n)$",
    "$O(n^{2})$",
    "$O(|f^{*}|)$",
    "$O(nm)$"
   ],
   "a": 3,
   "why": [
    "Số lần tăng ít nhất bằng số cung tới hạn phân biệt.",
    "Cận $n^{2}$ không chặt khi $m$ lớn.",
    "Đó là Ford–Fulkerson.",
    "Mỗi cung tới hạn tối đa $O(n)$ lần và có $O(m)$ cung."
   ]
  },
  {
   "q": "Edmonds–Karp khác Ford–Fulkerson ở",
   "o": [
    "điều kiện dừng",
    "cách cập nhật đồ thị thặng dư",
    "định nghĩa nút cổ chai",
    "cách chọn đường tăng luồng"
   ],
   "a": 3,
   "why": [
    "Cùng điều kiện dừng.",
    "Cùng cách cập nhật.",
    "Cùng định nghĩa.",
    "Chỉ khác ở việc thay DFS bằng BFS khi tìm đường."
   ]
  },
  {
   "q": "Mạng $s\\to a=10$, $s\\to b=10$, $a\\to b=2$, $a\\to t=8$, $b\\to t=10$. Luồng cực đại là",
   "o": [
    "$18$",
    "$8$",
    "$20$",
    "$28$"
   ],
   "a": 0,
   "why": [
    "Lát cắt $\\{s,a,b\\}$ gồm $a\\to t$ và $b\\to t$ có sức chứa $18$.",
    "Mới tính cung $a\\to t$, còn có luồng qua $b\\to t$.",
    "Đó là sức chứa ra khỏi $s$, chưa tính giới hạn ở đích.",
    "Tổng mọi sức chứa là $40$, và luồng bị giới hạn bởi các cung vào đích."
   ]
  },
  {
   "q": "Nhân mọi sức chứa với $2$ thì luồng cực đại",
   "o": [
    "bình phương",
    "giảm một nửa",
    "không đổi",
    "nhân đôi"
   ],
   "a": 3,
   "why": [
    "Phép nhân đôi không tạo bình phương.",
    "Sức chứa tăng nên luồng không thể giảm.",
    "Luồng tỉ lệ thuận với sức chứa.",
    "Mọi lát cắt có sức chứa nhân đôi nên cực tiểu cũng nhân đôi."
   ]
  },
  {
   "q": "Cung tới hạn (critical) trong một lần tăng luồng là",
   "o": [
    "cung có sức chứa thặng dư bằng nút cổ chai và bị bão hòa",
    "cung đầu tiên của đường",
    "cung ngược",
    "cung có luồng $0$"
   ],
   "a": 0,
   "why": [
    "Cung bị bão hòa nên biến mất khỏi đồ thị thặng dư sau khi tăng.",
    "Cung đầu tiên không nhất thiết bị bão hòa.",
    "Cung ngược mới được thêm, không phải cung tới hạn.",
    "Cung chưa có luồng thì chưa bị bão hòa."
   ]
  },
  {
   "q": "Khoảng cách từ $s$ trong đồ thị thặng dư qua các lần tăng của Edmonds–Karp",
   "o": [
    "luôn bằng nhau",
    "có thể giảm",
    "luôn tăng đúng $1$",
    "không giảm"
   ],
   "a": 3,
   "why": [
    "Khoảng cách khác nhau theo từng đỉnh.",
    "Đây chính là bổ đề then chốt: không giảm.",
    "Khoảng cách có thể giữ nguyên qua nhiều lần tăng.",
    "Khoảng cách $\\delta(v)$ không giảm; đây là bổ đề then chốt để chặn số lần tăng."
   ]
  },
  {
   "q": "Cấu trúc nên dùng làm hàng đợi trong BFS của Edmonds–Karp là",
   "o": [
    "<code>set</code>",
    "<code>heapq</code>",
    "<code>collections.deque</code>",
    "<code>list</code> với <code>pop(0)</code>"
   ],
   "a": 2,
   "why": [
    "<code>set</code> không có thứ tự vào trước ra trước.",
    "<code>heapq</code> là hàng đợi ưu tiên, không cần cho BFS.",
    "<code>deque</code> thêm và lấy ở hai đầu đều tốn $O(1)$.",
    "Mỗi lần lấy tốn $O(n)$."
   ]
  },
  {
   "q": "Edmonds–Karp trên mạng sức chứa vô tỉ",
   "o": [
    "vẫn dừng sau $O(nm)$ lần tăng",
    "chỉ dừng nếu mạng có chu trình",
    "không chạy được",
    "có thể không dừng"
   ],
   "a": 0,
   "why": [
    "Cận $O(nm)$ không phụ thuộc giá trị sức chứa nên vẫn đúng với số thực.",
    "Chu trình không liên quan đến điều kiện dừng.",
    "Thuật toán chạy bình thường với số thực.",
    "Chặn $O(nm)$ không phụ thuộc giá trị sức chứa."
   ]
  },
  {
   "q": "Về mặt cài đặt, Edmonds–Karp khác Ford–Fulkerson dùng DFS ở điểm nào?",
   "o": [
    "Dùng thêm một hàng đợi ưu tiên theo sức chứa",
    "Không dùng đồ thị thặng dư",
    "Lấy đỉnh tiếp theo từ hàng đợi thay vì ngăn xếp",
    "Chạy trên đồ thị vô hướng"
   ],
   "a": 2,
   "why": [
    "Sức chứa không được dùng để chọn đường.",
    "Cả hai thuật toán đều làm việc trên đồ thị thặng dư.",
    "BFS lấy đỉnh từ đầu hàng đợi, nên đường tìm được luôn có ít cung nhất.",
    "Cả hai làm việc trên mạng có hướng."
   ]
  }
 ],
 "flow-node": [
  {
   "q": "Mỗi đỉnh trung gian $v$ có sức chứa $c(v)$. Cách đổi đồ thị chuẩn là",
   "o": [
    "cộng $c(v)$ vào sức chứa mọi cung ra khỏi $v$",
    "xóa $v$ và nối trực tiếp các đỉnh kề",
    "tách $v$ thành $v_{\\text{in}}\\to v_{\\text{out}}$ với sức chứa $c(v)$",
    "đặt sức chứa $c(v)$ cho mọi cung vào $v$"
   ],
   "a": 2,
   "why": [
    "Cộng thêm sức chứa làm nới lỏng, không giới hạn đỉnh.",
    "Xóa đỉnh làm mất ràng buộc.",
    "Mọi luồng qua $v$ phải đi qua cung mới, nên giới hạn $c(v)$ được áp dụng cho cả đỉnh.",
    "Nhiều cung vào cùng lúc vẫn có thể vượt $c(v)$ khi cộng lại."
   ]
  },
  {
   "q": "Sau khi tách đỉnh $v$, các cung của đồ thị gốc được nối như thế nào?",
   "o": [
    "Cung vào $v$ trỏ tới $v_{\\text{out}}$, cung ra xuất phát từ $v_{\\text{in}}$",
    "Mọi cung gắn với $v_{\\text{in}}$",
    "Mọi cung gắn với $v_{\\text{out}}$",
    "Cung vào $v$ trỏ tới $v_{\\text{in}}$, cung ra khỏi $v$ xuất phát từ $v_{\\text{out}}$"
   ],
   "a": 3,
   "why": [
    "Chiều này làm cung nội bộ bị đi ngược.",
    "Khi đó luồng không đi qua cung nội bộ và ràng buộc mất tác dụng.",
    "Cũng làm cung nội bộ không được dùng.",
    "Luồng đi vào $v_{\\text{in}}$, qua cung có sức chứa $c(v)$, rồi rời $v_{\\text{out}}$."
   ]
  },
  {
   "q": "Nếu tách mọi đỉnh của mạng có $n$ đỉnh và $m$ cung, đồ thị mới có",
   "o": [
    "$n$ đỉnh và $2m$ cung",
    "$2n$ đỉnh và $m+n$ cung",
    "$2n$ đỉnh và $2m$ cung",
    "$n+m$ đỉnh và $m$ cung"
   ],
   "a": 1,
   "why": [
    "Số đỉnh phải tăng gấp đôi.",
    "Mỗi đỉnh thành hai, và có thêm một cung nội bộ cho mỗi đỉnh, giữ nguyên $m$ cung cũ.",
    "Số cung cũ không nhân đôi.",
    "Số đỉnh không tăng thêm $m$."
   ]
  },
  {
   "q": "Mạng $s\\to a\\ (10)$, $s\\to b\\ (10)$, $a\\to b\\ (2)$, $a\\to t\\ (8)$, $b\\to t\\ (10)$ có luồng cực đại $18$. Nếu thêm $c(a)=5$ và $c(b)=7$ thì luồng cực đại là",
   "o": [
    "$18$",
    "$5$",
    "$17$",
    "$12$"
   ],
   "a": 3,
   "why": [
    "Đó là giá trị khi chưa có giới hạn đỉnh.",
    "Chỉ $a$ bị giới hạn; $b$ vẫn nhận thêm.",
    "Không có đường đi hay lát cắt nào cho giá trị này.",
    "Tổng luồng qua $a$ và $b$ không quá $5+7=12$, và $12$ đạt được bằng $s\\to a\\to t$ năm đơn vị cùng $s\\to b\\to t$ bảy đơn vị."
   ]
  },
  {
   "q": "Giải bằng cách sửa thuật toán, một đường tăng luồng vào $v$ bằng cung thuận và rời $v$ bằng cung ngược. Luồng qua $v$ thay đổi thế nào?",
   "o": [
    "tăng $b$",
    "giảm $b$",
    "không đổi",
    "tăng $2b$"
   ],
   "a": 2,
   "why": [
    "Chỉ khi vào và ra đều bằng cung thuận thì luồng qua $v$ tăng $b$.",
    "Giảm $b$ khi vào và ra đều bằng cung ngược.",
    "Luồng vào tăng $b$ qua cung thuận và luồng vào giảm $b$ qua cung ngược, nên tổng không đổi.",
    "Không có trường hợp nào tăng gấp đôi."
   ]
  },
  {
   "q": "Khi sửa thuật toán để xử lý sức chứa trên đỉnh, vì sao phép tìm đường phải theo trạng thái $(v,\\text{in})$, $(v,\\text{out})$ chứ không chỉ theo đỉnh $v$?",
   "o": [
    "Để BFS chạy nhanh hơn $O(n+m)$",
    "Để nhớ đỉnh được vào bằng cung thuận hay cung ngược, vì điều đó quyết định có dùng sức chứa của $v$ hay không",
    "Để tránh phải tạo cung ngược",
    "Để sức chứa của các cung không còn bị kiểm tra"
   ],
   "a": 1,
   "why": [
    "Số trạng thái chỉ gấp đôi, không làm BFS nhanh hơn.",
    "Chỉ vào và ra đều bằng cung thuận mới tăng luồng qua $v$; vào hoặc ra bằng cung ngược thì luồng qua $v$ không tăng.",
    "Cung ngược vẫn cần, vì đường tăng luồng có thể hủy luồng.",
    "Sức chứa của cung vẫn được kiểm tra như cũ."
   ]
  }
 ]
};
