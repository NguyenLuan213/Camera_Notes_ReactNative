# 📸 Camera Notes - React Native App

Ứng dụng chụp ảnh và thêm ghi chú được xây dựng với React Native và Expo.

## ✨ Tính năng

### Yêu cầu tối thiểu ✅

- ✅ Xin quyền camera và media library
- ✅ Chụp ảnh với camera
- ✅ Thêm caption/ghi chú cho ảnh
- ✅ Lưu trữ metadata (path, caption) vào AsyncStorage
- ✅ Gallery hiển thị ảnh và caption

### Tính năng mở rộng ✅

- ✅ Xóa ảnh và ghi chú
- ✅ Chỉnh sửa caption
- ✅ Chia sẻ ảnh (expo-sharing)
- ✅ Lưu ảnh vào Media Library
- ✅ UI/UX thân thiện với người dùng

## 🚀 Cài đặt và chạy

### Yêu cầu hệ thống

- Node.js (phiên bản 16 trở lên)
- Expo CLI
- Android Studio (cho Android) hoặc Xcode (cho iOS)

### Cài đặt

```bash
# Clone repository
git clone <repository-url>
cd Camera_Notes_ReactNative

# Cài đặt dependencies
npm install

# Chạy ứng dụng
npx expo start
```

### Sử dụng Expo Go

1. Cài đặt Expo Go trên điện thoại
2. Quét QR code từ terminal
3. Ứng dụng sẽ mở trên điện thoại

## 📱 Hướng dẫn sử dụng

### 1. Màn hình chính

- **📷 Chụp ảnh**: Mở camera để chụp ảnh mới
- **🖼️ Thư viện ảnh**: Xem tất cả ảnh đã chụp

### 2. Chụp ảnh

- Nhấn nút tròn để chụp ảnh
- Nhập ghi chú cho ảnh
- Nhấn "Lưu" để lưu ảnh và ghi chú

### 3. Thư viện ảnh

- Xem tất cả ảnh đã chụp
- **Tap** vào ảnh để chỉnh sửa ghi chú
- **Long press** để xóa ảnh
- **📤** để chia sẻ ảnh
- **🗑️** để xóa ảnh

## 🛠️ Công nghệ sử dụng

- **React Native**: Framework chính
- **Expo**: Platform phát triển
- **expo-camera**: Chụp ảnh
- **expo-file-system**: Quản lý file
- **expo-media-library**: Lưu vào thư viện ảnh
- **expo-sharing**: Chia sẻ ảnh
- **@react-native-async-storage/async-storage**: Lưu trữ dữ liệu

## 📁 Cấu trúc dự án

```
Camera_Notes_ReactNative/
├── components/
│   ├── CameraScreen.js      # Màn hình chụp ảnh
│   └── GalleryScreen.js     # Màn hình thư viện
├── App.js                   # Component chính
├── package.json             # Dependencies
└── README.md               # Hướng dẫn
```

## 🎯 Tính năng kỹ thuật

### Quản lý quyền

- Tự động xin quyền camera khi khởi động
- Xin quyền media library để lưu ảnh
- Hiển thị cảnh báo nếu không có quyền

### Lưu trữ dữ liệu

- Sử dụng AsyncStorage để lưu metadata
- Cấu trúc dữ liệu:

```javascript
{
  id: "timestamp",
  path: "file_path",
  caption: "user_caption",
  timestamp: 1234567890,
  originalUri: "camera_uri"
}
```

### Xử lý ảnh

- Lưu ảnh vào thư mục documents của app
- Copy ảnh từ camera cache sang storage vĩnh viễn
- Tự động tạo tên file duy nhất

## 🐛 Xử lý lỗi

- Kiểm tra quyền trước khi sử dụng camera
- Xử lý lỗi khi lưu/đọc dữ liệu
- Hiển thị thông báo lỗi thân thiện
- Fallback khi không có quyền media library

## 📊 Ghi chú triển khai

- App chạy trên cả Mobile (Expo Go) và Web (camera qua WebRTC).
- Preview camera trên Web hỗ trợ hiệu ứng gương; ảnh chụp có thể bật/tắt mirror tùy yêu cầu.
- Gallery Web hiển thị dạng lưới, có thể chỉnh số cột linh hoạt (mặc định 6 cột).

## 🔮 Tính năng có thể mở rộng

- [ ] Tìm kiếm ảnh theo caption
- [ ] Phân loại ảnh theo thẻ
- [ ] Backup/restore dữ liệu
- [ ] Chỉnh sửa ảnh cơ bản
- [ ] Chụp video với ghi chú
- [ ] Đồng bộ với cloud storage

## 👨‍💻 Tác giả

Dự án được sự hỗ trợ của AI Coding Assistant.

## 📄 License

MIT License - Xem file LICENSE để biết thêm chi tiết.
