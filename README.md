# TITAN · Phòng tuyến cuối

Game đối kháng robot 3D chạy bằng WebGL. Mở thư mục này trong VS Code, sau đó mở index.html bằng Chrome hoặc Edge. Không cần npm install. Có thể dùng Live Server trên localhost để thử webcam.

Chọn **Xem trận đấu** để xem màn biểu diễn hoặc **Chiến dịch → Xuất kích** để chơi. Thử cử chỉ dùng 21 điểm mốc bàn tay để phân loại 12 lệnh. Nếu máy không có webcam, dùng bàn phím.

| Phím | Hành động |
| --- | --- |
| J / K / L | Đấm thẳng, móc ngang, đấm chéo |
| F / A / D | Thủ, lướt trái, lướt phải |
| W / Q / R | Lên gối, quét chân, móc ngược |
| S / H / E | Nạp lõi, sửa giáp, gọi drone |
| Esc | Tạm dừng hoặc thoát trình diễn |

## Đấu trường MMA

Chọn **Đấu trường MMA** và đối thủ. Thắng hai hiệp để thắng trận. Mỗi hiệp kéo dài tối đa 60 giây. Hết giờ, robot còn nhiều giáp hơn thắng. Hòa thì đánh thêm hiệp. Chế độ này không ghi đè tiến trình chiến dịch.

- **Blitz** áp sát bằng đòn kép. **Bastion** thủ nhiều. **Viper** lùi khi bạn lặp đòn.
- D tiến, A lùi. Đòn hụt tạo cơ hội cho đối thủ. Chiến dịch vẫn tự áp sát.
- Bấm F khi thanh báo đòn chuyển xanh để đỡ chuẩn, rồi phản công với sát thương ×1,5. Đỡ sớm tốn thanh thủ. Khi thanh cạn, bạn bị choáng.
- Đánh J → K → L để đánh ngã. Dùng W hoặc Q khi đối thủ đang thủ. Đổi đòn nếu đối thủ bắt bài.

## Sửa game

- models.js dựng hình 3D và khớp robot.
- motion.js xử lý tư thế, ngã, chuyển động, hiệu ứng, camera và kịch bản biểu diễn.
- combat.js quản lý chiến dịch, phím, sát thương và AI đối thủ.
- hands.js xử lý webcam và nhận diện cử chỉ.
- setup.js và render.js khởi tạo trò chơi và chạy vòng lặp khung hình.
- index.html và style.css phụ trách giao diện.
- vendor chứa thư viện, mô hình và giấy phép đi kèm.

## Đóng gói và kiểm tra

Chạy `node build.mjs` với Node.js 18 trở lên để tạo dist/TITAN.html. Mở tệp này, kiểm tra cả chế độ xem và chế độ chơi. Trong chiến dịch, thử J, K rồi L liên tiếp khi đã áp sát để đánh ngã đối thủ. Kiểm tra F khi có báo đòn và Esc để tạm dừng. Kiểm tra camera trên máy có webcam trước khi phát hành.

Khi làm chung qua Git, mỗi người tạo một nhánh riêng từ main bằng `git switch -c ten-nhanh`. Chỉ commit mã nguồn và tài nguyên cần thiết. Không commit bản ghi màn hình, khóa truy cập hay thư mục dist.
