import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface MediaPostInput {
    postType: PostType;
    title: string;
    description: string;
    category: Category;
    fileReference: ExternalBlob;
}
export interface SocialLink {
    id: bigint;
    url: string;
    title: string;
    linkType: LinkType;
}
export interface AdvertisementInput {
    title: string;
    linkUrl: string;
    imageReference: ExternalBlob;
    isActive: boolean;
}
export interface Advertisement {
    id: bigint;
    title: string;
    linkUrl: string;
    imageReference: ExternalBlob;
    isActive: boolean;
}
export interface MediaPost {
    id: bigint;
    postType: PostType;
    title: string;
    description: string;
    timestamp: bigint;
    category: Category;
    fileReference: ExternalBlob;
}
export interface SocialLinkInput {
    url: string;
    title: string;
    linkType: LinkType;
}
export interface UserProfile {
    name: string;
}
export enum Category {
    notes = "notes",
    examPaper = "examPaper",
    gallery = "gallery"
}
export enum LinkType {
    instagram = "instagram",
    youtube = "youtube"
}
export enum PostType {
    pdf = "pdf",
    video = "video",
    notes = "notes",
    photo = "photo"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addSocialLink(link: SocialLinkInput): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createAdvertisement(ad: AdvertisementInput): Promise<bigint>;
    createMediaPost(post: MediaPostInput): Promise<bigint>;
    deleteAdvertisement(id: bigint): Promise<void>;
    getActiveAdvertisements(): Promise<Array<Advertisement>>;
    getAllMediaPosts(): Promise<Array<MediaPost>>;
    getAllSocialLinks(): Promise<Array<SocialLink>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMediaPost(id: bigint): Promise<MediaPost | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeSocialLink(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateAdvertisement(id: bigint, ad: AdvertisementInput): Promise<void>;
}
