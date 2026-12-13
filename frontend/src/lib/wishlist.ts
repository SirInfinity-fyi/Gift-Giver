// Wishlist data functions (UC #10 Manage Wishlist)
// Author: Thanh Huynh
//
// Every screen that touches the wishlist goes through these functions, so the
// Supabase queries live in one place. Row Level Security on wishlist_items
// makes sure a user can only change their own items.

import { supabase } from '@/lib/supabase';

export const CATEGORIES = ['Clothes', 'Accessories', 'Home', 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];

export type WishlistItem = {
  id: number;
  user_id: string;
  name: string;
  price: number | null;
  category: Category;
  store: string | null;
  image_url: string | null;
  product_url: string | null;
  note: string | null;
  created_at: string;
};

// What the app sends when saving a gift. user_id is filled in by the database.
export type NewWishlistItem = {
  name: string;
  price?: number | null;
  category?: Category;
  store?: string | null;
  image_url?: string | null;
  product_url?: string | null;
  note?: string | null;
};

export type Visibility = 'friends' | 'private';

// Postgres error code for a unique constraint (our "no duplicates" index).
const DUPLICATE = '23505';

export const NOT_SIGNED_IN = 'You need to be signed in to see this page.';

export async function currentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error(NOT_SIGNED_IN);
  return data.session.user.id;
}

/** Items on the signed-in user's own wishlist, newest first. */
export async function getMyWishlist(): Promise<WishlistItem[]> {
  const userId = await currentUserId();
  return getWishlistFor(userId);
}

/**
 * Items on any user's wishlist. For a friend this returns [] when they are
 * not friends or the list is private, because RLS hides the rows.
 * Use canViewWishlist() first to tell those cases apart from an empty list.
 */
export async function getWishlistFor(userId: string): Promise<WishlistItem[]> {
  const { data, error } = await supabase
    .from('wishlist_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error('Could not load the wishlist. Please try again.');
  return (data ?? []) as WishlistItem[];
}

export async function canViewWishlist(ownerId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('can_view_wishlist', { owner_id: ownerId });
  if (error) throw new Error('Could not check this wishlist. Please try again.');
  return data === true;
}

/**
 * Save a gift to the signed-in user's wishlist. Other screens (gift details,
 * AI recommendations, a friend's wishlist) call this from their save button.
 * Returns 'added' or 'already_saved' so the screen can show the right message.
 */
export async function addToWishlist(item: NewWishlistItem): Promise<'added' | 'already_saved'> {
  const name = item.name.trim();
  if (!name) throw new Error('A gift needs a name.');
  if (item.price != null && (Number.isNaN(item.price) || item.price < 0)) {
    throw new Error('Price must be 0 or more.');
  }
  if (item.note && item.note.length > 200) {
    throw new Error('Notes can be up to 200 characters.');
  }

  const { error } = await supabase.from('wishlist_items').insert({
    name,
    price: item.price ?? null,
    category: item.category ?? 'Other',
    store: item.store?.trim() || null,
    image_url: item.image_url ?? null,
    product_url: item.product_url ?? null,
    note: item.note?.trim() || null,
  });

  if (error) {
    if (error.code === DUPLICATE) return 'already_saved';
    throw new Error('Could not save this gift. Please try again.');
  }
  return 'added';
}

/** Change the note or category on one of the user's own items. */
export async function updateWishlistItem(
  id: number,
  changes: Pick<NewWishlistItem, 'note' | 'category'>,
): Promise<void> {
  if (changes.note && changes.note.length > 200) {
    throw new Error('Notes can be up to 200 characters.');
  }
  const { error } = await supabase
    .from('wishlist_items')
    .update({ note: changes.note?.trim() || null, category: changes.category })
    .eq('id', id);
  if (error) throw new Error('Could not update this gift. Please try again.');
}

export async function removeFromWishlist(id: number): Promise<void> {
  const { error } = await supabase.from('wishlist_items').delete().eq('id', id);
  if (error) throw new Error('Could not remove this gift. Please try again.');
}

/** Whether friends can see the signed-in user's wishlist. */
export async function getMyVisibility(): Promise<Visibility> {
  const userId = await currentUserId();
  const { data, error } = await supabase
    .from('profiles')
    .select('wishlist_visibility')
    .eq('id', userId)
    .single();
  if (error) throw new Error('Could not load your privacy setting.');
  return data.wishlist_visibility as Visibility;
}

export async function setMyVisibility(visibility: Visibility): Promise<void> {
  const userId = await currentUserId();
  const { error } = await supabase
    .from('profiles')
    .update({ wishlist_visibility: visibility })
    .eq('id', userId);
  if (error) throw new Error('Could not change your privacy setting.');
}

export function formatPrice(price: number | null): string {
  if (price == null) return 'Price unavailable';
  return `$${price.toFixed(2)}`;
}
