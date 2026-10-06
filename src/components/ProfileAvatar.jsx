import React, { useState } from 'react';
import { Camera, User } from 'lucide-react';

const SIZE_CLASSES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
  '2xl': 'w-24 h-24 text-3xl',
};

export const ProfileAvatar = ({
  name = '',
  photoUrl = '',
  size = 'md',
  avatarColor = 'from-indigo-600 to-violet-600',
  shape = 'rounded-full',
  className = '',
  editable = false,
  onPhotoUpload,
}) => {
  const [imageError, setImageError] = useState(false);

  // Compute initials (first letter of first and last name, or first 2 letters)
  const getInitials = (str) => {
    if (!str) return 'U';
    const parts = str.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(name);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Selected image exceeds 5MB limit. Please choose a smaller image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (dataUrl && onPhotoUpload) {
        setImageError(false);
        onPhotoUpload(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const hasPhoto = Boolean(photoUrl && photoUrl.trim() && !imageError);

  return (
    <div className={`relative inline-block shrink-0 group ${className}`}>
      <div
        className={`${sizeClass} ${shape} overflow-hidden flex items-center justify-center font-bold text-white shadow-md border border-slate-700/60 transition-all ${
          hasPhoto ? 'bg-slate-800' : `bg-gradient-to-tr ${avatarColor}`
        }`}
      >
        {hasPhoto ? (
          <img
            src={photoUrl}
            alt={name || 'Profile'}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="tracking-wider select-none">{initials}</span>
        )}
      </div>

      {editable && (
        <label
          title="Upload or change photo"
          className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity backdrop-blur-xs text-white"
        >
          <Camera className="w-4 h-4 text-white drop-shadow" />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
};
