import { useState, type ChangeEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { isAllowedImage, MAX_IMAGES } from "@/lib/images";

/** Pictures chosen for a message that is not sent yet. */
export function useImagePicker() {
  const [images, setImages] = useState<{ file: File; preview: string }[]>([]);
  const { toast } = useToast();

  function add(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    const allowed = chosen.filter(isAllowedImage);
    const added = allowed.slice(0, MAX_IMAGES - images.length);
    if (added.length < chosen.length) {
      toast({
        title: "Some files skipped",
        description: `Add up to ${MAX_IMAGES} JPEG, PNG, GIF or WebP pictures. A GIF can be up to 5 MB and other pictures up to 25 MB.`,
        variant: "destructive",
      });
    }
    setImages([...images, ...added.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
    event.target.value = ""; // so the same file can be chosen again
  }

  function remove(index: number) {
    URL.revokeObjectURL(images[index].preview);
    setImages(images.filter((_, i) => i !== index));
  }

  function clear() {
    images.forEach((image) => URL.revokeObjectURL(image.preview));
    setImages([]);
  }

  return { images, files: images.map((image) => image.file), add, remove, clear };
}
