import { useQuery } from "@tanstack/react-query";
import Api from "@/api/axios";
import { queryKeys } from "@/constants/query_keys";

export const useGetProductsByBrand = (uid:string) => {
    console.log(uid)
  return useQuery({
    queryKey: queryKeys.productsByBrand.all,
    queryFn: async () => {
      const { data } = await Api.post("/brand/products", {
        uid: Number(uid)
      });
      return data;
    },
  });
};
