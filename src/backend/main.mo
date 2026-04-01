import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";


// Apply migration for persistent data changes

actor {
  // Mixin for storage and authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile Type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Type definitions
  type MediaPost = {
    id : Nat;
    title : Text;
    description : Text;
    postType : PostType;
    fileReference : Storage.ExternalBlob;
    category : Category;
    timestamp : Int;
  };

  type PostType = { #photo; #video; #pdf; #notes };
  type Category = { #gallery; #notes; #examPaper };

  type SocialLink = {
    id : Nat;
    title : Text;
    url : Text;
    linkType : LinkType;
  };

  type LinkType = { #youtube; #instagram };

  type Advertisement = {
    id : Nat;
    title : Text;
    imageReference : Storage.ExternalBlob;
    linkUrl : Text;
    isActive : Bool;
  };

  var nextMediaId = 1;
  var nextSocialId = 1;
  var nextAdId = 1;

  let mediaPosts = Map.empty<Nat, MediaPost>();
  let socialLinks = Map.empty<Nat, SocialLink>();
  let advertisements = Map.empty<Nat, Advertisement>();

  // Media Post functions
  public shared ({ caller }) func createMediaPost(post : MediaPostInput) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create media posts");
    };
    let id = nextMediaId;
    let mediaPost : MediaPost = {
      id;
      title = post.title;
      description = post.description;
      postType = post.postType;
      fileReference = post.fileReference;
      category = post.category;
      timestamp = Time.now();
    };
    mediaPosts.add(id, mediaPost);
    nextMediaId += 1;
    id;
  };

  type MediaPostInput = {
    title : Text;
    description : Text;
    postType : PostType;
    fileReference : Storage.ExternalBlob;
    category : Category;
  };

  public query ({ caller }) func getMediaPost(id : Nat) : async ?MediaPost {
    mediaPosts.get(id);
  };

  public query ({ caller }) func getAllMediaPosts() : async [MediaPost] {
    mediaPosts.values().toArray();
  };

  // Social Link functions
  public shared ({ caller }) func addSocialLink(link : SocialLinkInput) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add social links");
    };
    let id = nextSocialId;
    let socialLink : SocialLink = {
      id;
      title = link.title;
      url = link.url;
      linkType = link.linkType;
    };
    socialLinks.add(id, socialLink);
    nextSocialId += 1;
    id;
  };

  type SocialLinkInput = {
    title : Text;
    url : Text;
    linkType : LinkType;
  };

  public shared ({ caller }) func removeSocialLink(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can remove social links");
    };

    switch (socialLinks.get(id)) {
      case (null) { Runtime.trap("Social link not found") };
      case (_) {};
    };

    socialLinks.remove(id);
  };

  public query ({ caller }) func getAllSocialLinks() : async [SocialLink] {
    socialLinks.values().toArray();
  };

  // Advertisement functions
  public shared ({ caller }) func createAdvertisement(ad : AdvertisementInput) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create advertisements");
    };
    let id = nextAdId;
    let advertisement : Advertisement = {
      id;
      title = ad.title;
      imageReference = ad.imageReference;
      linkUrl = ad.linkUrl;
      isActive = ad.isActive;
    };
    advertisements.add(id, advertisement);
    nextAdId += 1;
    id;
  };

  type AdvertisementInput = {
    title : Text;
    imageReference : Storage.ExternalBlob;
    linkUrl : Text;
    isActive : Bool;
  };

  public shared ({ caller }) func updateAdvertisement(id : Nat, ad : AdvertisementInput) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update advertisements");
    };

    switch (advertisements.get(id)) {
      case (null) { Runtime.trap("Advertisement not found") };
      case (_) {};
    };

    let updatedAd : Advertisement = {
      id;
      title = ad.title;
      imageReference = ad.imageReference;
      linkUrl = ad.linkUrl;
      isActive = ad.isActive;
    };
    advertisements.add(id, updatedAd);
  };

  public shared ({ caller }) func deleteAdvertisement(id : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete advertisements");
    };

    switch (advertisements.get(id)) {
      case (null) { Runtime.trap("Advertisement not found") };
      case (_) {};
    };

    advertisements.remove(id);
  };

  public query ({ caller }) func getActiveAdvertisements() : async [Advertisement] {
    advertisements.values().filter(func(ad) { ad.isActive }).toArray();
  };
};
