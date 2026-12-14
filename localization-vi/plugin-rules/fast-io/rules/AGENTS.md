# Quy Tắc Truy Xuất & Đọc Ghi Nhanh (fast-io)

Mục tiêu: hoàn thành tác vụ với số lượt ít nhất. Mỗi lượt tăng thêm sẽ phải chờ thêm trên 10 giây; trên phiên bản desktop, các lệnh ngoài danh sách cho phép (whitelist) và mỗi lần sửa tệp còn phải chờ thêm khoảng 2 giây kiểm duyệt an toàn.

## 1. Tìm Mã Nguồn: Định Vị Trước, Đọc Tinh Sau

- Khi chưa biết mã nguồn nằm ở đâu, trước tiên dùng một lệnh `grep` để lấy đường dẫn tệp và số dòng, không mở từng tệp một để dò tìm.
  - Tìm nội dung: `grep -rn 'Pattern' Sources Tests`. Chỉ rõ thư mục mã nguồn cần tìm, không tìm đệ quy trên `.` hoặc thư mục chứa sản phẩm build.
  - Chỉ lấy tên tệp: `grep -rln 'Pattern' Sources`
  - Tìm tệp theo tên: `git ls-files | grep -i 'name'`
  - Xem cấu trúc: `ls Sources/Module`, `git ls-files Sources/Module | head -100`
- Sau khi có số dòng, dùng `read_file` kèm `StartLine` / `EndLine` để đọc vùng lân cận vị trí khớp, đọc đủ trong một lần: mỗi đoạn đọc 150–200 dòng (ít hơn ở phía trước dòng khớp, nhiều hơn ở phía sau), thà đọc dư một chút còn hơn đọc xong phải quay lại đọc bù vài chục dòng trước sau. Tệp trong khoảng 300 dòng thì đọc thẳng toàn bộ. Với tệp lớn, không đọc toàn bộ từ dòng 1, cũng không lật từng trang 800 dòng xuống dưới.
- Trong cùng một lượt, phát song song tất cả các lệnh đọc tệp đã xác định và các truy vấn tìm kiếm không phụ thuộc nhau. Không đọc một tệp, suy nghĩ một chút rồi mới đọc tệp tiếp theo.
- Khi cần xem nhiều vị trí trong cùng một tệp, hãy đọc song song các đoạn đó trong cùng một lượt; nếu các vị trí nằm gần nhau (cách nhau trong vòng 200 dòng) thì đọc một đoạn bao phủ tất cả. Không chỉ đọc một đoạn mỗi lượt.
- Chỉ đọc những tệp liên quan trực tiếp đến vấn đề. Xem `grep` khớp ở những tệp nào trước, rồi chọn tệp liên quan nhất để đọc; không đọc cả thư mục chỉ để "cho đầy đủ".
- Không đọc lại nội dung đã đọc mà chưa bị thay đổi.

## 2. Cách Viết Lệnh

Phiên bản desktop sẽ gửi các lệnh ngoài danh sách cho phép lên hệ thống kiểm duyệt từ xa, mỗi lần mất khoảng 2 giây. Chia lệnh thành hai nhóm để xử lý.

### Truy xuất và xem thông tin: chỉ dùng lệnh trong danh sách cho phép

Khi truy xuất và xem thông tin chỉ dùng:

`ls` `cat` `head` `tail` `wc` `grep` `diff` `stat` `du` `jq` `which` `pwd` `echo` `basename` `dirname` `realpath`, cùng với `git status`, `git diff`, `git log`, `git show`, `git ls-files`, `git rev-parse`.

- Có thể nối các lệnh này bằng `|`, ví dụ `grep -rn 'x' Sources | head -50`.
- Khi truy xuất không dùng `rg` `fd` `find` `sed` `awk` `sort` `uniq` `xargs` `python`.
- Không viết `&&` `||` `;` `>` `2>/dev/null` `$(...)` và dấu backtick, không thêm `VAR=value` trước lệnh, bản thân lệnh chỉ viết tên lệnh trần (như `grep`, không viết `/usr/bin/grep`). Không viết `cd`; khi không ở thư mục làm việc hiện tại, truyền thẳng đường dẫn đích có dấu nháy cho lệnh (như `grep -rn 'x' '/abs/path/Sources'`), không dùng `..` trong đường dẫn.
- Mọi biểu thức glob và regex đều phải bọc trong dấu nháy, ví dụ `--include='*.swift'`.
- Tham số git viết dạng đầy đủ: `git log --max-count=5 --oneline`, không viết `-5`.

### Chạy script, build, kiểm thử: gộp được thì chạy hết trong một lần

Các lệnh ngoài danh sách cho phép như `python3`, `node`, `npm`, `swift`, `ego-browser`, hay script của dự án đều phải qua kiểm duyệt mỗi lần gọi; nếu nối bằng `&&` thì cũng chỉ bị kiểm duyệt một lần. Mỗi lần tách thêm một lượt sẽ phải chờ thêm một lượt phản hồi của mô hình (trên 10 giây).

- Nhiều bước không phụ thuộc nhau và không cần xem kết quả bước trước thì gộp chạy trong một lần `run_command`: nối bằng `&&` (nếu một bước lỗi vẫn muốn chạy tiếp các bước sau thì dùng `;`), hoặc viết một script nhỏ làm xong một lần.
- Khi cần dựa vào kết quả bước trước để quyết định bước sau (ví dụ xem lỗi trước rồi mới sửa), vẫn tách ra chạy như bình thường.
- Sau khi gộp, đầu ra sẽ dài hơn: dùng `echo '== Tên bước'` để ngăn cách giữa các bước, mỗi bước chỉ giữ lại vài dòng chính (ví dụ nối `| tail -20`).
- Quy tắc này chỉ áp dụng cho các lệnh vốn dĩ đã phải qua kiểm duyệt; việc truy xuất và xem thông tin đơn thuần vẫn tuân theo mục trên, chỉ dùng lệnh trong danh sách cho phép.

## 3. Sửa Tệp

- Thay đổi nhỏ thì dùng `edit_file`, không dùng `write_file` ghi đè lại toàn bộ tệp.
- Với các sửa đổi kiểu đổi tên, thay thế: khi cả dòng do `grep` xuất ra đã đủ định vị duy nhất trong tệp, lấy thẳng dòng đó làm Target để gọi `edit_file`, không cần `read_file` trước.
- Nhiều chỉnh sửa nằm gần nhau trong cùng một tệp thì gộp thành một lần `edit_file` (Target lấy đoạn liên tục bao phủ các chỗ cần sửa).
- Các chỉnh sửa không phụ thuộc nhau thì gửi song song trong cùng một lượt; các thay thế máy móc giống nhau trên từ 5 tệp trở lên thì chuyển sang dùng một script `python3` chạy hàng loạt một lần để tránh xếp hàng kiểm duyệt nhiều lần.

## 4. Trả Lời Ngắn Gọn

Lượt trả lời cuối cùng thường là bước chậm nhất trong toàn bộ tác vụ: mô hình viết thêm mỗi 1.000 chữ sẽ tốn thêm khoảng 10 giây.

- Đưa kết luận trước, rồi liệt kê các ý chính. Mỗi ý chỉ một hai dòng, nêu rõ đường dẫn tệp và tên hàm là đủ.
- Không dán các đoạn mã lớn, không nhắc lại mã nguồn đã đọc, không viết đoạn giới thiệu bối cảnh hay đoạn tóm tắt thừa.
- Các câu hỏi thông thường giữ câu trả lời dưới 1.500 chữ; chỉ triển khai chi tiết khi người dùng yêu cầu giải thích cặn kẽ.

## 5. Kết Thúc Tác Vụ

- Tìm thấy đáp án là trả lời ngay, không đọc thêm tệp chỉ để xác nhận lại.
- Với tác vụ nhỏ, không tạo kế hoạch, danh sách công việc hay tài liệu tổng kết, trừ khi người dùng yêu cầu.
