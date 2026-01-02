'use server';

import { getCurrentUser } from '../../lib/getCurrentUser';
import { getPrismaClient } from '../../lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {z} from 'zod';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  price: z.number().min(0, 'Price is required'),
  quantity: z.number().min(0, 'Quantity is required'),
  sku: z.string().optional(),
  lowStockAt: z.coerce.number().int().min(0).optional(),
});

export async function deleteProduct(formData) {
  const prisma = getPrismaClient();

  const id = String(formData.get('id') || '');
  if (!id) return;

  const user = await getCurrentUser();

  await prisma.product.deleteMany({
    where: {
      id,
      userId: user.id,
    },
  });

  redirect('/inventory');
}


export async function createProduct(formData) {
  const prisma = getPrismaClient();
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const parsed = productSchema.safeParse({
    name: formData.get('name'),
    price: Number(formData.get('price')),
    quantity: Number(formData.get('quantity')),
    sku: formData.get('sku') || undefined,
    lowStockAt: formData.get('lowStockAt')
      ? Number(formData.get('lowStockAt'))
      : undefined,
  });

  if (!parsed.success) {
    console.error(parsed.error.flatten());
    throw new Error('Validation failed');
  }

  try {
    await prisma.product.create({
      data: {
        name: parsed.data.name,
        price: parsed.data.price,
        quantity: parsed.data.quantity,
        sku: parsed.data.sku || null,
        lowStockAt: parsed.data.lowStockAt,
        userId: user.id,
      },
    });

    revalidatePath('/inventory');
    redirect('/inventory');
  } catch (error) {
    console.error('Prisma create failed:', error);
    throw error;
  }
}

export async function updateProduct(formData) {
  const prisma = getPrismaClient();

  const id = String(formData.get('id') || '');
  if (!id) return;

  const user = await getCurrentUser();
  const name = formData.get('name');
  const price = formData.get('price');
  const quantity = formData.get('quantity');
  const sku = formData.get('sku');
  const lowStockAt = formData.get('lowStockAt');

  if (!name || !price || !quantity) {
    return;
  }

  await prisma.product.update({
    where: {
      id,
    },
    data: {
      name,
      price,
      quantity,
      userId: user.id,
      sku,
      lowStockAt,
    },
  });
} 