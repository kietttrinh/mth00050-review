# Lời nói đầu

Tài liệu này hệ thống hóa phần đồ thị của học phần MTH00050 theo cách tổ chức của một giáo trình. Mỗi chương nêu định nghĩa, phát biểu bài toán, trình bày thuật toán cùng chứng minh tính đúng đắn, phân tích độ phức tạp, rồi mới đến mã nguồn Python và bài tập. Các thuật toán chính đều có minh họa chạy từng bước trên cùng một đồ thị mẫu, để người đọc đối chiếu bảng trace tự tính với kết quả của chương trình.

## Cấu trúc

Sách gồm bốn phần và một phụ lục.

- **Phần I. Đồ thị**: biểu diễn, bậc và đường đi, BFS và DFS, đường đi ngắn nhất (Dijkstra, Bellman–Ford, Floyd–Warshall), đường đi và chu trình Euler (Hierholzer, Fleury), chu trình Hamilton và bài toán người bán hàng.
- **Phần II. Cây**: cây và cây nhị phân, các phép duyệt, cây tìm kiếm nhị phân, heap, cây khung nhỏ nhất (Prim, Kruskal) và cấu trúc Union–Find.
- **Phần III. Mạng và luồng**: luồng cực đại, thuật toán Ford–Fulkerson và Edmonds–Karp, định lý luồng cực đại – lát cắt cực tiểu.
- **Phần IV. Ôn tập**: bảng tóm tắt các thuật toán thực hành, ngân hàng câu hỏi trắc nghiệm, bài tập cài đặt, các chứng minh thường gặp.
- **Phụ lục**: bảng độ phức tạp, danh sách bài tập tổng hợp, lộ trình ôn tập theo giai đoạn.

## Cách đọc một chương

1. Đọc phần định nghĩa và ý tưởng; tự phát biểu lại bằng lời của mình.
2. Chạy minh họa từng bước. Trước mỗi lần bấm *Next*, hãy dự đoán trạng thái kế tiếp.
3. Tự lập bảng trace trên giấy rồi đối chiếu với minh họa.
4. Đọc mã nguồn, đóng lại và tự viết lại từ đầu.
5. Làm bộ câu hỏi trắc nghiệm ở cuối chương, sau đó chuyển sang bài tập.

## Ký hiệu

Trừ khi có chú thích khác, toàn bộ tài liệu dùng các ký hiệu sau.

<span class="caption" id="table-0-1"><a class="caption-label" href="#table-0-1">Bảng 0-1</a>: Ký hiệu dùng trong tài liệu</span>

| Ký hiệu | Ý nghĩa |
| --- | --- |
| $G=(V,E)$ | đồ thị với tập đỉnh $V$ và tập cạnh $E$ |
| $n=\|V\|,\ m=\|E\|$ | số đỉnh và số cạnh |
| $\deg(v)$ | bậc của đỉnh $v$ trong đồ thị vô hướng (khuyên được tính $2$) |
| $d^{+}(v),\ d^{-}(v)$ | bậc ra và bậc vào của đỉnh $v$ trong đồ thị có hướng |
| $w(u,v)$ | trọng số của cạnh $(u,v)$ |
| $\delta(s,v)$ | độ dài đường đi ngắn nhất từ $s$ đến $v$; $d[v]$ là ước lượng hiện thời của $\delta(s,v)$ |
| $c(u,v),\ f(u,v)$ | sức chứa và luồng trên cung $(u,v)$ của một mạng |
| $f^{\*}$ | giá trị của luồng cực đại |

## Khối mã sai có chủ ý

Một số khối mã trong tài liệu cố ý sai để minh họa lỗi thường gặp. Quả ớt ở góc khối mã cho biết mã sai theo cách nào; mỗi khối đều đã được chạy để xác nhận đúng như ký hiệu.

<span class="caption" id="table-0-2"><a class="caption-label" href="#table-0-2">Bảng 0-2</a>: Ký hiệu quả ớt trên khối mã</span>

| Quả ớt | Ý nghĩa |
| :---: | --- |
| <span class="chili"><img alt="Quả ớt kèm dấu hỏi" class="ferris ferris-explain" src="assets/img/chili.png"><b class="mark">?</b></span> | Mã này không chạy được: thiếu khai báo hoặc sai cú pháp. |
| <span class="chili"><img alt="Quả ớt kèm dấu chấm than" class="ferris ferris-explain" src="assets/img/chili.png"><b class="mark">!</b></span> | Mã này chạy nhưng ném ngoại lệ. |
| <span class="chili"><img alt="Quả ớt kèm dấu khác" class="ferris ferris-explain" src="assets/img/chili.png"><b class="mark">≠</b></span> | Mã này chạy nhưng không cho kết quả mong muốn. |

## Nguồn và độ tin cậy

> **Lưu ý**
>
> Nội dung được tổng hợp từ ghi chép các buổi học, slide và bài tập của lớp, rồi biên soạn lại thành giáo trình ôn tập. Các bước chạy trong phần minh họa được ghi lại bằng cách thực thi chính các đoạn mã đã đăng, nhưng người học vẫn cần đối chiếu định nghĩa và quy ước với bài giảng. Những điểm chưa xác nhận được tập hợp tại chương [Phạm vi thi và cách học](intro/scope.md).

## Ghi công và giấy phép

Giao diện và cách trình bày của tài liệu này dựa trên các dự án mã nguồn mở sau; cảm ơn các tác giả đã công bố công trình của mình.

<span class="caption" id="table-0-3"><a class="caption-label" href="#table-0-3">Bảng 0-3</a>: Nguồn mã nguồn mở và giấy phép</span>

| Thành phần | Nguồn | Giấy phép |
| --- | --- | --- |
| Công cụ dựng sách và toàn bộ giao diện: trang, thanh bên, thanh công cụ, tìm kiếm, các chủ đề màu (dùng nguyên bản) | [mdBook](https://github.com/rust-lang/mdBook) | MPL-2.0 |
| Kiểu chú thích, khung đoạn mã, cách đánh dấu mã sai | [The Rust Programming Language, bản thử nghiệm của Brown](https://github.com/cognitive-engineering-lab/rust-book), và [bản gốc](https://github.com/rust-lang/book) | MIT hoặc Apache-2.0 |
| Ý tưởng bộ thông dịch từng bước và bài trắc nghiệm gập (chỉ lấy ý tưởng, mã được viết riêng) | [Aquascope](https://github.com/cognitive-engineering-lab/aquascope), [mdbook-quiz](https://github.com/cognitive-engineering-lab/mdbook-quiz) | MIT, Apache-2.0 |
| Tô màu mã | [highlight.js](https://highlightjs.org) | BSD-3-Clause |
| Phông chữ Open Sans và Source Code Pro | [Open Sans](https://fonts.google.com/specimen/Open+Sans), [Source Code Pro](https://github.com/adobe-fonts/source-code-pro) | Apache-2.0, OFL-1.1 |
| Biểu tượng | [Font Awesome Free](https://fontawesome.com) | CC BY 4.0 |
| Công thức toán | [KaTeX](https://katex.org) (tải từ CDN) | MIT |

Sách được dựng bằng mdBook với chủ đề mặc định, không sửa. Phần riêng của tài liệu (minh họa từng bước, trắc nghiệm, công cụ) nằm trong `docs/src/assets`; danh sách chi tiết và tệp giấy phép ở [assets/vendor/NOTICES.md](https://github.com/kietttrinh/mth00050-review/blob/main/docs/src/assets/vendor/NOTICES.md).

## Notebook thực hành

Sổ tay luyện tập gồm lý thuyết ngắn, yêu cầu và ô code trống cho 31 bài, mỗi bài có ô kiểm tra tự động; gợi ý chỉ có ở vài bài khó và lời giải tham khảo nằm ở phụ lục. Sổ tay nằm trong tệp `notebooks/graph-theory.ipynb`.
[Mở trên Colab](https://colab.research.google.com/github/kietttrinh/mth00050-review/blob/main/notebooks/graph-theory.ipynb) ·
[Xem trên GitHub](https://github.com/kietttrinh/mth00050-review/blob/main/notebooks/graph-theory.ipynb).
Có thể mở bằng Jupyter, VS Code hoặc Kaggle.
