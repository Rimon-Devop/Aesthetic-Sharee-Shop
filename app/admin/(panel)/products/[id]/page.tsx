import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";
import { removeProduct, saveProduct } from "../../../actions";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getProduct(Number(id));
  if (!p) notFound();
  return (
    <>
      <header className="adm-head">
        <div>
          <Link href="/admin/products" className="adm-crumb">
            ← Pieces
          </Link>
          <h1>{p.name}</h1>
        </div>
      </header>
      <ProductForm product={p} action={saveProduct.bind(null, p.id)} remove={removeProduct.bind(null, p.id)} />
    </>
  );
}
