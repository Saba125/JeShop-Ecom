import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Api from "@/api/axios";
import { type CheckoutRequest ,type CheckoutResponse } from "@/types";
export const useCheckout = () => {
  return useMutation({
    mutationFn: async (
      data: CheckoutRequest
    ): Promise<CheckoutResponse> => {
      const response = await Api.post<CheckoutResponse>(
        "checkout",
        data
      );

      return response.data;
    },

    onSuccess: (data) => {
      window.location.href = data.checkoutUrl;
    },

    onError: () => {
      toast.error("შეკვეთის შექმნა ვერ მოხერხდა!");
    },
  });
};