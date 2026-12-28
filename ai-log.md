# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào và quyết gì |
|---|---|---|---|
| 1 | Chạy `npm test` trên bản nhận được, commit lại làm mốc gốc. | Chạy được 4/4 pass (`tests 4, pass 4, fail 0`) và commit mốc gốc `bbafb68`. | Xem log `./evidence/01-baseline-test.txt`, thấy C1 chỉ in `trạng thái nhận được: 409` mà không so sánh. |
| 2 | Phân loại ba dạng test vô nghĩa (không so / so lỏng / kiểm đồ giả) trong `./tests/booking-rules.test.js` và thử làm hỏng từng quy tắc C1–C4 trên `./server/index.js`, chạy test rồi hoàn tác. | Phân loại đúng: C1 không so, C2 so lỏng, C3 so lỏng, C4 kiểm đồ giả. Cả 4 lần làm hỏng code đều cho kết quả **xanh** (`pass 4, fail 0`). | Kiểm lại 4 file log `./evidence/02-mut-before-C1..C4.txt` và `git status -s -- server/index.js` sạch. |
| 3 | Sửa `./tests/booking-rules.test.js` để canh chặt đúng bốn tiêu chí C1–C4 trong `./docs/criteria.md`, không sửa code ứng dụng. Làm hỏng lại đúng 4 chỗ cũ để chứng minh mỗi chỗ có test đỏ. | Đã viết lại 4 test gọi API thật, kiểm cả mã HTTP lẫn trạng thái DB. Khi chạy code sạch đạt `4/4 pass`; khi làm hỏng lại từng chỗ C1–C4 thì đúng test tương ứng đều **đỏ** (`pass 3, fail 1`). | Đọc diff `./tests/booking-rules.test.js`, xem log `./evidence/03-fixed-tests-pass.txt` và `./evidence/04-mut-after-C1..C4.txt`, xác nhận `./server/index.js` không bị sửa. |

## 2. Kết quả test

| Mốc | Lệnh | Dòng tổng kết (tests, pass, fail) | Dòng lỗi chính | Commit |
|---|---|---|---|---|
| Trước khi làm | `npm test` | `tests 4, pass 4, fail 0` | Không có lỗi (nhưng test không canh quy tắc) | `bbafb68` |
| Đỏ (thử làm hỏng sau khi sửa test) | `npm test` (từng đột biến C1–C4) | Mỗi đột biến: `tests 4, pass 3, fail 1` | C1: `201 !== 409`; C2: `201 !== 400`; C3: `201 !== 400`; C4: `409 !== 201` | (tạm trên `./server/index.js`, đã hoàn tác) |
| Xanh (sau khi sửa test, code sạch) | `npm test` | `tests 4, pass 4, fail 0` | Không có | (commit nộp bài) |

## 3. Thử làm hỏng

| Làm hỏng chỗ nào | Test đỏ hay xanh | Mình làm gì tiếp |
|---|---|---|
| C1 (`./server/index.js` dòng 127: `if (false && clash)`) | Trước sửa: **Xanh** (in `201`). Sau sửa: **Đỏ** (`C1` fail: `actual 201, expected 409`). | Hoàn tác `./server/index.js`. |
| C2 (`./server/index.js` dòng 117: bỏ `!title \|\|`) | Trước sửa: **Xanh**. Sau sửa: **Đỏ** (`C2` fail: `actual 201, expected 400`). | Hoàn tác `./server/index.js`. |
| C3 (`./server/index.js` dòng 134: `weeks > 20`) | Trước sửa: **Xanh**. Sau sửa: **Đỏ** (`C3` fail: `actual 201, expected 400`). | Hoàn tác `./server/index.js`. |
| C4 (`./server/index.js` dòng 122: `<=` và `>=`) | Trước sửa: **Xanh**. Sau sửa: **Đỏ** (`C4` fail: `actual 409, expected 201`). | Hoàn tác `./server/index.js`. |

## 4. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: Không có lệch trong lượt làm cuối. Tuy nhiên ở bản gốc mà đề giao (được mô phỏng là "agent trước đã viết test"), cả 4 test đều mắc lỗi kinh điển: bỏ `assert` (C1), dùng `assert.ok` / `assert.notEqual(..., 500)` quá lỏng (C2, C3), và tự viết hàm giả `isOverlapping` thay vì gọi server thật (C4).
- Phát hiện bằng cách nào: Đọc từng dòng `./tests/booking-rules.test.js` đối chiếu với `./docs/criteria.md`, và chứng minh thực nghiệm bằng 4 lần làm hỏng `./server/index.js`.
- Đã xử lý và kiểm lại ra sao: Viết lại cả 4 test gọi `app.book` và `app.listBookings` qua server thật, kiểm chính xác mã trạng thái HTTP (`409`, `400`, `201`) và kiểm tra số lượng/nội dung bản ghi trong DB sau mỗi yêu cầu. Đã chạy lại cả 4 đột biến và xác nhận mỗi đột biến làm đúng 1 test đỏ.

## 5. Giải thích bằng lời của mình

- **Test nào canh quy tắc, nó gửi gì và mong gì?**
  - **C1**: Gửi lịch `2099-03-02` khung `09:00–10:00` (mong `201`), rồi gửi tiếp lịch chồng `09:30–10:30` cùng phòng/cùng ngày (mong `409`). Đọc lại danh sách lịch ngày `2099-03-02`, mong chỉ còn đúng 1 bản ghi `09:00–10:00` với trạng thái `booked`.
  - **C2**: Gửi yêu cầu đặt phòng ngày `2099-03-03` với `title: ''` (mong `400`). Đọc lại danh sách lịch ngày `2099-03-03`, mong có `0` bản ghi.
  - **C3**: Đếm tổng số lịch trước khi gửi, rồi gửi yêu cầu đặt lặp hằng tuần `repeatWeekly: true, weeks: 13` (mong `400`). Đếm lại tổng số lịch sau khi gửi, mong bằng đúng số trước đó (không lưu buổi nào).
  - **C4**: Gửi lịch `2099-03-05` khung `09:00–10:00` (mong `201`), rồi gửi lịch liền kề `10:00–11:00` cùng phòng/cùng ngày (mong `201`). Đọc lại danh sách lịch ngày `2099-03-05`, mong có đúng 2 bản ghi `09:00–10:00` và `10:00–11:00`.
- **Bộ test còn chưa canh điều gì?**
  - Chưa canh trường hợp `title` chỉ chứa khoảng trắng (`"   "`), chưa canh biên hợp lệ `weeks = 2` và `weeks = 12` (hay `weeks = 1`, `weeks = 0`), chưa canh hủy lịch / đặt lại khung giờ đã hủy, chưa canh xung đột một phần khi lặp tuần (`partialConflict` / `skipConflicts`), và chưa canh đặt trùng giờ ở khác phòng.
