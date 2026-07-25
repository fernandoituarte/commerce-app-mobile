import React, { useState } from "react";
import {
  ActivityIndicator,
  Image as RNImage,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTranslation } from "react-i18next";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { mediaService } from "@/features/media/api/media.service";
import {
  MAX_IMAGE_SIZE,
  ACCEPTED_IMAGE_MIME,
} from "../helpers/product.helpers";

interface ProductImageUploaderProps {
  imageUrl: string;
  onImageChange: (url: string, key: string) => void;
}

export function ProductImageUploader({
  imageUrl,
  onImageChange,
}: ProductImageUploaderProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handlePick = async () => {
    if (uploading) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.85,
    });
    if (result.canceled) return;

    const asset = result.assets[0];
    const mime = asset.mimeType ?? "";

    if (!ACCEPTED_IMAGE_MIME.includes(mime)) {
      setError(t("org.products.imageFormatError"));
      return;
    }

    if (!asset.fileSize || asset.fileSize > MAX_IMAGE_SIZE) {
      setError(t("org.products.imageSizeError"));
      return;
    }

    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", {
        uri: asset.uri,
        name: asset.fileName ?? `product_${Date.now()}.jpg`,
        type: mime,
      } as any);
      const uploaded = await mediaService.upload(fd);
      onImageChange(uploaded.url, uploaded.key);
    } catch {
      setError(t("org.products.imageUploadError"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <Pressable
        onPress={handlePick}
        disabled={uploading}
        style={[
          styles.frame,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {imageUrl ? (
          <>
            <RNImage
              source={{ uri: imageUrl }}
              style={styles.image}
              resizeMode="cover"
            />
            {/* Overlay con la acción de cambiar, encima de la imagen */}
            <View style={styles.overlay}>
              {uploading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <View style={styles.overlayPill}>
                  <Ionicons name="camera-outline" size={16} color="#fff" />
                  <Text style={[typography.caption, { color: "#fff" }]}>
                    {t("org.products.changeImage")}
                  </Text>
                </View>
              )}
            </View>
          </>
        ) : (
          <View style={styles.placeholderInner}>
            {uploading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <>
                <Ionicons
                  name="image-outline"
                  size={32}
                  color={theme.textMuted}
                />
                <Text style={[typography.caption, { color: theme.primary }]}>
                  {t("org.products.addImage")}
                </Text>
                <Text style={[typography.caption, { color: theme.textMuted }]}>
                  {t("org.products.imageHint")}
                </Text>
              </>
            )}
          </View>
        )}
      </Pressable>
      {error ? (
        <Text
          style={[
            typography.caption,
            { color: theme.danger, marginTop: spacing.xs, marginBottom: spacing.sm },
          ]}
        >
          {error}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 300,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  image: { width: "100%", height: "100%" },
  overlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  overlayPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  placeholderInner: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
});