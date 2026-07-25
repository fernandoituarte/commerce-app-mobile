import React, { useEffect, useRef, useState } from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { OrgShell } from "@/shared/components/OrgShell";
import { Button, Input } from "@/shared/components/ui";
import { spacing, typography, useTheme } from "@/core/theme";
import { useCreateOrganization } from "@/features/organization/hooks/useOrganization";
import { orgProfileSchema } from "@/features/organization/validations";
import { OrgLogoUploader } from "@/features/organization/components/org-logo-uploader";
import { mediaService } from "@/features/media/api/media.service";
import { styles } from "../profile";
import { useRouter } from "expo-router";

type OrgProfileForm = z.infer<typeof orgProfileSchema>;

export default function OrgProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();

  const { mutate: createOrg, isPending } = useCreateOrganization();

  const [logoUrl, setLogoUrl] = useState("");
  const [logoKey, setLogoKey] = useState("");

  const logoKeyRef = useRef("");
  const savedKeyRef = useRef("");
  logoKeyRef.current = logoKey;

  // If the user abandons creation, delete any uploaded-but-never-submitted image.
  useEffect(() => {
    return () => {
      const k = logoKeyRef.current;
      if (k && k !== savedKeyRef.current) {
        mediaService.delete(k).catch(() => {});
      }
    };
  }, []);

  // No org exists yet—keep the URL in state for the create payload.
  // If the user picks a second image, the first intermediate upload is
  // deleted immediately since it was never tied to any org record.
  function handleLogoChange(url: string, key: string) {
    if (logoKey) mediaService.delete(logoKey).catch(() => {});
    setLogoUrl(url);
    setLogoKey(key);
  }

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<OrgProfileForm>({
    resolver: zodResolver(orgProfileSchema),
    defaultValues: {
      name: "",
      address: "",
      contactEmail: "",
      contactPhone: "",
    },
  });

  const orgName = watch("name");

  function onSubmit(values: OrgProfileForm) {
    createOrg(
      { ...values, ...(logoUrl ? { logoUrl } : {}) },
      {
        onSuccess: () => {
          savedKeyRef.current = logoKey;
          router.replace("/(organization)/profile");
        },
      },
    );
  }

  return (
    <OrgShell title={t("org.profile.title")} scrollable keyboard>
      {/* Logo section */}
      <View
        style={[
          styles.logoCard,
          {
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.border,
            width: theme.isTablet ? "80%" : "100%",
            alignSelf: theme.isTablet ? "center" : "flex-start",
          },
        ]}
      >
        <View style={[styles.logoRow]}>
          <OrgLogoUploader
            logoUrl={logoUrl}
            name={orgName}
            onLogoChange={handleLogoChange}
          />
          <View style={styles.logoMeta}>
            <Text style={[typography.h3, { color: theme.text }]}>
              {orgName}
            </Text>
            <Text style={[typography.bodySm, { color: theme.textMuted }]}>
              {t("org.profile.logoHint")}
            </Text>
          </View>
        </View>
      </View>

      {/* Info section */}
      <View
        style={[
          styles.section,
          {
            backgroundColor: theme.surfaceAlt,
            borderColor: theme.border,
            width: theme.isTablet ? "80%" : "100%",
            alignSelf: theme.isTablet ? "center" : "flex-start",
          },
        ]}
      >
        <Text
          style={[
            typography.caption,
            {
              color: theme.textMuted,
              letterSpacing: 0.5,
              marginBottom: spacing.md,
            },
          ]}
        >
          {t("org.profile.infoSection").toUpperCase()}
        </Text>
        <Controller
          control={control}
          name="name"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label={t("org.profile.name")}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.name?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="address"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label={t("org.profile.address")}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.address?.message}
              multiline
            />
          )}
        />
        <Controller
          control={control}
          name="contactEmail"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label={t("org.profile.contactEmail")}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.contactEmail?.message}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          )}
        />
        <Controller
          control={control}
          name="contactPhone"
          render={({ field: { value, onChange, onBlur } }) => (
            <Input
              label={t("org.profile.contactPhone")}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.contactPhone?.message}
              keyboardType="phone-pad"
            />
          )}
        />
      </View>

      <Button
        title={t("org.actions.save")}
        style={{
          marginTop: spacing.sm,
          width: theme.isTablet ? "80%" : "100%",
          alignSelf: theme.isTablet ? "center" : "flex-start",
        }}
        onPress={handleSubmit(onSubmit)}
        disabled={isPending}
      />
    </OrgShell>
  );
}
