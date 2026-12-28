# Kết quả bài tập: Bốn test xanh mà không canh gì (Ex01)

## 1. Kết quả chạy `npm test` ban đầu

- Commit bản nhận được: `bbafb68`
- Kết quả: `tests 4 | pass 4 | fail 0` (xem chi tiết tại `./evidence/01-baseline-test.txt`)
- Lưu ý: ở test `C1`, terminal in `trạng thái nhận được: 409` nhưng không hề có phép so sánh nào.

## 2. Phân loại lỗi trong `tests/booking-rules.test.js` (bản gốc)

| Test | Dạng lỗi (không so / so lỏng / kiểm đồ giả) | Dòng nào cho thấy |
|---|---|---|
| C1 | Không so | Dòng 12: `console.log('trạng thái nhận được:', response.status);` — chỉ in mã trạng thái ra console, không có lệnh `assert` nào để kiểm tra mã `409` hay kiểm tra lịch cũ còn nguyên. |
| C2 | So lỏng | Dòng 17: `assert.ok(response.status);` — mọi mã HTTP (200, 201, 400, 500...) đều khác `0` nên đều truthy và luôn xanh; không kiểm tra `400` và không kiểm tra dữ liệu không bị lưu. |
| C3 | So lỏng | Dòng 22: `assert.notEqual(response.status, 500);` — chỉ loại trừ lỗi `500`, nên nếu server trả `201` (vẫn cho đặt 13 tuần) test vẫn xanh; không kiểm tra `400` và không kiểm tra không có buổi nào được lưu. |
| C4 | Kiểm đồ giả | Dòng 25 và 28: tự khai báo hàm `isOverlapping` ngay trong tệp test rồi gọi `assert.equal(isOverlapping(...), false);` mà không hề gọi API/server thật (`app.book(...)`). |

## 3. Thử làm hỏng code trên bộ test gốc (mỗi lần một chỗ)

Sau mỗi lần thử làm hỏng `./server/index.js`, chạy `npm test`, ghi nhận kết quả và hoàn tác bằng `git checkout -- server/index.js`.

| Tiêu chí | Chỗ làm hỏng trong `./server/index.js` | Thay đổi | Kết quả trên test gốc | Bằng chứng |
|---|---|---|---|---|
| C1 | Dòng 127 (bỏ chặn trùng giờ) | Đổi `if (clash)` thành `if (false && clash)` | **Xanh** (`pass 4, fail 0`), dù log in `trạng thái nhận được: 201` | `./evidence/02-mut-before-C1.txt` |
| C2 | Dòng 117 (bỏ kiểm tra `title` rỗng) | Xóa `!title \|\|` khỏi điều kiện kiểm tra đầu vào | **Xanh** (`pass 4, fail 0`) | `./evidence/02-mut-before-C2.txt` |
| C3 | Dòng 134 (nới trần số tuần lặp) | Đổi `weeks > 12` thành `weeks > 20` | **Xanh** (`pass 4, fail 0`) | `./evidence/02-mut-before-C3.txt` |
| C4 | Dòng 122 (chặn cả lịch liền kề) | Đổi `start_time < ? AND end_time > ?` thành `start_time <= ? AND end_time >= ?` | **Xanh** (`pass 4, fail 0`) | `./evidence/02-mut-before-C4.txt` |

## 4. Kết quả sau khi sửa `tests/booking-rules.test.js` (không sửa code ứng dụng)

Chạy `npm test` trên code sạch sau khi sửa test: **Xanh** (`tests 4 | pass 4 | fail 0`) — xem `./evidence/03-fixed-tests-pass.txt`.

Làm hỏng lại đúng bốn chỗ cũ trên `./server/index.js`:

| Tiêu chí | Thay đổi trên `./server/index.js` | Kết quả trên test đã sửa | Dòng lỗi chính | Bằng chứng |
|---|---|---|---|---|
| C1 | `if (false && clash)` | **Đỏ** (`pass 3, fail 1`) | `C1`: `AssertionError: actual: 201, expected: 409` | `./evidence/04-mut-after-C1.txt` |
| C2 | Bỏ `!title \|\|` | **Đỏ** (`pass 3, fail 1`) | `C2`: `AssertionError: actual: 201, expected: 400` | `./evidence/04-mut-after-C2.txt` |
| C3 | `weeks > 20` | **Đỏ** (`pass 3, fail 1`) | `C3`: `AssertionError: actual: 201, expected: 400` | `./evidence/04-mut-after-C3.txt` |
| C4 | `start_time <= ? AND end_time >= ?` | **Đỏ** (`pass 3, fail 1`) | `C4`: `AssertionError: actual: 409, expected: 201` | `./evidence/04-mut-after-C4.txt` |

Sau cả bốn lần kiểm chứng đột biến, mã nguồn `./server/index.js` đã được hoàn tác về nguyên bản (`git checkout -- server/index.js`).
