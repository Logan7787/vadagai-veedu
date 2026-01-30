import { supabase } from '../lib/supabase';

export const storageService = {
    async compressImage(file: File): Promise<Blob> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    const max_size = 1200;

                    if (width > height) {
                        if (width > max_size) {
                            height *= max_size / width;
                            width = max_size;
                        }
                    } else {
                        if (height > max_size) {
                            width *= max_size / height;
                            height = max_size;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    canvas.toBlob((blob) => {
                        if (blob) resolve(blob);
                        else reject(new Error('Canvas to Blob conversion failed'));
                    }, 'image/jpeg', 0.8);
                };
            };
            reader.onerror = (error) => reject(error);
        });
    },

    async uploadPropertyImage(file: File, userId: string): Promise<string> {
        // Compress image before upload
        try {
            const compressedBlob = await this.compressImage(file);
            const compressedFile = new File([compressedBlob], file.name, { type: 'image/jpeg' });

            const fileExt = 'jpg'; // We convert to jpeg in compression
            const fileName = `${userId}_${Math.random()}_${Date.now()}.${fileExt}`;
            const filePath = `properties/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('property-images')
                .upload(filePath, compressedFile);

            if (uploadError) {
                console.error('Supabase Upload Error:', uploadError);
                throw new Error(`Upload failed: ${uploadError.message}`);
            }

            const { data } = supabase.storage
                .from('property-images')
                .getPublicUrl(filePath);

            let publicUrl = data.publicUrl;
            if (!publicUrl.includes('/storage/v1/object/public/')) {
                publicUrl = publicUrl.replace('/storage/v1/object/', '/storage/v1/object/public/');
            }

            return publicUrl;
        } catch (error) {
            console.error('Compression/Upload error:', error);
            throw error;
        }
    },

    async deletePropertyImage(url: string) {
        const path = url.split('/').pop();
        if (!path) return;

        const { error } = await supabase.storage
            .from('property-images')
            .remove([`properties/${path}`]);

        if (error) throw error;
    }
};
