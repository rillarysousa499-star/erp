import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { z } from 'zod';

const saleItemSchema = z.object({
  id: z.string(), // product id
  quantity: z.number().int().min(1),
  price: z.number(),
});

const saleSchema = z.object({
  items: z.array(saleItemSchema),
  total: z.number(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, total } = saleSchema.parse(body);

    // 1. Create Sale entry
    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert([{ total_amount: total }])
      .select()
      .single();

    if (saleError) throw saleError;

    // 2. Create Sale Items and Update Stock
    for (const item of items) {
      // Record item
      const { error: itemError } = await supabase
        .from('sale_items')
        .insert([{
          sale_id: sale.id,
          product_id: item.id,
          quantity: item.quantity,
          price_at_sale: item.price
        }]);

      if (itemError) throw itemError;

      // Update Stock (Decrement)
      // Note: In production, use an RPC function for atomic updates
      const { data: pData, error: pError } = await supabase
        .from('products')
        .select('stock')
        .eq('id', item.id)
        .single();
      
      if (pError) throw pError;

      const { error: updateError } = await supabase
        .from('products')
        .update({ stock: pData.stock - item.quantity })
        .eq('id', item.id);

      if (updateError) throw updateError;
    }

    return NextResponse.json({ message: 'Venda realizada com sucesso', saleId: sale.id });
  } catch (err: any) {
    console.error('Sale Error:', err);
    return NextResponse.json({ error: err.message || 'Erro ao processar venda' }, { status: 500 });
  }
}
