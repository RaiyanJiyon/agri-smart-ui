'use client';

import { useEffect, useState } from 'react';
import { ImageUp, Trash2, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/shared/api/api-error';
import { cardClass } from '@/features/shared/shared';
import {
  useCurrentProfile,
  useRemoveCurrentAvatar,
  useUploadCurrentAvatar,
} from './queries';

const acceptedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageSize = 5 * 1024 * 1024;

export function ProfileAvatarEditor() {
  const profileQuery = useCurrentProfile();
  const uploadAvatar = useUploadCurrentAvatar();
  const removeAvatar = useRemoveCurrentAvatar();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function selectFile(file?: File) {
    if (!file) return;
    uploadAvatar.reset();
    removeAvatar.reset();
    if (!acceptedImageTypes.includes(file.type)) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > maxImageSize) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError('Choose an image smaller than 5 MiB.');
      return;
    }

    setFileError('');
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function saveAvatar() {
    if (!selectedFile) return;
    try {
      await uploadAvatar.mutateAsync(selectedFile);
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError('');
    } catch {
      return;
    }
  }

  async function clearAvatar() {
    try {
      await removeAvatar.mutateAsync();
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError('');
    } catch {
      return;
    }
  }

  const avatarUrl = previewUrl ?? profileQuery.data?.avatar;
  const isBusy = uploadAvatar.isPending || removeAvatar.isPending;

  return (
    <section
      className={`${cardClass} mb-5 p-5 sm:p-7`}
      aria-labelledby="profile-avatar-title"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div
          role="img"
          aria-label={
            avatarUrl ? 'Profile photo preview' : 'No profile photo selected'
          }
          className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E7EBDA] text-[#68756B] ring-1 ring-[#D4DAC8]"
          style={
            avatarUrl
              ? {
                  backgroundImage: `url("${avatarUrl}")`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : undefined
          }
        >
          {!avatarUrl && <UserRound className="size-8" aria-hidden="true" />}
        </div>

        <div className="min-w-0 flex-1">
          <h2
            id="profile-avatar-title"
            className="font-semibold text-[#132A1D]"
          >
            Profile photo
          </h2>
          <p className="mt-1 text-sm text-[#68756B]">
            JPEG, PNG, or WebP · up to 5 MiB
          </p>
          {selectedFile && (
            <p className="mt-1 truncate text-xs text-[#68756B]">
              Selected: {selectedFile.name}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <label
              className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#132A1D] px-4 text-sm font-medium text-[#FDFDF8] transition-colors hover:bg-[#1F3527] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#21633A] ${isBusy ? 'pointer-events-none opacity-60' : ''}`}
            >
              <ImageUp className="size-4" aria-hidden="true" />
              Choose photo
              <input
                type="file"
                accept={acceptedImageTypes.join(',')}
                className="sr-only"
                disabled={isBusy}
                onChange={(event) => {
                  selectFile(event.currentTarget.files?.[0]);
                  event.currentTarget.value = '';
                }}
                aria-label="Choose profile photo"
              />
            </label>
            {selectedFile && (
              <Button
                type="button"
                onClick={() => void saveAvatar()}
                disabled={isBusy}
                className="h-10 rounded-full bg-[#21633A] px-4 text-[#FDFDF8] hover:bg-[#1F3527]"
              >
                {uploadAvatar.isPending ? 'Uploading…' : 'Upload photo'}
              </Button>
            )}
            {profileQuery.data?.avatar && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void clearAvatar()}
                disabled={isBusy}
                className="h-10 rounded-full border-[#D4DAC8] px-4 text-[#68756B]"
              >
                <Trash2 className="mr-2 size-4" aria-hidden="true" />
                {removeAvatar.isPending ? 'Removing…' : 'Remove photo'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {fileError && (
        <p role="alert" className="mt-4 text-sm text-[#B42318]">
          {fileError}
        </p>
      )}
      {uploadAvatar.isError && (
        <p role="alert" className="mt-4 text-sm text-[#B42318]">
          {uploadAvatar.error instanceof ApiError
            ? uploadAvatar.error.message
            : 'Could not upload the profile photo. Please try again.'}
        </p>
      )}
      {removeAvatar.isError && (
        <p role="alert" className="mt-4 text-sm text-[#B42318]">
          {removeAvatar.error instanceof ApiError
            ? removeAvatar.error.message
            : 'Could not remove the profile photo. Please try again.'}
        </p>
      )}
      {uploadAvatar.isSuccess && (
        <p role="status" className="mt-4 text-sm text-[#21633A]">
          Profile photo updated.
        </p>
      )}
      {removeAvatar.isSuccess && (
        <p role="status" className="mt-4 text-sm text-[#21633A]">
          Profile photo removed.
        </p>
      )}
    </section>
  );
}
