// Friend list data functions (UC #9 FriendList)
// Author: Thanh Huynh
//
// Searching and listing friends go through database functions
// (search_profiles, get_friends) so the app never reads other users' emails
// or private profile fields.

import { supabase } from '@/lib/supabase';
import { currentUserId } from '@/lib/wishlist';

export type Friend = {
  friendship_id: number;
  friend_id: string;
  full_name: string | null;
  username: string | null;
  status: 'pending' | 'accepted';
  /** true when the other person sent the request to me */
  incoming: boolean;
  /** true when we are friends and they share their wishlist */
  wishlist_visible: boolean;
};

export type ProfileResult = {
  id: string;
  full_name: string | null;
  username: string | null;
};

const DUPLICATE = '23505';

export function displayName(p: { full_name: string | null; username: string | null }): string {
  return p.full_name?.trim() || p.username || 'GiftGiver user';
}

/** Accepted friends plus pending requests, sent and received. */
export async function getFriends(): Promise<Friend[]> {
  await currentUserId(); // throws if not signed in
  const { data, error } = await supabase.rpc('get_friends');
  if (error) throw new Error('Could not load your friends. Please try again.');
  return (data ?? []) as Friend[];
}

/** Find people by name or username (at least 2 characters). */
export async function searchProfiles(query: string): Promise<ProfileResult[]> {
  if (query.trim().length < 2) return [];
  const { data, error } = await supabase.rpc('search_profiles', { query });
  if (error) throw new Error('Search failed. Please try again.');
  return (data ?? []) as ProfileResult[];
}

export async function sendFriendRequest(
  friendId: string,
): Promise<'sent' | 'already_exists'> {
  const userId = await currentUserId();

  const { error } = await supabase
    .from('friendships')
    .insert({ requester_id: userId, addressee_id: friendId });

  if (error) {
    if (error.code === DUPLICATE) return 'already_exists';
    throw new Error('Could not send the friend request. Please try again.');
  }
  return 'sent';
}

/** Accept a request someone sent to me. */
export async function acceptFriendRequest(friendshipId: number): Promise<void> {
  const { error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId);
  if (error) throw new Error('Could not accept the request. Please try again.');
}

/** Decline a request, cancel one I sent, or remove a friend. */
export async function removeFriendship(friendshipId: number): Promise<void> {
  const { error } = await supabase.from('friendships').delete().eq('id', friendshipId);
  if (error) throw new Error('Could not update your friend list. Please try again.');
}
