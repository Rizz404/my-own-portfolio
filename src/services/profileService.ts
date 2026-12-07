import axiosClient from "@/api/axiosClient";
import type { SuccessResponse } from "@/types/api";
import type { Profile, ProfileMultipartRequest } from "@/types/profile";

const PROFILE_URL = "/profile";

export const profileService = {
  async getProfile() {
    const response = await axiosClient.get<SuccessResponse<Profile>>(PROFILE_URL);
    return response.data;
  },

  async updateProfile(request: ProfileMultipartRequest) {
    const formData = new FormData();
    formData.append(
      "data",
      new Blob([JSON.stringify(request.profileRequest)], { type: "application/json" }),
    );

    if (request.avatarFile) formData.append("avatarFile", request.avatarFile);
    if (request.cvFile) formData.append("cvFile", request.cvFile);
    request.galleryFiles?.forEach((file) => formData.append("galleryFiles", file));

    const response = await axiosClient.put<SuccessResponse<Profile>>(PROFILE_URL, formData);
    return response.data;
  },
};
