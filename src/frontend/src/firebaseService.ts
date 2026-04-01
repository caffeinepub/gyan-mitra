import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { db, storage } from "./firebase";

// ─── Types ────────────────────────────────────────────────────────────────────
export type MediaPost = {
  id: string;
  title: string;
  description: string;
  category: "gallery" | "notes" | "examPaper";
  postType: "photo" | "video" | "pdf" | "notes";
  fileUrl: string;
  storagePath: string;
  createdAt: number;
};

export type Advertisement = {
  id: string;
  title: string;
  imageUrl: string;
  storagePath: string;
  linkUrl: string;
  isActive: boolean;
  createdAt: number;
};

export type SocialLink = {
  id: string;
  linkType: "youtube" | "instagram";
  url: string;
  label: string;
};

export type AdminCredentials = {
  username: string;
  password: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function uploadFileWithProgress(
  path: string,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<{ downloadURL: string; storagePath: string }> {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file);
    task.on(
      "state_changed",
      (snapshot) => {
        const pct = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
        );
        onProgress?.(pct);
      },
      reject,
      async () => {
        const downloadURL = await getDownloadURL(task.snapshot.ref);
        resolve({ downloadURL, storagePath: path });
      },
    );
  });
}

// ─── Media Posts ──────────────────────────────────────────────────────────────
export async function getAllMediaPosts(): Promise<MediaPost[]> {
  const snap = await getDocs(collection(db, "mediaPosts"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MediaPost);
}

export async function createMediaPost(
  data: Omit<MediaPost, "id" | "createdAt" | "fileUrl" | "storagePath">,
  file: File,
  onProgress?: (pct: number) => void,
): Promise<void> {
  const path = `media/${Date.now()}_${file.name}`;
  const { downloadURL, storagePath } = await uploadFileWithProgress(
    path,
    file,
    onProgress,
  );
  await addDoc(collection(db, "mediaPosts"), {
    ...data,
    fileUrl: downloadURL,
    storagePath,
    createdAt: Date.now(),
  });
}

export async function deleteMediaPost(
  id: string,
  storagePath: string,
): Promise<void> {
  await deleteDoc(doc(db, "mediaPosts", id));
  if (storagePath) {
    try {
      await deleteObject(ref(storage, storagePath));
    } catch {
      // ignore storage deletion errors
    }
  }
}

// ─── Advertisements ───────────────────────────────────────────────────────────
export async function getActiveAdvertisements(): Promise<Advertisement[]> {
  const q = query(
    collection(db, "advertisements"),
    where("isActive", "==", true),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Advertisement);
}

export async function getAllAdvertisements(): Promise<Advertisement[]> {
  const snap = await getDocs(collection(db, "advertisements"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Advertisement);
}

export async function createAdvertisement(
  data: Omit<Advertisement, "id" | "createdAt" | "imageUrl" | "storagePath">,
  file?: File | null,
): Promise<void> {
  let imageUrl = "";
  let storagePath = "";
  if (file) {
    const path = `ads/${Date.now()}_${file.name}`;
    const result = await uploadFileWithProgress(path, file);
    imageUrl = result.downloadURL;
    storagePath = result.storagePath;
  }
  await addDoc(collection(db, "advertisements"), {
    ...data,
    imageUrl,
    storagePath,
    createdAt: Date.now(),
  });
}

export async function deleteAdvertisement(
  id: string,
  storagePath: string,
): Promise<void> {
  await deleteDoc(doc(db, "advertisements", id));
  if (storagePath) {
    try {
      await deleteObject(ref(storage, storagePath));
    } catch {
      // ignore
    }
  }
}

// ─── Social Links ─────────────────────────────────────────────────────────────
export async function getAllSocialLinks(): Promise<SocialLink[]> {
  const snap = await getDocs(collection(db, "socialLinks"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as SocialLink);
}

export async function addSocialLink(
  data: Omit<SocialLink, "id">,
): Promise<void> {
  await addDoc(collection(db, "socialLinks"), data);
}

export async function removeSocialLink(id: string): Promise<void> {
  await deleteDoc(doc(db, "socialLinks", id));
}

// ─── Admin Credentials ────────────────────────────────────────────────────────
export async function getAdminCredentials(): Promise<AdminCredentials> {
  const snap = await getDoc(doc(db, "adminConfig", "credentials"));
  if (snap.exists()) {
    return snap.data() as AdminCredentials;
  }
  return { username: "admin123", password: "123" };
}

export async function updateAdminCredentials(
  creds: AdminCredentials,
): Promise<void> {
  await setDoc(doc(db, "adminConfig", "credentials"), creds);
}
