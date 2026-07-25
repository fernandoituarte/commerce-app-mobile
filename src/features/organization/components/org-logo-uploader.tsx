import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTranslation } from "react-i18next";
import { radius, spacing, typography, useTheme } from "@/core/theme";
import { mediaService } from "@/features/media/api/media.service";
import { Avatar } from "@/shared/components/ui";
import {
  ACCEPTED_IMAGE_MIME,
  MAX_IMAGE_SIZE,
} from "@/features/products/product/helpers/product.helpers";

interface OrgLogoUploaderProps {
  logoUrl: string;
  name?: string;
  onLogoChange: (url: string, key: string) => void;
}

export function OrgLogoUploader({
  logoUrl,
  name,
  onLogoChange,
}: OrgLogoUploaderProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handlePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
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
        name: asset.fileName ?? `logo_${Date.now()}.jpg`,
        type: mime,
      } as any);
      const uploaded = await mediaService.upload(fd);
      onLogoChange(uploaded.url, uploaded.key);
    } catch {
      setError(t("org.products.imageUploadError"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <View style={styles.wrap}>
        <Avatar uri={logoUrl || undefined} name={name} size="xl" />
        <Pressable
          onPress={handlePick}
          disabled={uploading}
          style={({ pressed }) => [
            styles.cameraBtn,
            { backgroundColor: theme.primary, borderColor: theme.bg },
            pressed && !uploading && { opacity: 0.8 },
          ]}
          accessibilityRole="button"
          accessibilityLabel={t("org.profile.changeLogo")}
        >
          {uploading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="camera" size={14} color="#fff" />
          )}
        </Pressable>
      </View>
      {error ? (
        <Text
          style={[
            typography.caption,
            { color: theme.danger, marginTop: spacing.xs },
          ]}
        >
          {error}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 96,
    height: 96,
  },
  cameraBtn: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
