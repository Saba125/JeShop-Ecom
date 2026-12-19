import { useParams } from "react-router-dom";

const ProductsByBrandPage = () => {
        const params = useParams();
        console.log(params)
  return (
    <div>ProductsByBrandPage</div>
  )
}

export default ProductsByBrandPage