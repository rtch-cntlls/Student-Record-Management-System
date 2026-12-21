import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  RecordActionError,
  UnauthorizedRecordError,
  ValidationRecordError,
} from './errors';

export const STORAGE_BUCKET = 'form137_files';
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_EXTENSIONS = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp']);

export const LOCKED_STATUSES = new Set([
  'Released',
  'First Release',
  'Second Release',
  'Archived',
]);

export const RECORD_PATHS = {
  all: ['/list', '/dashboard', '/release', '/archive'],
  listAndDashboard: ['/list', '/dashboard'],
  mutations: ['/list', '/dashboard', '/archive'],
};

export async function requireAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new UnauthorizedRecordError();
  }

  return { supabase, user };
}

export function revalidateRecordPaths(paths = RECORD_PATHS.listAndDashboard) {
  for (const path of paths) {
    revalidatePath(path);
  }
}

export function extractUploadedFile(formData, fieldName = 'form_137_file') {
  const file = formData.get(fieldName);
  if (file && typeof file !== 'string' && file.size > 0) {
    return file;
  }
  return null;
}

export function parseRequiredRecordFields(formData) {
  const full_name = String(formData.get('full_name') || '').trim();
  const sy_graduated = String(formData.get('sy_graduated') || '').trim();

  if (!full_name || !sy_graduated) {
    throw new ValidationRecordError('Student name and school year are required.');
  }

  return { full_name, sy_graduated };
}

export function resolveAutoStatus({ currentStatus, hasFile }) {
  if (currentStatus && LOCKED_STATUSES.has(currentStatus)) {
    return currentStatus;
  }
  return hasFile ? 'Verified' : 'Pending';
}

export function getNextReleaseState(record, now = new Date().toISOString()) {
  const currentCount = Number(record?.release_count || 0);
  const nextCount = currentCount + 1;
  const nextStatus = nextCount === 1 ? 'First Release' : 'Second Release';

  return {
    nextCount,
    nextStatus,
    firstReleasedAt: record?.first_released_at || now,
    lastReleasedAt: now,
  };
}

export async function uploadForm137File(supabase, userId, file) {
  if (file.size > MAX_FILE_BYTES) {
    throw new ValidationRecordError('File must be 10 MB or smaller.');
  }

  const rawExt = file.name.split('.').pop()?.toLowerCase() || '';
  const ext = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : 'pdf';
  const filePath = `upload/${userId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadError) {
    throw new RecordActionError(uploadError.message, {
      code: 'STORAGE_UPLOAD_FAILED',
      status: 502,
      cause: uploadError,
    });
  }

  const { data: publicUrlData } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(filePath);

  return {
    url: publicUrlData.publicUrl,
    uploadedAt: new Date().toISOString(),
  };
}
