# Noël ký ức

Mở `index.html` trong trình duyệt. Cây thông hồng trắng xoay chậm và chờ bạn chạm vào hộp quà.

## Mở thư từ hộp quà

1. Chạm vào hộp quà dưới cây. Trong 8 giây, bụi sáng tỏa thành ngân hà và các chòm sao dần nối lại. Hộp quà vẫn nằm ở vị trí cũ. Cảnh này sẽ chờ cho đến khi bạn chạm lần nữa.
2. Chạm lại vào hộp quà. Lá thư từ từ hiện lên trong 2,6 giây. Nếu bạn đã chạm lần hai khi các sao còn đang tỏa ra, thư sẽ mở ngay sau khi chuyển cảnh xong.
3. Chạm vào lá thư hoặc nền xung quanh. Thư khép lại và các hạt sáng từ từ tụ thành cây thông trong 4,5 giây. Bạn có thể chạm vào hộp quà để xem lại từ đầu. Vuốt để cuộn nội dung thư sẽ không đóng thư.

Nút ở giữa thanh dưới và phím Enter cũng thực hiện hai bước đầu. Chọn **Xem lại** để trở về cây thông. Nếu muốn xem trái tim, dùng nút hình tim.

## Trên điện thoại

- Mở tệp HTML trong trình duyệt để xem hiệu ứng. Nếu ứng dụng nhắn tin chỉ hiện bản tĩnh, hãy tải về và mở bằng một trình duyệt có hỗ trợ chạy JavaScript trong tệp HTML.
- Khi cầm dọc, năm nút bên dưới cho phép xem lại, tạm dừng, tỏa sao hoặc mở thư, chuyển giữa cây thông và trái tim hoặc viết thiệp. Nút hình bàn tay nằm ở góc trên bên phải. Nếu trình duyệt hỗ trợ, nút toàn màn hình cũng xuất hiện ở đây.
- Khi xoay ngang, các nút thu gọn thành một hàng biểu tượng bên dưới. Bạn có thể xoay điện thoại trong lúc xem.
- Nếu lời chúc dài, hãy cuộn bên trong lá thư. Khi chỉnh sửa, có thể đóng bàn phím để xem đầy đủ các nút.

## Tạo thiệp của riêng bạn

1. Chọn hình bút chì. Điền tên, lời nhắn và chữ ký.
2. Chọn **Xem thiệp** để đọc thử. Đóng thư để xem cây thông. Bấm mũi tên tròn để xem lại từ đầu.
3. Chọn lại bút chì rồi bấm **Tải thiệp HTML**. Gửi tệp vừa tải cho người nhận và mở tệp đó bằng trình duyệt. Nếu ứng dụng nhắn tin chỉ hiển thị bản xem trước tĩnh, hãy tải tệp về trước.

Thay đổi chưa tải về sẽ mất khi tải lại trang.

## Điều khiển

- Kéo ngang để xoay. Bạn cũng có thể chạm vào cây để hiện chòm sao, sau đó chạm vào các ngôi sao để đọc thư.
- Nút trái tim chuyển qua lại giữa cây và cảnh kết. Hình phong bì mở thư. Mũi tên tròn đưa bạn về cây thông.
- Dùng phím cách để phát hoặc dừng, phím mũi tên để xoay cây, Esc để đóng hộp thoại. Nếu thiết bị bật giảm chuyển động, thiệp dừng ở cây thông khi mới mở và đổi cảnh ngay khi chạm.

## Camera tùy chọn

Bấm hình bàn tay, đọc hướng dẫn và nhấn **Bật camera**. Trình duyệt cần mạng để tải MediaPipe và mô hình nhận diện. Mã xử lý khung hình trên thiết bị. Nếu không muốn dùng camera, tất cả các cảnh đều xem được bằng chuột hoặc chạm, kể cả khi ngoại tuyến.

| Cử chỉ giữ khoảng nửa giây | Phản hồi |
| --- | --- |
| Xòe bàn tay | Tỏa sao thành ngân hà |
| Nắm bàn tay | Gom sao thành cây |
| Di chuyển tay sang hai bên | Xoay cây |
| Chụm đầu ngón cái và ngón trỏ | Mở hoặc đóng thư |
| Chạm hai đầu ngón trỏ phía trên và hai đầu ngón cái phía dưới | Hiện trái tim rồi mở thư |

Nếu không nhận ra cử chỉ, đưa bàn tay rõ vào vùng sáng và thử giữ yên. Bấm **Tắt** để ngừng camera. Chuyển sang tab khác cũng tắt camera. Nếu trình duyệt từ chối truy cập khi mở tệp trực tiếp, dùng HTTPS hoặc chạy lệnh sau từ thư mục dự án rồi mở [trang cục bộ](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Sửa mã

Các tệp nằm trong `src`. Bố cục và nội dung mẫu nằm trong `template.html` và `style.css`. Tệp `noel.js` điều khiển mô phỏng hạt và hiệu ứng ánh sáng bằng Canvas. Tệp `memory.js` vẽ ngân hà, phong bì và pháo hoa. Tệp `hands.js` xử lý camera và phân loại cử chỉ. Tệp `app.js` điều phối các cảnh, các thao tác và việc xuất HTML.

Chạy `python3 build.py` hoặc `py build.py` trên Windows để ghép lại `index.html`. Lệnh này ghi đè bản gộp. Chỉ bản gộp hỗ trợ tải thiệp riêng.

Hoạt cảnh viết mới theo [mẫu TikTok tham khảo](https://www.tiktok.com/@quynh.anh.ngx/video/7718427608328736018). [Tài liệu MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js).
