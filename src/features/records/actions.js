'use server';

import {
  RecordActionError,
  ValidationRecordError,
  toActionErrorPayload,
} from './errors';
import {
  RECORD_PATHS,
  extractUploadedFile,
  getNextReleaseState,
  parseRequiredRecordFields,
  requireAuthenticatedUser,
  resolveAutoStatus,
  revalidateRecordPaths,
  uploadForm137File,
} from './utils';

export async function archiveStudentRecord(id) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();

    const { error } = await supabase
      .from('student_records')
      .update({
        status: 'Archived',
        last_updated_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      throw new RecordActionError(error.message, { code: 'ARCHIVE_FAILED' });
    }

    revalidateRecordPaths(RECORD_PATHS.mutations);
    return { success: true };
  } catch (err) {
    return toActionErrorPayload(err);
  }
}

export async function releaseStudentRecord(record, options = {}) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    const now = new Date().toISOString();
    const { nextCount, nextStatus, firstReleasedAt, lastReleasedAt } =
      getNextReleaseState(record, now);

    const { error: updateError } = await supabase
      .from('student_records')
      .update({
        status: nextStatus,
        release_count: nextCount,
        first_released_at: firstReleasedAt,
        last_released_at: lastReleasedAt,
        last_updated_by: user.id,
        updated_at: now,
      })
      .eq('id', record.id);

    if (updateError) {
      throw new RecordActionError(updateError.message, { code: 'RELEASE_FAILED' });
    }

    const { error: logError } = await supabase.from('released_logs').insert({
      student_id: record.id,
      student_name: record.full_name,
      action_type: nextStatus,
      release_sequence: nextCount,
      recipient_school: options?.recipientSchool || null,
      remarks: options?.remarks || null,
      released_by: user.id,
      released_at: now,
    });

    if (logError) {
      throw new RecordActionError(logError.message, { code: 'RELEASE_LOG_FAILED' });
    }

    revalidateRecordPaths(RECORD_PATHS.all);
    return { success: true, releaseCount: nextCount, status: nextStatus };
  } catch (err) {
    return toActionErrorPayload(err);
  }
}

export async function deleteStudentRecord(id) {
  try {
    const { supabase } = await requireAuthenticatedUser();

    const { error } = await supabase
      .from('student_records')
      .delete()
      .eq('id', id);

    if (error) {
      throw new RecordActionError(error.message, { code: 'DELETE_FAILED' });
    }

    revalidateRecordPaths(RECORD_PATHS.mutations);
    return { success: true };
  } catch (err) {
    return toActionErrorPayload(err);
  }
}

export async function createStudentRecord(formData) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();
    const { full_name, sy_graduated } = parseRequiredRecordFields(formData);
    const file = extractUploadedFile(formData);

    let form_137_url = null;
    let uploaded_at = null;

    if (file) {
      const upload = await uploadForm137File(supabase, user.id, file);
      form_137_url = upload.url;
      uploaded_at = upload.uploadedAt;
    }

    const { error } = await supabase.from('student_records').insert({
      full_name,
      sy_graduated,
      status: resolveAutoStatus({ hasFile: Boolean(file) }),
      form_137_url,
      uploaded_at,
      last_updated_by: user.id,
    });

    if (error) {
      throw new RecordActionError(error.message, { code: 'CREATE_FAILED' });
    }

    revalidateRecordPaths(RECORD_PATHS.listAndDashboard);
    return { success: true };
  } catch (err) {
    return toActionErrorPayload(err);
  }
}

export async function updateStudentRecord(formData) {
  try {
    const { supabase, user } = await requireAuthenticatedUser();

    const id = String(formData.get('id') || '').trim();
    if (!id) {
      throw new ValidationRecordError('Missing record ID.');
    }

    const { full_name, sy_graduated } = parseRequiredRecordFields(formData);
    const currentStatus = String(formData.get('current_status') || 'Pending').trim();
    const existingUrl =
      String(formData.get('existing_form_137_url') || '').trim() || null;
    const file = extractUploadedFile(formData);

    const updates = {
      full_name,
      sy_graduated,
      status: resolveAutoStatus({
        currentStatus,
        hasFile: Boolean(file || existingUrl),
      }),
      last_updated_by: user.id,
      updated_at: new Date().toISOString(),
    };

    if (file) {
      const upload = await uploadForm137File(supabase, user.id, file);
      updates.form_137_url = upload.url;
      updates.uploaded_at = upload.uploadedAt;
    } else if (existingUrl) {
      updates.form_137_url = existingUrl;
    }

    const { error } = await supabase
      .from('student_records')
      .update(updates)
      .eq('id', id);

    if (error) {
      throw new RecordActionError(error.message, { code: 'UPDATE_FAILED' });
    }

    revalidateRecordPaths(RECORD_PATHS.all);
    return { success: true };
  } catch (err) {
    return toActionErrorPayload(err);
  }
}

export async function restoreStudentRecord(id) {
  try {
    if (!id) {
      throw new ValidationRecordError('Missing record ID.');
    }

    const { supabase, user } = await requireAuthenticatedUser();
    const now = new Date().toISOString();

    const { error } = await supabase
      .from('student_records')
      .update({
        status: 'Verified',
        last_updated_by: user.id,
        updated_at: now,
      })
      .eq('id', id);

    if (error) {
      throw new RecordActionError(error.message, { code: 'RESTORE_FAILED' });
    }

    revalidateRecordPaths(RECORD_PATHS.mutations);
    return { success: true };
  } catch (err) {
    return toActionErrorPayload(err);
  }
}
