import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as fb from "../firebaseService";
import type {
  AdminCredentials,
  Advertisement,
  MediaPost,
  SocialLink,
} from "../firebaseService";

export type { MediaPost, Advertisement, SocialLink, AdminCredentials };

export function useGetAllMediaPosts() {
  return useQuery<MediaPost[]>({
    queryKey: ["mediaPosts"],
    queryFn: fb.getAllMediaPosts,
  });
}

export function useGetActiveAdvertisements() {
  return useQuery<Advertisement[]>({
    queryKey: ["activeAds"],
    queryFn: fb.getActiveAdvertisements,
  });
}

export function useGetAllAdvertisements() {
  return useQuery<Advertisement[]>({
    queryKey: ["allAds"],
    queryFn: fb.getAllAdvertisements,
  });
}

export function useGetAllSocialLinks() {
  return useQuery<SocialLink[]>({
    queryKey: ["socialLinks"],
    queryFn: fb.getAllSocialLinks,
  });
}

export function useGetAdminCredentials() {
  return useQuery<AdminCredentials>({
    queryKey: ["adminCreds"],
    queryFn: fb.getAdminCredentials,
  });
}

export function useCreateMediaPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      data,
      file,
      onProgress,
    }: {
      data: Omit<MediaPost, "id" | "createdAt" | "fileUrl" | "storagePath">;
      file: File;
      onProgress?: (n: number) => void;
    }) => fb.createMediaPost(data, file, onProgress),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mediaPosts"] }),
  });
}

export function useCreateAdvertisement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      data,
      file,
    }: {
      data: Omit<
        Advertisement,
        "id" | "createdAt" | "imageUrl" | "storagePath"
      >;
      file?: File | null;
    }) => fb.createAdvertisement(data, file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activeAds"] });
      qc.invalidateQueries({ queryKey: ["allAds"] });
    },
  });
}

export function useDeleteAdvertisement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, storagePath }: { id: string; storagePath: string }) =>
      fb.deleteAdvertisement(id, storagePath),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["activeAds"] });
      qc.invalidateQueries({ queryKey: ["allAds"] });
    },
  });
}

export function useAddSocialLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<SocialLink, "id">) => fb.addSocialLink(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["socialLinks"] }),
  });
}

export function useRemoveSocialLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fb.removeSocialLink(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["socialLinks"] }),
  });
}

export function useUpdateAdminCredentials() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (creds: AdminCredentials) => fb.updateAdminCredentials(creds),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["adminCreds"] }),
  });
}
