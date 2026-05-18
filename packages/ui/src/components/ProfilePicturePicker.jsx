import { useRef } from "react";
import { Controller, useWatch } from "react-hook-form";
import { Camera } from "lucide-react";
import { ThemeButton } from "./ThemeButton";
import { getImageUrl } from "../utils";

export function ProfilePicturePicker({ control, user, name = "" }) {
  const fileInputRef = useRef(null);
  const profilePicture = useWatch({ control, name });

  const openFilePicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="text-gray-600 text-[15px] font-medium">Profile Picture</div>

      <div onClick={openFilePicker} className="cursor-pointer relative size-24 rounded-full border border-gray-200">
        {profilePicture ? (
          <img
            src={profilePicture instanceof File ? URL.createObjectURL(profilePicture) : getImageUrl(profilePicture)}
            alt="user-img"
            height="96"
            width="96"
            className="rounded-full size-24 bg-gray-200 object-cover object-center"
          />
        ) : (
          <div className="rounded-full size-24 flex items-center justify-center text-white text-3xl font-bold bg-gray-400">{user?.firstName?.[0] || "?"}</div>
        )}
        <ThemeButton onClick={openFilePicker} isIconOnly fit className="absolute right-0 bottom-0">
          <Camera size={20} />
        </ThemeButton>
      </div>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={e => {
              const file = e.target.files?.[0];
              if (file) {
                field.onChange(file);
              }
            }}
          />
        )}
      />
    </div>
  );
}
