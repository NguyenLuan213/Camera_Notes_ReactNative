import React, { useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View, Text, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import WebCameraScreen from "./components/WebCameraScreen";
import WebGalleryScreen from "./components/WebGalleryScreen";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState("home");
  const [cameraPermission, setCameraPermission] = useState(false);
  const [mediaPermission, setMediaPermission] = useState(false);

  useEffect(() => {
    // Trên web, chúng ta giả lập permissions
    setCameraPermission(true);
    setMediaPermission(true);
  }, []);

  const renderHomeScreen = () => (
    <View style={styles.container}>
      <Text style={styles.title}>📸 Camera Notes</Text>
      <Text style={styles.subtitle}>
        Chụp ảnh và thêm ghi chú (Web Version)
      </Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cameraButton]}
          onPress={() => setCurrentScreen("camera")}>
          <Text style={styles.buttonText}>📷 Chụp ảnh</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.galleryButton]}
          onPress={() => setCurrentScreen("gallery")}>
          <Text style={styles.buttonText}>🖼️ Thư viện ảnh</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.webNote}>
        💡 Phiên bản web có một số hạn chế về camera. Để sử dụng đầy đủ tính
        năng, hãy chạy trên mobile.
      </Text>

      <StatusBar style="auto" />
    </View>
  );

  if (currentScreen === "camera") {
    return (
      <WebCameraScreen
        onBack={() => setCurrentScreen("home")}
        mediaPermission={mediaPermission}
      />
    );
  }

  if (currentScreen === "gallery") {
    return (
      <WebGalleryScreen
        onBack={() => setCurrentScreen("home")}
        mediaPermission={mediaPermission}
      />
    );
  }

  return renderHomeScreen();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginBottom: 40,
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 300,
  },
  button: {
    padding: 20,
    borderRadius: 15,
    marginVertical: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cameraButton: {
    backgroundColor: "#4CAF50",
  },
  galleryButton: {
    backgroundColor: "#2196F3",
  },
  buttonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  webNote: {
    color: "#FF9800",
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
    paddingHorizontal: 20,
    backgroundColor: "#FFF3E0",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFB74D",
  },
});
