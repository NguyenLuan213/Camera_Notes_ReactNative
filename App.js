import React, { useState, useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { Camera } from "expo-camera";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import components based on platform
import CameraScreen from "./components/CameraScreen";
import GalleryScreen from "./components/GalleryScreen";
import WebCameraScreen from "./components/WebCameraScreen";
import WebGalleryScreen from "./components/WebGalleryScreen";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState("home");
  const [cameraPermission, setCameraPermission] = useState(null);
  const [mediaPermission, setMediaPermission] = useState(null);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status: cameraStatus } =
      await Camera.requestCameraPermissionsAsync();
    const { status: mediaStatus } =
      await MediaLibrary.requestPermissionsAsync();

    setCameraPermission(cameraStatus === "granted");
    setMediaPermission(mediaStatus === "granted");
  };

  const renderHomeScreen = () => (
    <View style={styles.container}>
      <Text style={styles.title}>📸 Camera Notes</Text>
      <Text style={styles.subtitle}>Chụp ảnh và thêm ghi chú</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cameraButton]}
          onPress={() => setCurrentScreen("camera")}
          disabled={!cameraPermission}>
          <Text style={styles.buttonText}>📷 Chụp ảnh</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.galleryButton]}
          onPress={() => setCurrentScreen("gallery")}>
          <Text style={styles.buttonText}>🖼️ Thư viện ảnh</Text>
        </TouchableOpacity>
      </View>

      {!cameraPermission && (
        <Text style={styles.warningText}>
          ⚠️ Cần cấp quyền camera để sử dụng tính năng chụp ảnh
        </Text>
      )}

      <StatusBar style="auto" />
    </View>
  );

  if (currentScreen === "camera") {
    return Platform.OS === "web" ? (
      <WebCameraScreen
        onBack={() => setCurrentScreen("home")}
        mediaPermission={mediaPermission}
      />
    ) : (
      <CameraScreen
        onBack={() => setCurrentScreen("home")}
        mediaPermission={mediaPermission}
      />
    );
  }

  if (currentScreen === "gallery") {
    return Platform.OS === "web" ? (
      <WebGalleryScreen
        onBack={() => setCurrentScreen("home")}
        mediaPermission={mediaPermission}
      />
    ) : (
      <GalleryScreen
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
  warningText: {
    color: "#FF9800",
    fontSize: 14,
    textAlign: "center",
    marginTop: 20,
    paddingHorizontal: 20,
  },
});
