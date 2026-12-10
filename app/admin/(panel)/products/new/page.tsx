import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { saveProduct } from "../../../actions";

export default function NewProduct() {
  return (
    <>
      <header className="adm-head">
        <div>
          <Link href="/admin/products" className="adm-crumb">
            ← Pieces
          </Link>
          <h1>New piece</h1>
        </div>
      </header>
      <ProductForm action={saveProduct.bind(null, null)} />
    </>
  );
}
