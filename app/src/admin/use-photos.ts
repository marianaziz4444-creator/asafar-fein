'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Photo } from '@/domain/hotel';
import { supabase } from './client';

export const BUCKET = 'hotel-photos';

export interface PhotoRow {
  id: string;
  path: string;
  alt: string;
  credit: string | null;
  rights_holder: string;
  rights_source: string;
  rights_on: string;
  status: 'pending' | 'approved';
  position: number;
}

export interface HotelPhotos {
  rows?: PhotoRow[];
  /** Addresses that work only in this tab: the files are private. */
  files: Record<string, string>;
  failed?: unknown;
  /** Goes up with every reload. */
  version: number;
  approved: Photo[];
  reload: () => Promise<void>;
}

async function read(hotel: string, known: Record<string, string>) {
  const db = supabase()!;
  const { data, error } = await db
    .from('hotel_photos')
    .select('id, path, alt, credit, rights_holder, rights_source, rights_on, status, position')
    .eq('hotel_id', hotel)
    .neq('status', 'withdrawn')
    .order('position')
    .order('created_at');
  if (error) throw error;
  const rows = data as PhotoRow[];
  const files = await Promise.all(
    rows.map(async ({ path }) => {
      if (known[path]) return [path, known[path]];
      const file = await db.storage.from(BUCKET).download(path);
      return [path, file.data ? URL.createObjectURL(file.data) : ''];
    }),
  );
  return { rows, files: Object.fromEntries(files) as Record<string, string> };
}

export function usePhotos(hotel?: string): HotelPhotos {
  const [state, setState] = useState<Omit<HotelPhotos, 'approved' | 'reload'>>({ files: {}, version: 0 });

  const reload = useCallback(async () => {
    if (!hotel) return;
    const next = await read(hotel, state.files);
    setState((old) => ({ ...next, version: old.version + 1 }));
  }, [hotel, state.files]);

  useEffect(() => {
    if (!hotel) return;
    let live = true;
    read(hotel, {}).then(
      (next) => live && setState({ ...next, version: 0 }),
      (failed) => live && setState({ files: {}, version: 0, failed }),
    );
    return () => {
      live = false;
    };
  }, [hotel]);

  const approved = (state.rows ?? [])
    .filter((row) => row.status === 'approved' && state.files[row.path])
    .map((row) => ({ src: state.files[row.path]!, small: state.files[row.path]!, alt: row.alt, credit: row.credit ?? undefined }));
  return { ...state, approved, reload };
}
