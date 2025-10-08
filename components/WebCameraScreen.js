import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  Image,
  SafeAreaView,
} from "react-native";
import * as FileSystem from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function WebCameraScreen({ onBack, mediaPermission }) {
  const [capturedImage, setCapturedImage] = useState(null);
  const [caption, setCaption] = useState("");
  const [showCaptionModal, setShowCaptionModal] = useState(false);
  const [stream, setStream] = useState(null);
  const [hasPermission, setHasPermission] = useState(null);
  const [videoAspectRatio, setVideoAspectRatio] = useState(16 / 9);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    requestCameraPermission();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const requestCameraPermission = async () => {
    try {
      // Kiểm tra xem browser có hỗ trợ getUserMedia không
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.log("getUserMedia not supported");
        setHasPermission(false);
        return;
      }

      console.log("Requesting camera permission...");

      // Thử với cấu hình cơ bản trước để tránh OverconstrainedError
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment", // Camera sau
        },
        audio: false,
      });

      console.log("Camera permission granted");
      setStream(mediaStream);
      setHasPermission(true);

      // Đợi một chút để video element sẵn sàng
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            console.log("Video loaded successfully");
          };
        }
      }, 100);
    } catch (error) {
      console.log("Camera permission denied:", error);
      setHasPermission(false);

      // Hiển thị thông báo lỗi chi tiết
      if (error.name === "NotAllowedError") {
        Alert.alert(
          "Lỗi",
          "Bạn đã từ chối quyền truy cập camera. Vui lòng cho phép camera để sử dụng tính năng này."
        );
      } else if (error.name === "NotFoundError") {
        Alert.alert("Lỗi", "Không tìm thấy camera trên thiết bị này.");
      } else if (error.name === "NotSupportedError") {
        Alert.alert("Lỗi", "Trình duyệt này không hỗ trợ camera.");
      } else {
        Alert.alert("Lỗi", "Không thể truy cập camera: " + error.message);
      }
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target.result);
        setShowCaptionModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const savePhotoWithCaption = async () => {
    if (!capturedImage) return;

    try {
      // Tạo tên file duy nhất
      const timestamp = new Date().getTime();
      const fileName = `photo_${timestamp}.jpg`;

      // Lưu metadata vào AsyncStorage
      const photoData = {
        id: timestamp.toString(),
        path: capturedImage, // Trên web, lưu base64
        caption: caption.trim(),
        timestamp: timestamp,
        originalUri: capturedImage,
      };

      const existingPhotos = await AsyncStorage.getItem("photos");
      const photos = existingPhotos ? JSON.parse(existingPhotos) : [];
      photos.push(photoData);
      await AsyncStorage.setItem("photos", JSON.stringify(photos));

      Alert.alert("Thành công", "Ảnh đã được lưu với ghi chú!");
      setShowCaptionModal(false);
      setCapturedImage(null);
      setCaption("");
    } catch (error) {
      Alert.alert("Lỗi", "Không thể lưu ảnh: " + error.message);
    }
  };

  const takePicture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      // Kích thước gốc của video
      const videoWidth = video.videoWidth;
      const videoHeight = video.videoHeight;

      canvas.width = videoWidth;
      canvas.height = videoHeight;

      // Vẽ khung hình video với hiệu ứng gương (lật ngang) để khớp preview
      context.save();
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, videoWidth, videoHeight);
      context.restore();

      const imageDataUrl = canvas.toDataURL("image/jpeg", 0.9);
      setCapturedImage(imageDataUrl);
      setShowCaptionModal(true);

      console.log(
        `Captured image: ${videoWidth}x${videoHeight} (mirrored to match preview)`
      );
    }
  };

  const switchCamera = async () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode:
            stream?.getVideoTracks()[0]?.getSettings().facingMode ===
            "environment"
              ? "user"
              : "environment",
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.log("Error switching camera:", error);
    }
  };

  const cancelPhoto = () => {
    setCapturedImage(null);
    setCaption("");
    setShowCaptionModal(false);
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Đang xin quyền camera...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Không có quyền truy cập camera</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={requestCameraPermission}>
          <Text style={styles.buttonText}>Thử lại</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onBack}>
          <Text style={styles.buttonText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraContainer}>
        <View style={styles.topControls}>
          <TouchableOpacity style={styles.controlButton} onPress={onBack}>
            <Text style={styles.controlButtonText}>← Quay lại</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.flipButton} onPress={switchCamera}>
            <Text style={styles.controlButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cameraView}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            style={{ ...styles.video, transform: "scaleX(-1)" }}
            onLoadedMetadata={() => {
              const vw = videoRef.current?.videoWidth || 16;
              const vh = videoRef.current?.videoHeight || 9;
              setVideoAspectRatio(vw / vh);
              console.log(
                `Video dimensions: ${videoRef.current?.videoWidth}x${videoRef.current?.videoHeight}`
              );
            }}
          />
          <canvas ref={canvasRef} style={{ display: "none" }} />
        </View>

        <View style={styles.bottomControls}>
          <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => fileInputRef.current?.click()}>
            <Text style={styles.selectButtonText}>📁 Chọn từ máy tính</Text>
          </TouchableOpacity>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFileSelect}
          />
        </View>
      </View>

      {/* Modal nhập caption */}
      <Modal
        visible={showCaptionModal}
        transparent={true}
        animationType="slide"
        onRequestClose={cancelPhoto}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Thêm ghi chú cho ảnh</Text>

            {capturedImage && (
              <Image
                source={{ uri: capturedImage }}
                style={styles.previewImage}
              />
            )}

            <TextInput
              style={styles.captionInput}
              placeholder="Nhập ghi chú cho ảnh..."
              value={caption}
              onChangeText={setCaption}
              multiline
              maxLength={200}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={cancelPhoto}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={savePhotoWithCaption}>
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f0f0",
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "space-between",
    alignItems: "center",
  },
  topControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
    paddingTop: 50,
  },
  bottomControls: {
    alignItems: "center",
    paddingBottom: 50,
    paddingHorizontal: 20,
  },
  controlButton: {
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 10,
    borderRadius: 20,
  },
  controlButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  // Size the preview nicely on desktop: centered, capped width, margins, rounded corners
  cameraView: {
    width: "95%",
    maxWidth: 1100,
    height: "55vh",
    marginTop: 24,
    marginBottom: 16,
    borderRadius: 20,
    overflow: "hidden",
  },
  video: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
    transform: [{ scaleX: -1 }], // mirror preview like a selfie
  },
  placeholderText: {
    fontSize: 80,
    marginBottom: 20,
  },
  placeholderTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  placeholderSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  selectButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  selectButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  instructionText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    backgroundColor: "#FFF3E0",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFB74D",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    width: "90%",
    height: "90%",
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  previewImage: {
    width: "100%",
    height: "60%",
    borderRadius: 10,
    marginBottom: 20,
    resizeMode: "contain",
  },
  captionInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    textAlignVertical: "top",
    minHeight: 80,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  cancelButton: {
    backgroundColor: "#f44336",
    padding: 15,
    borderRadius: 10,
    flex: 0.4,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  saveButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 10,
    flex: 0.4,
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#4CAF50",
    marginBottom: 20,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#4CAF50",
  },
  flipButton: {
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 10,
    borderRadius: 20,
  },
  secondaryButton: {
    backgroundColor: "#666",
    marginTop: 10,
  },
});
