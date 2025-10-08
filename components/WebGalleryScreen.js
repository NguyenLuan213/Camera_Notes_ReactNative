import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Alert,
  Modal,
  TextInput,
  SafeAreaView,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width } = Dimensions.get("window");
const NUM_COLUMNS = 6;
const H_PADDING = 20; // content horizontal padding
const GAP = 10; // space between items in a row
const itemSize = Math.floor(
  (width - H_PADDING * 2 - GAP * (NUM_COLUMNS - 1)) / NUM_COLUMNS
);

export default function WebGalleryScreen({ onBack, mediaPermission }) {
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editCaption, setEditCaption] = useState("");

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const storedPhotos = await AsyncStorage.getItem("photos");
      if (storedPhotos) {
        const parsedPhotos = JSON.parse(storedPhotos);
        // Sắp xếp theo thời gian mới nhất
        setPhotos(parsedPhotos.sort((a, b) => b.timestamp - a.timestamp));
      }
    } catch (error) {
      alert("Lỗi", "Không thể tải ảnh: " + error.message);
    }
  };

  const deletePhoto = async (photoId) => {
    // Sử dụng confirm thay vì alert cho web
    const confirmed = window.confirm("Bạn có chắc muốn xóa ảnh này?");
    if (confirmed) {
      try {
        const updatedPhotos = photos.filter((photo) => photo.id !== photoId);
        await AsyncStorage.setItem("photos", JSON.stringify(updatedPhotos));
        setPhotos(updatedPhotos);
        alert("Thành công! Ảnh đã được xóa!");
        console.log(`Deleted photo with ID: ${photoId}`);
      } catch (error) {
        alert("Lỗi: Không thể xóa ảnh - " + error.message);
        console.error("Delete error:", error);
      }
    }
  };

  const editPhoto = (photo) => {
    setSelectedPhoto(photo);
    setEditCaption(photo.caption);
    setShowEditModal(true);
  };

  const saveEdit = async () => {
    if (!selectedPhoto) return;

    try {
      const updatedPhotos = photos.map((photo) =>
        photo.id === selectedPhoto.id
          ? { ...photo, caption: editCaption.trim() }
          : photo
      );

      await AsyncStorage.setItem("photos", JSON.stringify(updatedPhotos));
      setPhotos(updatedPhotos);
      setShowEditModal(false);
      setSelectedPhoto(null);
      setEditCaption("");
      alert("Thành công! Ghi chú đã được cập nhật!");
    } catch (error) {
      alert("Lỗi: Không thể cập nhật ghi chú - " + error.message);
    }
  };

  const downloadPhoto = (photo) => {
    try {
      const link = document.createElement("a");
      link.href = photo.path;
      link.download = `photo_${photo.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("Lỗi", "Không thể tải ảnh: " + error.message);
    }
  };

  const renderPhoto = ({ item }) => (
    <View style={styles.photoContainer}>
      <TouchableOpacity
        style={styles.photoItem}
        onPress={() => editPhoto(item)}
        onLongPress={() => deletePhoto(item.id)}>
        <Image source={{ uri: item.path }} style={styles.photoImage} />
        <View style={styles.photoOverlay}>
          <Text style={styles.captionText} numberOfLines={2}>
            {item.caption || "Không có ghi chú"}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.photoActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => downloadPhoto(item)}>
          <Text style={styles.actionButtonText}>💾</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => deletePhoto(item.id)}>
          <Text style={styles.actionButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>← Quay lại</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Thư viện ảnh (Web)</Text>
        <View style={styles.placeholder} />
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>📷</Text>
          <Text style={styles.emptyMessage}>Chưa có ảnh nào</Text>
          <Text style={styles.emptySubMessage}>
            Hãy chọn ảnh từ máy tính để test tính năng!
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={(item) => item.id}
          numColumns={NUM_COLUMNS}
          contentContainerStyle={[
            styles.photoList,
            { paddingHorizontal: H_PADDING },
          ]}
          columnWrapperStyle={{
            justifyContent: "flex-start",
            marginBottom: GAP,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modal chỉnh sửa caption */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Chỉnh sửa ghi chú</Text>

            {selectedPhoto && (
              <Image
                source={{ uri: selectedPhoto.path }}
                style={styles.modalImage}
              />
            )}

            <TextInput
              style={styles.captionInput}
              placeholder="Nhập ghi chú cho ảnh..."
              value={editCaption}
              onChangeText={setEditCaption}
              multiline
              maxLength={200}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowEditModal(false)}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={saveEdit}>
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
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  placeholder: {
    width: 60,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyMessage: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#666",
    marginBottom: 10,
  },
  emptySubMessage: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
  photoList: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  photoContainer: {
    width: itemSize,
    marginRight: GAP,
  },
  photoItem: {
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  photoImage: {
    width: "100%",
    height: itemSize,
    resizeMode: "cover",
  },
  photoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    padding: 10,
  },
  captionText: {
    color: "white",
    fontSize: 12,
    fontWeight: "500",
  },
  photoActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
  },
  actionButton: {
    backgroundColor: "#2196F3",
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    flex: 0.4,
    alignItems: "center",
  },
  actionButtonText: {
    color: "white",
    fontSize: 16,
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
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  modalImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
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
});
