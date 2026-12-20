import { useGetProductsByBrand } from "@/api/brands/get_products";
import { useParams } from "react-router-dom";

const ProductsByBrandPage = () => {
        const params = useParams();
        console.log(params)
        const {data: productsByBrand} = useGetProductsByBrand(params.uid!)
        console.log(productsByBrand)
  return (
    <div>ProductsByBrandPage</div>
  )
}

export default ProductsByBrandPage