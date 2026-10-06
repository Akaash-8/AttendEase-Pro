import React, { useRef, useState } from 'react';
import { Camera, Upload, Trash2, Link as LinkIcon, Sparkles } from 'lucide-react';
import { ProfileAvatar } from './ProfileAvatar';

export const PhotoUploadControl = ({
  name = '',
  photoUrl = '',
  avatarColor = 'from-indigo-600 to-violet-600',
  onChangePhoto,
  onResetPhoto,
}) => {
  const fileInputRef = useRef(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Selected image exceeds 5MB limit. Please choose a smaller photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (dataUrl && onChangePhoto) {
        onChangePhoto(dataUrl);
      }
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be re-selected if desired
    e.target.value = '';
  };

  const handleApplyUrl = (e) => {
    e.preventDefault();
    if (urlDraft.trim()) {
      onChangePhoto(urlDraft.trim());
      setUrlDraft('');
      setShowUrlInput(false);
    }
  };

  return (
    <div className="bg-slate-800/40 border border-slate-700/80 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center gap-4">
        {/* Avatar Preview */}
        <ProfileAvatar
          name={name}
          photoUrl={photoUrl}
          size="xl"
          avatarColor={avatarColor}
          shape="rounded-2xl"
          editable={true}
          onPhotoUpload={onChangePhoto}
        />

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Profile Photo</span>
            {photoUrl && (
              <span className="text-[10px] text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-800/50 px-1.5 py-0.5 rounded">
                Photo Added
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400">
            Upload a clear headshot from your device or paste a web image link.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm shadow-indigo-600/30"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo</span>
            </button>

            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              <LinkIcon className="w-3.5 h-3.5 text-indigo-400" />
              <span>Image URL</span>
            </button>

            {photoUrl && (
              <button
                type="button"
                onClick={onResetPhoto}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-800/60 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5"
                title="Remove photo and revert to initials badge"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* URL Input Slide-down */}
      {showUrlInput && (
        <div className="pt-2 border-t border-slate-700/60 flex items-center gap-2">
          <input
            type="url"
            placeholder="Paste image URL (e.g. https://.../photo.jpg)"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-indigo-500 placeholder-slate-500"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="px-3 py-1.5 bg-slate-700 hover:bg-indigo-600 text-white rounded-lg text-xs font-medium transition-colors"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setShowUrlInput(false)}
            className="px-2 py-1.5 text-slate-400 hover:text-slate-200 text-xs"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};
