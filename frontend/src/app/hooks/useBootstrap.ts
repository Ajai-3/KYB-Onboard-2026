import { API_ROUTES } from "@/app/api/apiRoutes";
import apiClient from "@/app/api/AxiosInstance";
import { logout, setAuth } from "@/app/redux/slices/authSlice";
import { store } from "@/app/redux/store";
import { useQuery } from "@tanstack/react-query";

export const useBootstrap = () => {
  return useQuery({
    queryKey: ["bootstrap"],
    queryFn: async () => {
      try {
        const res = await apiClient.post(API_ROUTES.AUTH_REFRESH);
        const data = res.data.data;

        if (data?.user && data?.accessToken) {
          store.dispatch(
            setAuth({ accessToken: data.accessToken, user: data.user }),
          );
        } else {
          store.dispatch(logout());
        }

        return data;
      } catch (error) {
        store.dispatch(logout());
        throw error;
      }
    },
    staleTime: 0,
    gcTime: 1000 * 60 * 60 * 24,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: "always",
  });
};
