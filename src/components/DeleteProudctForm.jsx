'use client';

import { deleteProduct } from '../lib/actions/products';
import { toast } from 'sonner';

export default function DeleteProductForm({ productId }) {
  return (
    <form
      action={async (formData) => {
        await deleteProduct(formData);
        toast.success('Product deleted successfully');
      }}
    >
      <input type="hidden" name="id" value={productId} />
      <button className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded-md cursor-pointer">
        Delete
      </button>
    </form>
  );
}
